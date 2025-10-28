import { useState } from 'react'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  MessageSquare,
  Briefcase,
  Calendar,
  BarChart,
  GraduationCap,
  Mail,
  Package,
  Clock,
  Eye,
  Copy,
  FileText,
} from 'lucide-react'
import {
  allTemplates,
  type TemplateDefinition,
} from '@/lib/template-definitions'

const iconComponents = {
  'message-square': MessageSquare,
  briefcase: Briefcase,
  calendar: Calendar,
  'bar-chart': BarChart,
  'graduation-cap': GraduationCap,
  mail: Mail,
  package: Package,
  clock: Clock,
}

interface TemplateGalleryProps {
  onUseTemplate: (templateId: string) => void
  onPreviewTemplate: (template: TemplateDefinition) => void
}

export function TemplateGallery({
  onUseTemplate,
  onPreviewTemplate,
}: TemplateGalleryProps) {
  return (
    <div className="w-full py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-10">
          <Badge variant="secondary" className="mb-4">
            Template Gallery
          </Badge>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Start with a Template
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Choose from our professionally designed templates to create your
            form in seconds. Each template is fully customizable.
          </p>
        </div>

        {/* Templates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {allTemplates.map((template) => {
            const IconComponent =
              iconComponents[template.icon as keyof typeof iconComponents] ||
              FileText

            return (
              <Card
                key={template.id}
                className="hover:shadow-lg transition-shadow cursor-pointer group flex flex-col h-full"
              >
                <CardHeader className="flex-shrink-0">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                      <IconComponent className="w-6 h-6 text-primary" />
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {template.category}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg">{template.name}</CardTitle>
                  <CardDescription className="text-sm line-clamp-2">
                    {template.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-grow flex flex-col justify-end">
                  <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-4">
                    <span>{template.fields.length} fields</span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={(e) => {
                        e.stopPropagation()
                        onPreviewTemplate(template)
                      }}
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      Preview
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={(e) => {
                        e.stopPropagation()
                        onUseTemplate(template.id)
                      }}
                    >
                      <Copy className="w-4 h-4 mr-1" />
                      Use
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}

interface TemplatePreviewModalProps {
  template: TemplateDefinition | null
  open: boolean
  onClose: () => void
  onUseTemplate: (templateId: string) => void
}

export function TemplatePreviewModal({
  template,
  open,
  onClose,
  onUseTemplate,
}: TemplatePreviewModalProps) {
  if (!template) return null

  const IconComponent =
    iconComponents[template.icon as keyof typeof iconComponents] || FileText

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh]">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <IconComponent className="w-5 h-5 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-2xl">{template.name}</DialogTitle>
              <Badge variant="outline" className="text-xs mt-1">
                {template.category}
              </Badge>
            </div>
          </div>
          <DialogDescription>{template.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
            <span>{template.fields.length} fields in this template</span>
          </div>

          <ScrollArea className="h-[400px] border rounded-lg p-4">
            <div className="space-y-4">
              {template.fields.map((field, index) => (
                <div
                  key={index}
                  className="border-l-4 border-primary/30 pl-4 py-2"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-900 dark:text-white">
                          {field.label}
                        </span>
                        {field.required && (
                          <span className="text-red-500 text-sm">*</span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                        Type:{' '}
                        <span className="font-mono bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">
                          {field.fieldType}
                        </span>
                      </div>
                      {field.placeholder && (
                        <div className="text-sm text-gray-600 dark:text-gray-300 italic">
                          "{field.placeholder}"
                        </div>
                      )}
                      {field.options && field.options.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {field.options.map((option, optIndex) => (
                            <Badge
                              key={optIndex}
                              variant="secondary"
                              className="text-xs"
                            >
                              {option}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>

          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Close
            </Button>
            <Button
              onClick={() => {
                onUseTemplate(template.id)
                onClose()
              }}
              className="flex-1"
            >
              <Copy className="w-4 h-4 mr-2" />
              Use This Template
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
