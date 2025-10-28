import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { db } from '../lib/db'
import { authMiddleware } from './auth'
import { Query } from 'node-appwrite'
import { getTemplateById } from '@/lib/template-definitions'

// Create form
export const createFormFn = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      title: z.string().min(1).max(255),
      description: z.string().max(1000).nullable().optional(),
      requireAuth: z.boolean().default(false),
    }),
  )
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const now = Date.now()
    const form = await db.forms.create({
      title: data.title.trim(),
      description: data.description?.trim() || null,
      requireAuth: data.requireAuth,
      createdBy: currentUser.$id,
      createdAt: now,
      updatedAt: now,
      webhookUrl: null,
      webhookEnabled: false,
      thankYouMessage: null,
      thankYouRedirectUrl: null,
      recaptchaEnabled: false,
      recaptchaVersion: 'v2',
      passkeyEnabled: false,
      passkey: null,
      totalViews: 0,
      totalSubmissions: 0,
      passkeyAttempts: 0,
      passkeySuccesses: 0,
      completionRate: 0,
    })

    return { form }
  })

// Create form from template
export const createFormFromTemplateFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ templateId: z.string() }))
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    // Get template definition
    const template = getTemplateById(data.templateId)
    if (!template) {
      throw new Error(`Template not found: ${data.templateId}`)
    }

    // Create the form
    const now = Date.now()
    const form = await db.forms.create({
      title: template.name,
      description: template.description,
      requireAuth: false,
      createdBy: currentUser.$id,
      createdAt: now,
      updatedAt: now,
      webhookUrl: null,
      webhookEnabled: false,
      thankYouMessage: null,
      thankYouRedirectUrl: null,
      recaptchaEnabled: false,
      recaptchaVersion: 'v2',
      passkeyEnabled: false,
      passkey: null,
      totalViews: 0,
      totalSubmissions: 0,
      passkeyAttempts: 0,
      passkeySuccesses: 0,
      completionRate: 0,
    })

    // Create all fields from template
    for (const field of template.fields) {
      // Serialize options array to JSON string if options exist
      const optionsString =
        field.options && field.options.length > 0
          ? JSON.stringify(field.options)
          : null

      await db.formFields.create({
        createdBy: currentUser.$id,
        formId: form.$id,
        fieldType: field.fieldType,
        label: field.label,
        placeholder: field.placeholder,
        required: field.required,
        options: optionsString,
        order: field.order,
      })
    }

    return { form }
  })

// Get single form
export const getFormFn = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ formId: z.string() }))
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const form = await db.forms.get(data.formId)

    // Verify ownership
    if (form.createdBy !== currentUser.$id) {
      throw new Error('Forbidden: You do not own this form')
    }

    return { form }
  })

// List forms for current user
export const listFormsFn = createServerFn({ method: 'GET' })
  .inputValidator(
    z
      .object({
        search: z.string().optional(),
        limit: z.number().default(50),
        offset: z.number().default(0),
      })
      .optional(),
  )
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const queries = [Query.equal('createdBy', [currentUser.$id])]

    // Changed from Query.search to Query.contains to avoid fulltext index requirement
    if (data?.search) {
      queries.push(Query.contains('title', data.search))
    }

    queries.push(Query.orderDesc('createdAt'))

    if (data?.limit) {
      queries.push(Query.limit(data.limit))
    }

    if (data?.offset) {
      queries.push(Query.offset(data.offset))
    }

    const result = await db.forms.list(queries)

    return {
      forms: result.rows,
      total: result.total,
    }
  })

// Update form
export const updateFormFn = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      formId: z.string(),
      title: z.string().min(1).max(255).optional(),
      description: z.string().max(1000).nullable().optional(),
      requireAuth: z.boolean().optional(),
      webhookUrl: z.string().url().nullable().optional(),
      webhookEnabled: z.boolean().optional(),
      thankYouMessage: z.string().max(500).nullable().optional(),
      thankYouRedirectUrl: z.string().url().nullable().optional(),
      recaptchaEnabled: z.boolean().optional(),
      passkeyEnabled: z.boolean().optional(),
      passkey: z.string().nullable().optional(),
    }),
  )
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    // Verify ownership first
    const existingForm = await db.forms.get(data.formId)
    if (existingForm.createdBy !== currentUser.$id) {
      throw new Error('Forbidden: You do not own this form')
    }

    const updateData: any = {
      updatedAt: Date.now(),
    }

    if (data.title !== undefined) {
      updateData.title = data.title.trim()
    }
    if (data.description !== undefined) {
      updateData.description = data.description?.trim() || null
    }
    if (data.requireAuth !== undefined) {
      updateData.requireAuth = data.requireAuth
    }
    if (data.webhookUrl !== undefined) {
      updateData.webhookUrl = data.webhookUrl
    }
    if (data.webhookEnabled !== undefined) {
      updateData.webhookEnabled = data.webhookEnabled
    }
    if (data.thankYouMessage !== undefined) {
      updateData.thankYouMessage = data.thankYouMessage
    }
    if (data.thankYouRedirectUrl !== undefined) {
      updateData.thankYouRedirectUrl = data.thankYouRedirectUrl
    }
    if (data.recaptchaEnabled !== undefined) {
      updateData.recaptchaEnabled = data.recaptchaEnabled
    }
    if (data.passkeyEnabled !== undefined) {
      updateData.passkeyEnabled = data.passkeyEnabled
    }
    if (data.passkey !== undefined) {
      updateData.passkey = data.passkey
    }

    const form = await db.forms.update(data.formId, updateData)

    return { form }
  })

