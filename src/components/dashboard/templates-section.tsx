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
  FileText,
  MessageSquare,
  Briefcase,
  Star,
  Copy,
  Eye,
} from 'lucide-react'

interface Template {
  id: string
  name: string
  description: string
  category: string
  icon: string
  fieldCount: number
  usageCount: number
}

const templates: Template[] = [
  {
    id: 'feedback-form',
    name: 'Feedback Form',
    description:
      'Collect customer feedback with ratings, comments, and contact information.',
    category: 'Customer Experience',
    icon: 'message-square',
    fieldCount: 6,
    usageCount: 1243,
  },
  {
    id: 'survey-form',
    name: 'Survey Form',
    description:
      'Gather insights with multiple question types, rating scales, and demographics.',
    category: 'Research',
    icon: 'star',
    fieldCount: 10,
    usageCount: 892,
  },
  {
    id: 'job-application',
    name: 'Job Application Form',
    description:
      'Accept applications with fields for experience, education, and cover letters.',
    category: 'HR & Recruitment',
    icon: 'briefcase',
    fieldCount: 12,
    usageCount: 645,
  },
]

const iconComponents = {
  'message-square': MessageSquare,
  star: Star,
  briefcase: Briefcase,
}

interface TemplatesSectionProps {
  onUseTemplate?: (templateId: string) => void
  onPreviewTemplate?: (templateId: string) => void
}

export function TemplatesSection({
  onUseTemplate,
  onPreviewTemplate,
}: TemplatesSectionProps) {
  return (
    <div className="w-full py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <Badge variant="secondary" className="mb-4">
            Templates
          </Badge>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Start with a Template
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Skip the setup and launch your form in seconds with our pre-built
            templates.
          </p>
        </div>

        {/* Templates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((template) => {
            const IconComponent =
              iconComponents[template.icon as keyof typeof iconComponents] ||
              FileText

            return (
              <Card
                key={template.id}
                className="hover:shadow-lg transition-shadow cursor-pointer group"
              >
                <CardHeader>
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                      <IconComponent className="w-6 h-6 text-primary" />
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {template.category}
                    </Badge>
                  </div>
                  <CardTitle className="text-xl">{template.name}</CardTitle>
                  <CardDescription className="text-sm">
                    {template.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <span>{template.fieldCount} fields</span>
                    <span>{template.usageCount.toLocaleString()} uses</span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => onPreviewTemplate?.(template.id)}
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      Preview
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => onUseTemplate?.(template.id)}
                    >
                      <Copy className="w-4 h-4 mr-1" />
                      Use Template
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* More Templates CTA */}
        <div className="text-center mt-10">
          <p className="text-gray-600 mb-4">
            Can't find what you're looking for?
          </p>
          <Button variant="outline" size="lg">
            Browse All Templates
          </Button>
        </div>
      </div>
    </div>
  )
}
