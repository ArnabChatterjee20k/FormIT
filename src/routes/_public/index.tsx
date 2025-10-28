import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  TemplateGallery,
  TemplatePreviewModal,
} from '@/components/dashboard/template-gallery'
import { toast } from 'sonner'
import { createFormFromTemplateFn } from '@/server/functions/forms'
import { useServerFn } from '@tanstack/react-start'
import { useState } from 'react'
import {
  FileText,
  CheckCircle,
  Share2,
  BarChart3,
  Sliders,
  Palette,
  Shield,
  Zap,
  Webhook,
  Settings,
  Layout,
  Users,
} from 'lucide-react'
import type { TemplateDefinition } from '@/lib/template-definitions'

export const Route = createFileRoute('/_public/')({
  component: Index,
})

function Index() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const [isCreatingFromTemplate, setIsCreatingFromTemplate] = useState(false)
  const [previewTemplate, setPreviewTemplate] =
    useState<TemplateDefinition | null>(null)
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false)

  // Server function for creating form from template
  const createFromTemplate = useServerFn(createFormFromTemplateFn)

  // Get user initials for avatar
  const getUserInitials = () => {
    if (!currentUser?.email) return 'U'
    const email = currentUser.email
    return email.charAt(0).toUpperCase()
  }

  // Handle template selection
  const handleUseTemplate = async (templateId: string) => {
    if (!currentUser) {
      // Redirect to sign up if not authenticated
      toast.info('Please sign up to use templates')
      navigate({ to: '/sign-up' })
      return
    }

    try {
      setIsCreatingFromTemplate(true)
      toast.loading('Creating form from template...')

      // Call server function to create form from template
      const result = await createFromTemplate({ data: { templateId } })

      toast.dismiss()
      toast.success('Form created from template!')

      // Navigate to form builder with the new form
      navigate({
        to: '/form-builder/$formId',
        params: { formId: result.form.$id },
      })
    } catch (error: any) {
      toast.dismiss()
      toast.error(error.message || 'Failed to create form from template')
    } finally {
      setIsCreatingFromTemplate(false)
    }
  }

  const handlePreviewTemplate = (template: TemplateDefinition) => {
    setPreviewTemplate(template)
    setIsPreviewModalOpen(true)
  }

  const handleClosePreview = () => {
    setIsPreviewModalOpen(false)
    setPreviewTemplate(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Navigation */}
      <nav className="border-b bg-white/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <FileText className="w-6 h-6 text-primary" />
              <span className="text-xl font-semibold text-gray-900">
                Form Builder
              </span>
            </div>
            <div className="flex items-center gap-3">
              {currentUser ? (
                // Authenticated user UI
                <>
                  <Link to="/dashboard">
                    <Button variant="default">Dashboard</Button>
                  </Link>
                  <Avatar className="h-9 w-9 border-2 border-primary">
                    <AvatarFallback className="bg-primary text-white">
                      {getUserInitials()}
                    </AvatarFallback>
                  </Avatar>
                </>
              ) : (
                // Unauthenticated user UI
                <>
                  <Link to="/sign-in">
                    <Button variant="ghost">Sign In</Button>
                  </Link>
                  <Link to="/sign-up">
                    <Button>Get Started</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Build Beautiful Forms in Minutes
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Create, share, and manage dynamic forms with our intuitive
            drag-and-drop builder. Collect responses and analyze data
            effortlessly.
          </p>
          <div className="flex gap-4 justify-center">
            {currentUser ? (
              <Link to="/dashboard">
                <Button size="lg" className="text-lg px-8">
                  Go to Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/sign-up">
                  <Button size="lg" className="text-lg px-8">
                    Start Building Free
                  </Button>
                </Link>
                <Link to="/sign-in">
                  <Button size="lg" variant="outline" className="text-lg px-8">
                    Sign In
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Templates Section */}
      <TemplateGallery
        onUseTemplate={handleUseTemplate}
        onPreviewTemplate={handlePreviewTemplate}
      />

      {/* Template Preview Modal */}
      <TemplatePreviewModal
        template={previewTemplate}
        open={isPreviewModalOpen}
        onClose={handleClosePreview}
        onUseTemplate={handleUseTemplate}
      />

      {/* Bento Grid Features */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
          Everything You Need to Build Forms
        </h2>

        {/* Improved Bento Grid Layout - 3 Column System - All White Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Large Feature Card - Drag & Drop Builder (2x2) */}
          <div className="md:col-span-2 md:row-span-2 bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex flex-col">
            <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
              <Layout className="w-7 h-7 text-purple-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              Drag & Drop Builder
            </h3>
            <p className="text-gray-600 text-lg mb-4">
              Create forms easily with our intuitive drag-and-drop interface.
              Add 18+ field types including text, checkboxes, ratings, file
              uploads, and more.
            </p>
            <ul className="space-y-2 text-gray-600">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                18 field types available
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                Live preview mode
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                Multi-step forms with dividers
              </li>
            </ul>
          </div>

          {/* Easy Sharing */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex flex-col h-full">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
              <Share2 className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Easy Sharing
            </h3>
            <p className="text-gray-600 flex-grow">
              Share forms with a single link. Control access with optional
              authentication.
            </p>
          </div>

          {/* Response Management */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex flex-col h-full">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4">
              <BarChart3 className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Response Management
            </h3>
            <p className="text-gray-600 flex-grow">
              View all submissions with card or table view. Export to CSV or
              JSON.
            </p>
          </div>

          {/* Bot Protection (Wide 2x1) */}
          <div className="md:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Shield className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  Bot Protection
                </h3>
                <p className="text-gray-600">
                  Math-based CAPTCHA verification prevents spam and automated
                  submissions. No external API keys required.
                </p>
              </div>
            </div>
          </div>

          {/* Multi-Step Forms */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex flex-col h-full">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
              <Sliders className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Multi-Step Forms
            </h3>
            <p className="text-gray-600 text-sm flex-grow">
              Break long forms into steps with progress indicators.
            </p>
          </div>

          {/* Advanced Features (Tall 1x2) */}
          <div className="md:row-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex flex-col">
            <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center mb-4">
              <Zap className="w-6 h-6 text-slate-700" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">
              Advanced Features
            </h3>
            <ul className="space-y-3 text-gray-600 flex-grow">
              <li className="flex items-start gap-2">
                <Settings className="w-5 h-5 mt-0.5 flex-shrink-0 text-gray-500" />
                <span>Conditional field visibility</span>
              </li>
              <li className="flex items-start gap-2">
                <Settings className="w-5 h-5 mt-0.5 flex-shrink-0 text-gray-500" />
                <span>File storage for images & signatures</span>
              </li>
              <li className="flex items-start gap-2">
                <Settings className="w-5 h-5 mt-0.5 flex-shrink-0 text-gray-500" />
                <span>Matrix/grid question types</span>
              </li>
              <li className="flex items-start gap-2">
                <Settings className="w-5 h-5 mt-0.5 flex-shrink-0 text-gray-500" />
                <span>Form duplication & templates</span>
              </li>
              <li className="flex items-start gap-2">
                <Settings className="w-5 h-5 mt-0.5 flex-shrink-0 text-gray-500" />
                <span>Dark mode support</span>
              </li>
            </ul>
          </div>

          {/* Webhooks */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex flex-col h-full">
            <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center mb-4">
              <Webhook className="w-6 h-6 text-indigo-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Webhook Integration
            </h3>
            <p className="text-gray-600 text-sm flex-grow">
              Trigger Slack, Discord, Zapier, or custom webhooks.
            </p>
          </div>

          {/* Custom Thank You */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex flex-col h-full">
            <div className="w-12 h-12 bg-pink-100 rounded-xl flex items-center justify-center mb-4">
              <Palette className="w-6 h-6 text-pink-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Custom Thank You
            </h3>
            <p className="text-gray-600 text-sm flex-grow">
              Personalized messages or redirect URLs after submission.
            </p>
          </div>

          {/* Authentication */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex flex-col h-full">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Authentication
            </h3>
            <p className="text-gray-600 text-sm flex-grow">
              Require users to sign in before submitting forms.
            </p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to Build Your First Form?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Join thousands of users creating beautiful forms every day.
          </p>
          {currentUser ? (
            <Link to="/dashboard">
              <Button size="lg" className="text-lg px-8">
                Go to Dashboard
              </Button>
            </Link>
          ) : (
            <Link to="/sign-up">
              <Button size="lg" className="text-lg px-8">
                Start Building for Free
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t bg-white/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">
            <p>© 2025 Form Builder. Built with TanStack Start & Appwrite.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