// Delete form (and all associated fields and submissions)
export const deleteFormFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ formId: z.string() }))
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    // Verify ownership
    const form = await db.forms.get(data.formId)
    if (form.createdBy !== currentUser.$id) {
      throw new Error('Forbidden: You do not own this form')
    }

    // Delete associated form fields
    const fields = await db.formFields.list([
      Query.equal('formId', [data.formId]),
    ])
    for (const field of fields.rows) {
      await db.formFields.delete(field.$id)
    }

    // Delete associated submissions
    const submissions = await db.formSubmissions.list([
      Query.equal('formId', [data.formId]),
    ])
    for (const submission of submissions.rows) {
      await db.formSubmissions.delete(submission.$id)
    }

    // Delete the form itself
    await db.forms.delete(data.formId)

    return { success: true }
  })

// Duplicate form
export const duplicateFormFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ formId: z.string() }))
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    // Get original form
    const originalForm = await db.forms.get(data.formId)
    if (originalForm.createdBy !== currentUser.$id) {
      throw new Error('Forbidden: You do not own this form')
    }

    // Create duplicate form
    const now = Date.now()
    const newForm = await db.forms.create({
      title: `${originalForm.title} (Copy)`,
      description: originalForm.description,
      requireAuth: originalForm.requireAuth,
      createdBy: currentUser.$id,
      createdAt: now,
      updatedAt: now,
      webhookUrl: originalForm.webhookUrl,
      webhookEnabled: originalForm.webhookEnabled,
      thankYouMessage: originalForm.thankYouMessage,
      thankYouRedirectUrl: originalForm.thankYouRedirectUrl,
      recaptchaEnabled: originalForm.recaptchaEnabled || false,
      recaptchaVersion: originalForm.recaptchaVersion || 'v2',
      passkeyEnabled: originalForm.passkeyEnabled || false,
      passkey: originalForm.passkey,
      totalViews: 0,
      totalSubmissions: 0,
      passkeyAttempts: 0,
      passkeySuccesses: 0,
      completionRate: 0,
    })

    // Get and duplicate all fields
    const originalFields = await db.formFields.list([
      Query.equal('formId', [data.formId]),
      Query.orderAsc('order'),
    ])

    for (const field of originalFields.rows) {
      // Options are already stored as JSON string in the database,
      // so we can pass them directly without re-serializing
      await db.formFields.create({
        createdBy: currentUser.$id,
        formId: newForm.$id,
        fieldType: field.fieldType,
        label: field.label,
        placeholder: field.placeholder,
        required: field.required,
        options: field.options, // Already a JSON string from DB
        order: field.order,
      })
    }

    return { form: newForm }
  })

// Get submission count for a form
export const getFormSubmissionCountFn = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ formId: z.string() }))
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    // Verify ownership
    const form = await db.forms.get(data.formId)
    if (form.createdBy !== currentUser.$id) {
      throw new Error('Forbidden: You do not own this form')
    }

    const submissions = await db.formSubmissions.list([
      Query.equal('formId', [data.formId]),
    ])

    return { count: submissions.total }
  })

// Track passkey attempt
export const trackPasskeyAttemptFn = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      formId: z.string(),
      success: z.boolean(),
    }),
  )
  .handler(async ({ data }) => {
    const form = await db.forms.get(data.formId)

    const updateData: any = {
      passkeyAttempts: (form.passkeyAttempts || 0) + 1,
    }

    if (data.success) {
      updateData.passkeySuccesses = (form.passkeySuccesses || 0) + 1
    }

    await db.forms.update(data.formId, updateData)

    return { success: true }
  })

// Increment form views
export const incrementFormViewsFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ formId: z.string() }))
  .handler(async ({ data }) => {
    const form = await db.forms.get(data.formId)

    await db.forms.update(data.formId, {
      totalViews: (form.totalViews || 0) + 1,
    })

    return { success: true }
  })
