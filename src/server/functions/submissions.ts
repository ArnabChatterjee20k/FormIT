import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { db } from '../lib/db'
import { authMiddleware, getCurrentUser } from './auth'
import { Query } from 'node-appwrite'
import { adminFileStorage } from '../lib/storage'

// Helper function to upload base64 files to storage
async function uploadBase64File(
  base64Data: string,
  fileName: string,
): Promise<string> {
  const storage = await adminFileStorage()

  // Remove data URL prefix if present (e.g., "data:image/png;base64,")
  const base64String = base64Data.includes(',')
    ? base64Data.split(',')[1]
    : base64Data

  // Convert base64 to buffer
  const buffer = Buffer.from(base64String, 'base64')

  // Upload to storage
  const uploadedFile = await storage.create(buffer, fileName)

  // Return public URL
  return storage.getPublicUrl(uploadedFile.$id)
}

// Helper function to process submission data and upload files
async function processSubmissionData(
  submissionData: Record<string, any>,
  fields: any[],
): Promise<Record<string, any>> {
  const processedData: Record<string, any> = {}

  for (const [fieldId, value] of Object.entries(submissionData)) {
    const field = fields.find((f) => f.$id === fieldId)

    if (!field) {
      processedData[fieldId] = value
      continue
    }

    // Handle signature fields - upload canvas data to storage
    if (field.fieldType === 'signature' && value && typeof value === 'string') {
      if (value.startsWith('data:image')) {
        try {
          const fileName = `signature_${fieldId}_${Date.now()}.png`
          const publicUrl = await uploadBase64File(value, fileName)
          processedData[fieldId] = publicUrl
        } catch (error) {
          console.error('Error uploading signature:', error)
          processedData[fieldId] = value // Fallback to base64 if upload fails
        }
      } else {
        processedData[fieldId] = value
      }
      continue
    }

    // Handle image upload fields - upload base64 image to storage
    if (
      field.fieldType === 'image-upload' &&
      value &&
      typeof value === 'string'
    ) {
      if (value.startsWith('data:image')) {
        try {
          const fileName = `image_${fieldId}_${Date.now()}.png`
          const publicUrl = await uploadBase64File(value, fileName)
          processedData[fieldId] = publicUrl
        } catch (error) {
          console.error('Error uploading image:', error)
          processedData[fieldId] = value // Fallback to base64 if upload fails
        }
      } else {
        processedData[fieldId] = value
      }
      continue
    }

    // All other field types - pass through unchanged
    processedData[fieldId] = value
  }

  return processedData
}

// Helper function to trigger webhook
async function triggerWebhook(webhookUrl: string, payload: any): Promise<void> {
  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      console.error('Webhook failed:', response.status, response.statusText)
    }
  } catch (error) {
    console.error('Webhook error:', error)
  }
}

// Generate CAPTCHA challenge (math-based)
export const generateCaptchaFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    // Generate two random numbers between 1 and 10
    const num1 = Math.floor(Math.random() * 10) + 1
    const num2 = Math.floor(Math.random() * 10) + 1

    // Randomly choose operation (addition or subtraction)
    const operations = ['+', '-']
    const operation = operations[Math.floor(Math.random() * operations.length)]

    let answer: number
    let question: string

    if (operation === '+') {
      answer = num1 + num2
      question = `${num1} + ${num2}`
    } else {
      // For subtraction, ensure result is positive
      const larger = Math.max(num1, num2)
      const smaller = Math.min(num1, num2)
      answer = larger - smaller
      question = `${larger} - ${smaller}`
    }

    // Create a unique token to identify this challenge
    const token = Buffer.from(`${question}:${answer}:${Date.now()}`).toString(
      'base64',
    )

    return {
      question,
      token,
      // Don't send answer to client!
    }
  },
)

// Verify CAPTCHA answer
export const verifyCaptchaFn = createServerFn({ method: 'POST' }).handler(
  async ({ data }: { data: any }) => {
    try {
      if (!data || typeof data !== 'object') {
        throw new Error('Invalid request data')
      }

      if (!data.token || typeof data.token !== 'string') {
        throw new Error('CAPTCHA token is required')
      }

      if (data.answer === undefined || data.answer === null) {
        throw new Error('CAPTCHA answer is required')
      }

      // Decode token to get the correct answer
      const decoded = Buffer.from(data.token, 'base64').toString()
      const parts = decoded.split(':')

      if (parts.length !== 3) {
        throw new Error('Invalid CAPTCHA token')
      }

      const correctAnswer = parseInt(parts[1], 10)
      const timestamp = parseInt(parts[2], 10)

      // Check if CAPTCHA is expired (5 minutes)
      const now = Date.now()
      if (now - timestamp > 5 * 60 * 1000) {
        throw new Error('CAPTCHA expired. Please try again.')
      }

      // Verify answer
      const userAnswer = parseInt(data.answer, 10)

      if (isNaN(userAnswer)) {
        throw new Error('Invalid answer format')
      }

      if (userAnswer !== correctAnswer) {
        return {
          success: false,
          message: 'Incorrect answer. Please try again.',
        }
      }

      return {
        success: true,
        message: 'CAPTCHA verified successfully',
      }
    } catch (error: any) {
      console.error('Error in verifyCaptchaFn:', error)
      throw new Error(error.message || 'Failed to verify CAPTCHA')
    }
  },
)

