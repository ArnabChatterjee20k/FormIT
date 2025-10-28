import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { db } from '../lib/db'
import { authMiddleware } from './auth'
import { Query } from 'node-appwrite'

// Create form field
export const createFormFieldFn = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      formId: z.string(),
      fieldType: z.string(),
      label: z.string().min(1).max(255),
      placeholder: z.string().max(255).nullable().optional(),
      required: z.boolean().default(false),
      options: z.array(z.string()).nullable().optional(),
      order: z.number().default(0),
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

    // Serialize options array to JSON string for database storage
    const optionsString =
      data.options && data.options.length > 0
        ? JSON.stringify(data.options)
        : null

    const field = await db.formFields.create({
      createdBy: currentUser.$id,
      formId: data.formId,
      fieldType: data.fieldType,
      label: data.label.trim(),
      placeholder: data.placeholder?.trim() || null,
      required: data.required,
      options: optionsString,
      order: data.order,
    })

    return { field }
  })

// Get form fields
export const getFormFieldsFn = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ formId: z.string() }))
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    // Verify form ownership
    const form = await db.forms.get(data.formId)
    if (form.createdBy !== currentUser.$id) {
      throw new Error('Forbidden: You do not own this form')
    }

    const result = await db.formFields.list([
      Query.equal('formId', [data.formId]),
      Query.orderAsc('order'),
    ])

    // Deserialize options string back to array
    const fieldsWithParsedOptions = result.rows.map((field) => {
      let parsedOptions = field.options
      if (field.options) {
        try {
          parsedOptions = JSON.parse(field.options)
        } catch (e) {
          // If parsing fails, return the string as-is
          parsedOptions = field.options
        }
      }
      return {
        ...field,
        options: parsedOptions,
      }
    })

    return { fields: fieldsWithParsedOptions }
  })

// Update form field
export const updateFormFieldFn = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      fieldId: z.string(),
      fieldType: z.string().optional(),
      label: z.string().min(1).max(255).optional(),
      placeholder: z.string().max(255).nullable().optional(),
      required: z.boolean().optional(),
      options: z.array(z.string()).nullable().optional(),
      order: z.number().optional(),
    }),
  )
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    // Verify field ownership
    const existingField = await db.formFields.get(data.fieldId)
    if (existingField.createdBy !== currentUser.$id) {
      throw new Error('Forbidden: You do not own this field')
    }

    const updateData: any = {}

    if (data.fieldType !== undefined) updateData.fieldType = data.fieldType
    if (data.label !== undefined) updateData.label = data.label.trim()
    if (data.placeholder !== undefined)
      updateData.placeholder = data.placeholder?.trim() || null
    if (data.required !== undefined) updateData.required = data.required
    if (data.options !== undefined) {
      // Serialize options array to JSON string for database storage
      updateData.options =
        data.options && data.options.length > 0
          ? JSON.stringify(data.options)
          : null
    }
    if (data.order !== undefined) updateData.order = data.order

    const field = await db.formFields.update(data.fieldId, updateData)

    return { field }
  })

// Delete form field
export const deleteFormFieldFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ fieldId: z.string() }))
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    // Verify field ownership
    const field = await db.formFields.get(data.fieldId)
    if (field.createdBy !== currentUser.$id) {
      throw new Error('Forbidden: You do not own this field')
    }

    await db.formFields.delete(data.fieldId)

    return { success: true }
  })

// Reorder form fields
export const reorderFormFieldFn = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      formId: z.string(),
      fieldOrders: z.array(
        z.object({
          fieldId: z.string(),
          order: z.number(),
        }),
      ),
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

    // Update each field's order
    for (const { fieldId, order } of data.fieldOrders) {
      await db.formFields.update(fieldId, { order })
    }

    return { success: true }
  })
