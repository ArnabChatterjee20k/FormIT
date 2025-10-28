import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useServerFn } from '@tanstack/react-start'
import { DashboardLayout } from '@/components/dashboard/dashboard-layout'
import {
  TemplateGallery,
  TemplatePreviewModal,
} from '@/components/dashboard/template-gallery'
import { createFormFromTemplateFn } from '@/server/functions/forms'
import { toast } from 'sonner'
import type { TemplateDefinition } from '@/lib/template-definitions'

export const Route = createFileRoute('/_protected/templates')({
  component: TemplatesPage,
})

function TemplatesPage() {
  const navigate = useNavigate()
  const createFromTemplate = useServerFn(createFormFromTemplateFn)
  const [previewTemplate, setPreviewTemplate] =
    useState<TemplateDefinition | null>(null)
  const [isCreating, setIsCreating] = useState(false)

  const handleUseTemplate = async (templateId: string) => {
    try {
      setIsCreating(true)
      toast.loading('Creating form from template...')

      const result = await createFromTemplate({ data: { templateId } })

      toast.dismiss()
      toast.success('Form created successfully!')

      // Navigate to form builder with the new form
      navigate({
        to: '/form-builder/$formId',
        params: { formId: result.form.$id },
      })
    } catch (error: any) {
      toast.dismiss()
      toast.error(error.message || 'Failed to create form from template')
    } finally {
      setIsCreating(false)
    }
  }

  const handlePreviewTemplate = (template: TemplateDefinition) => {
    setPreviewTemplate(template)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Template Gallery
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Browse and use professionally designed form templates
          </p>
        </div>

        {/* Template Gallery */}
        <TemplateGallery
          onUseTemplate={handleUseTemplate}
          onPreviewTemplate={handlePreviewTemplate}
        />

        {/* Preview Modal */}
        <TemplatePreviewModal
          template={previewTemplate}
          open={previewTemplate !== null}
          onClose={() => setPreviewTemplate(null)}
          onUseTemplate={handleUseTemplate}
        />
      </div>
    </DashboardLayout>
  )
}