// Submit a form (public endpoint - can be called by anyone)
export const submitFormFn = createServerFn({ method: 'POST' }).handler(
  async ({ data }: { data: any }) => {
    try {
      // Manual validation
      if (!data || typeof data !== 'object') {
        throw new Error('Invalid request data')
      }

      if (!data.formId || typeof data.formId !== 'string') {
        throw new Error('Form ID is required')
      }

      if (!data.submissionData || typeof data.submissionData !== 'object') {
        throw new Error('Submission data is required')
      }

      if (data.participantEmail && typeof data.participantEmail !== 'string') {
        throw new Error('Invalid participant email format')
      }

      // Get current user if authenticated (optional)
      const currentUser = await getCurrentUser()

      // Get the form to check if it exists and if auth is required
      const form = await db.forms.get(data.formId)

      // Check if authentication is required
      if (form.requireAuth && !currentUser) {
        throw new Error(
          'Authentication required: You must be signed in to submit this form',
        )
      }

      // Validate that we have all required fields
      const formFields = await db.formFields.list([
        Query.equal('formId', [data.formId]),
      ])

      const requiredFields = formFields.rows.filter((field) => field.required)

      for (const field of requiredFields) {
        if (
          !data.submissionData[field.$id] ||
          data.submissionData[field.$id] === ''
        ) {
          throw new Error(`Required field "${field.label}" is missing`)
        }
      }

      // Process submission data and upload files (signatures, images)
      const processedData = await processSubmissionData(
        data.submissionData,
        formFields.rows,
      )

      // Extract UTM parameters (all optional)
      const utmSource = data.utmSource || null
      const utmMedium = data.utmMedium || null
      const utmCampaign = data.utmCampaign || null
      const utmContent = data.utmContent || null
      const utmTerm = data.utmTerm || null

      // Create submission with processed data (URLs instead of base64) and UTM parameters
      const submission = await db.formSubmissions.create({
        createdBy: currentUser?.$id || 'anonymous',
        formId: data.formId,
        submissionData: JSON.stringify(processedData),
        submittedAt: Date.now(),
        participantEmail: data.participantEmail || currentUser?.email || null,
        utmSource,
        utmMedium,
        utmCampaign,
        utmContent,
        utmTerm,
        passkeyUsed: false,
        completionTime: null,
      })

      // Trigger webhook if enabled
      if (form.webhookEnabled && form.webhookUrl) {
        const webhookPayload = {
          event: 'form.submitted',
          formId: form.$id,
          formTitle: form.title,
          submissionId: submission.$id,
          submittedAt: submission.submittedAt,
          participantEmail: submission.participantEmail,
          utmParams: {
            source: utmSource,
            medium: utmMedium,
            campaign: utmCampaign,
            content: utmContent,
            term: utmTerm,
          },
          data: processedData,
        }

        // Fire and forget - don't wait for webhook
        triggerWebhook(form.webhookUrl, webhookPayload).catch((error) => {
          console.error('Failed to trigger webhook:', error)
        })
      }

      return {
        success: true,
        submissionId: submission.$id,
        thankYouMessage: form.thankYouMessage,
        thankYouRedirectUrl: form.thankYouRedirectUrl,
      }
    } catch (error: any) {
      console.error('Error in submitFormFn:', error)
      throw new Error(error.message || 'Failed to submit form')
    }
  },
)

// Get all submissions for a form (admin only)
export const getFormSubmissionsFn = createServerFn({ method: 'GET' })
  .inputValidator(
    z.object({
      formId: z.string(),
      limit: z.number().default(50),
      offset: z.number().default(0),
    }),
  )
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    // Verify form ownership
    const form = await db.forms.get(data.formId)
    if (form.createdBy !== currentUser.$id) {
      throw new Error('Forbidden: You do not own this form')
    }

    const queries = [
      Query.equal('formId', [data.formId]),
      Query.orderDesc('submittedAt'),
      Query.limit(data.limit),
    ]

    if (data.offset > 0) {
      queries.push(Query.offset(data.offset))
    }

    const result = await db.formSubmissions.list(queries)

    return {
      submissions: result.rows,
      total: result.total,
    }
  })

// Get single submission (admin only)
export const getSubmissionFn = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ submissionId: z.string() }))
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const submission = await db.formSubmissions.get(data.submissionId)

    // Verify form ownership
    const form = await db.forms.get(submission.formId)
    if (form.createdBy !== currentUser.$id) {
      throw new Error('Forbidden: You do not own this form')
    }

    return { submission }
  })

// Delete submission (admin only)
export const deleteSubmissionFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ submissionId: z.string() }))
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const submission = await db.formSubmissions.get(data.submissionId)

    // Verify form ownership
    const form = await db.forms.get(submission.formId)
    if (form.createdBy !== currentUser.$id) {
      throw new Error('Forbidden: You do not own this form')
    }

    await db.formSubmissions.delete(data.submissionId)

    return { success: true }
  })

// Get public form data (no auth required)
export const getPublicFormFn = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ formId: z.string() }))
  .handler(async ({ data }) => {
    try {
      console.log('Fetching public form:', data.formId)

      // Get form - this will throw if form doesn't exist
      const form = await db.forms.get(data.formId)
      console.log('Form found:', form.$id, form.title)

      // Get form fields
      const fieldsResult = await db.formFields.list([
        Query.equal('formId', [data.formId]),
        Query.orderAsc('order'),
      ])
      console.log('Fields found:', fieldsResult.rows.length)

      return {
        form,
        fields: fieldsResult.rows,
      }
    } catch (error: any) {
      console.error('Error in getPublicFormFn:', error)
      // Return a more specific error message
      if (error.message?.includes('not found') || error.code === 404) {
        throw new Error(`Form with ID "${data.formId}" does not exist`)
      }
      throw new Error(error.message || 'Failed to fetch form')
    }
  })
