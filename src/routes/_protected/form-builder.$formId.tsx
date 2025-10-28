import { useState, useEffect, useRef } from 'react'
import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { useQuery, useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ArrowLeft, Eye, Link as LinkIcon, BarChart3 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { FieldTypesPanel } from '@/components/form-builder/field-types-panel'
import { FormCanvas } from '@/components/form-builder/form-canvas'
import { FieldSettingsPanel } from '@/components/form-builder/field-settings-panel'
import { ThankYouPageSettings } from '@/components/form-builder/thank-you-page-settings'
import { FormSettingsPanel } from '@/components/form-builder/form-settings-panel'
import { AnalyticsPanel } from '@/components/form-builder/analytics-panel'
import { getFormFn, updateFormFn } from '@/server/functions/forms'
import {
  getFormFieldsFn,
  createFormFieldFn,
  updateFormFieldFn,
  deleteFormFieldFn,
  reorderFormFieldFn,
} from '@/server/functions/formFields'
import { getFormSubmissionsFn } from '@/server/functions/submissions'
import type { FormFields } from '@/server/lib/appwrite.types'
import { getFieldTypeDefinition } from '@/lib/field-types'

export const Route = createFileRoute('/_protected/form-builder/$formId')({
  component: FormBuilderPage,
})

function FormBuilderPage() {
  const { formId } = Route.useParams()
  const router = useRouter()

  const getForm = useServerFn(getFormFn)
  const updateForm = useServerFn(updateFormFn)
  const getFormFields = useServerFn(getFormFieldsFn)
  const createFormField = useServerFn(createFormFieldFn)
  const updateFormField = useServerFn(updateFormFieldFn)
  const deleteFormField = useServerFn(deleteFormFieldFn)
  const reorderFormFields = useServerFn(reorderFormFieldFn)
  const getFormSubmissions = useServerFn(getFormSubmissionsFn)

  const [activeTab, setActiveTab] = useState('builder')
  const [selectedField, setSelectedField] = useState<FormFields | null>(null)
  const [localFields, setLocalFields] = useState<FormFields[]>([])
  const [isAddingField, setIsAddingField] = useState(false)
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null)

  // Load form data
  const {
    data: formData,
    isLoading: isLoadingForm,
    refetch: refetchForm,
  } = useQuery({
    queryKey: ['form', formId],
    queryFn: async () => getForm({ data: { formId } }),
  })

  // Load form fields
  const {
    data: fieldsData,
    isLoading: isLoadingFields,
    refetch: refetchFields,
  } = useQuery({
    queryKey: ['formFields', formId],
    queryFn: async () => getFormFields({ data: { formId } }),
  })

  // Load form submissions for analytics
  const {
    data: submissionsData,
    isLoading: isLoadingSubmissions,
    refetch: refetchSubmissions,
  } = useQuery({
    queryKey: ['formSubmissions', formId],
    queryFn: async () =>
      getFormSubmissions({ data: { formId, limit: 1000, offset: 0 } }),
    enabled: activeTab === 'analytics', // Only fetch when analytics tab is active
  })

  useEffect(() => {
    if (fieldsData?.fields) {
      setLocalFields(fieldsData.fields)
    }
  }, [fieldsData])

  // Auto-save timer cleanup
  useEffect(() => {
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current)
      }
    }
  }, [])

  // Mutations
  const createFieldMutation = useMutation({
    mutationFn: async (fieldType: string) => {
      const fieldDef = getFieldTypeDefinition(fieldType)
      const defaultOptions = fieldDef.hasOptions
        ? ['Option 1', 'Option 2', 'Option 3']
        : null

      return await createFormField({
        data: {
          formId,
          fieldType,
          label: fieldDef.defaultLabel,
          placeholder: null,
          required: false,
          options: defaultOptions,
          order: localFields.length,
        },
      })
    },
    onMutate: () => {
      setIsAddingField(true)
    },
    onSuccess: () => {
      refetchFields()
      toast.success('Field added')
      setIsAddingField(false)
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to add field')
      setIsAddingField(false)
    },
  })

  const updateFieldMutation = useMutation({
    mutationFn: async ({
      fieldId,
      updates,
    }: {
      fieldId: string
      updates: Partial<FormFields>
    }) => {
      return await updateFormField({
        data: { fieldId, ...updates },
      })
    },
    onSuccess: () => {
      refetchFields()
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update field')
    },
  })

  const deleteFieldMutation = useMutation({
    mutationFn: async (fieldId: string) => {
      return await deleteFormField({ data: { fieldId } })
    },
    onSuccess: () => {
      setSelectedField(null)
      refetchFields()
      toast.success('Field deleted')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete field')
    },
  })

  const reorderFieldsMutation = useMutation({
    mutationFn: async (fields: FormFields[]) => {
      const fieldOrders = fields.map((field, index) => ({
        fieldId: field.$id,
        order: index,
      }))

      return await reorderFormFields({
        data: { formId, fieldOrders },
      })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to reorder fields')
      refetchFields() // Revert on error
    },
  })

  const updateFormMutation = useMutation({
    mutationFn: async (updates: {
      requireAuth?: boolean
      thankYouMessage?: string | null
      thankYouRedirectUrl?: string | null
      webhookUrl?: string | null
      webhookEnabled?: boolean
      recaptchaEnabled?: boolean
    }) => {
      return await updateForm({
        data: { formId, ...updates },
      })
    },
    onSuccess: () => {
      refetchForm()
      toast.success('Form updated')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update form')
    },
  })

  const handleAddField = (fieldType: string) => {
    createFieldMutation.mutate(fieldType)
  }

  const handleFieldSelect = (field: FormFields) => {
    setSelectedField(field)
  }

  const handleFieldUpdate = (updates: Partial<FormFields>) => {
    if (!selectedField) return

    // Update local state immediately for smooth UX
    setLocalFields((prev) =>
      prev.map((f) => (f.$id === selectedField.$id ? { ...f, ...updates } : f)),
    )

    // Update selected field
    setSelectedField((prev) => (prev ? { ...prev, ...updates } : null))

    // Debounced server update
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current)
    }

    autoSaveTimerRef.current = setTimeout(() => {
      updateFieldMutation.mutate({
        fieldId: selectedField.$id,
        updates,
      })
    }, 500)
  }

  const handleFieldDelete = (fieldId: string) => {
    deleteFieldMutation.mutate(fieldId)
  }

  const handleFieldsReorder = (reorderedFields: FormFields[]) => {
    setLocalFields(reorderedFields)
    reorderFieldsMutation.mutate(reorderedFields)
  }

  const handleBackToDashboard = () => {
    router.navigate({ to: '/dashboard' })
  }

  const handlePreview = () => {
    window.open(`/form/${formId}`, '_blank')
  }

  const handleCopyShareLink = () => {
    const shareUrl = `${window.location.origin}/form/${formId}`
    navigator.clipboard.writeText(shareUrl)
    toast.success('Form link copied to clipboard!')
  }

  const handleViewSubmissions = () => {
    router.navigate({ to: `/submissions/${formId}` })
  }

  const handleFormUpdate = (updates: {
    requireAuth?: boolean
    thankYouMessage?: string | null
    thankYouRedirectUrl?: string | null
    webhookUrl?: string | null
    webhookEnabled?: boolean
    recaptchaEnabled?: boolean
  }) => {
    updateFormMutation.mutate(updates)
  }

  if (isLoadingForm || isLoadingFields) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-4"></div>
          <p className="text-gray-500 dark:text-gray-400">
            Loading form builder...
          </p>
        </div>
      </div>
    )
  }

  if (!formData?.form) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500 dark:text-gray-400">Form not found</p>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBackToDashboard}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <div>
            <h1 className="font-semibold text-gray-900 dark:text-gray-100">
              {formData.form.title}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Form Builder
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyShareLink}
                  className="gap-2"
                >
                  <LinkIcon className="w-4 h-4" />
                  <span className="hidden sm:inline">Copy Link</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Copy shareable form link</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleViewSubmissions}
                  className="gap-2"
                >
                  <BarChart3 className="w-4 h-4" />
                  <span className="hidden sm:inline">Submissions</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>View form submissions</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <Button
            variant="outline"
            size="sm"
            onClick={handlePreview}
            className="gap-2"
          >
            <Eye className="w-4 h-4" />
            <span className="hidden sm:inline">Preview</span>
          </Button>
        </div>
      </header>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="flex-1 flex flex-col overflow-hidden"
      >
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 flex-shrink-0">
          <TabsList className="w-full justify-start h-12 bg-transparent p-0">
            <TabsTrigger
              value="builder"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-6"
            >
              Form Builder
            </TabsTrigger>
            <TabsTrigger
              value="thankyou"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-6"
            >
              Thank You Page
            </TabsTrigger>
            <TabsTrigger
              value="settings"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-6"
            >
              Settings
            </TabsTrigger>
            <TabsTrigger
              value="analytics"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-6"
            >
              Analytics
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Tab Content */}
        <TabsContent
          value="builder"
          className="flex-1 flex overflow-hidden m-0"
        >
          <FieldTypesPanel
            onAddField={handleAddField}
            isAddingField={isAddingField}
          />
          <FormCanvas
            fields={localFields}
            formTitle={formData.form.title}
            formDescription={formData.form.description}
            onFieldsReorder={handleFieldsReorder}
            onFieldSelect={handleFieldSelect}
            onFieldDelete={handleFieldDelete}
            selectedFieldId={selectedField?.$id || null}
          />
          <FieldSettingsPanel
            field={selectedField}
            onUpdate={handleFieldUpdate}
            onClose={() => setSelectedField(null)}
          />
        </TabsContent>

        <TabsContent
          value="thankyou"
          className="flex-1 flex flex-col overflow-hidden m-0"
        >
          <ThankYouPageSettings
            form={formData.form}
            onUpdate={handleFormUpdate}
          />
        </TabsContent>

        <TabsContent
          value="settings"
          className="flex-1 flex flex-col overflow-hidden m-0"
        >
          <FormSettingsPanel form={formData.form} onUpdate={handleFormUpdate} />
        </TabsContent>

        <TabsContent
          value="analytics"
          className="flex-1 flex flex-col overflow-hidden m-0"
        >
          {isLoadingSubmissions ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-4"></div>
                <p className="text-gray-500 dark:text-gray-400">
                  Loading analytics...
                </p>
              </div>
            </div>
          ) : (
            <AnalyticsPanel
              form={formData.form}
              submissions={submissionsData?.submissions || []}
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
