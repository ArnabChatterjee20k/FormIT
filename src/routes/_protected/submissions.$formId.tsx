import { useState, useEffect, useMemo } from 'react'
import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { useQuery } from '@tanstack/react-query'
import { DashboardLayout } from '@/components/dashboard/dashboard-layout'
import { SubmissionsTable } from '@/components/submissions/submissions-table'
import { PollResults } from '@/components/submissions/poll-results'
import { Button } from '@/components/ui/button'
import {
  ArrowLeft,
  Download,
  LayoutGrid,
  Table2,
  BarChart3,
  Edit,
} from 'lucide-react'
import { getFormFn } from '@/server/functions/forms'
import { getFormFieldsFn } from '@/server/functions/formFields'
import { getFormSubmissionsFn } from '@/server/functions/submissions'
import { toast } from 'sonner'

export const Route = createFileRoute('/_protected/submissions/$formId')({
  component: SubmissionsPage,
})

type ViewMode = 'card' | 'table'
type ActiveTab = 'submissions' | 'polls'

function SubmissionsPage() {
  const { formId } = Route.useParams()
  const router = useRouter()

  // Active tab state
  const [activeTab, setActiveTab] = useState<ActiveTab>('submissions')

  // Load view preference from localStorage
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('submissionsViewMode')
      return saved === 'card' || saved === 'table' ? saved : 'card'
    }
    return 'card'
  })

  // Save view preference to localStorage when it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('submissionsViewMode', viewMode)
    }
  }, [viewMode])

  const getForm = useServerFn(getFormFn)
  const getFormFields = useServerFn(getFormFieldsFn)
  const getFormSubmissions = useServerFn(getFormSubmissionsFn)

  // Load form data
  const { data: formData, isLoading: isLoadingForm } = useQuery({
    queryKey: ['form', formId],
    queryFn: async () => getForm({ data: { formId } }),
  })

  // Load form fields
  const { data: fieldsData, isLoading: isLoadingFields } = useQuery({
    queryKey: ['formFields', formId],
    queryFn: async () => getFormFields({ data: { formId } }),
  })

  // Load submissions
  const {
    data: submissionsData,
    isLoading: isLoadingSubmissions,
    refetch: refetchSubmissions,
  } = useQuery({
    queryKey: ['formSubmissions', formId],
    queryFn: async () =>
      getFormSubmissions({ data: { formId, limit: 100, offset: 0 } }),
  })

  // Check if form has poll fields
  const hasPollFields = useMemo(() => {
    return fieldsData?.fields.some((f) => f.fieldType === 'poll') || false
  }, [fieldsData])

  const handleBackToDashboard = () => {
    router.navigate({ to: '/dashboard' })
  }

  const handleEditForm = () => {
    router.navigate({ to: '/form-builder/$formId', params: { formId } })
  }

  const handleExportCSV = () => {
    if (!submissionsData?.submissions || !fieldsData?.fields) {
      toast.error('No data to export')
      return
    }

    const fields = fieldsData.fields.filter((f) => f.fieldType !== 'divider')
    const submissions = submissionsData.submissions

    // CSV Header
    const headers = [
      'Submitted At',
      'Participant Email',
      ...fields.map((f) => f.label),
    ]

    // CSV Rows
    const rows = submissions.map((submission) => {
      const data = JSON.parse(submission.submissionData)
      const row = [
        submission.submittedAt
          ? new Date(submission.submittedAt).toISOString()
          : '',
        submission.participantEmail || 'Anonymous',
      ]

      fields.forEach((field) => {
        const value = data[field.$id]
        if (Array.isArray(value)) {
          row.push(value.join('; '))
        } else if (value !== null && value !== undefined) {
          row.push(String(value))
        } else {
          row.push('')
        }
      })

      return row
    })

    // Generate CSV string
    const csvContent = [
      headers.map((h) => `"${h}"`).join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n')

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute(
      'download',
      `${formData?.form.title || 'form'}-submissions-${Date.now()}.csv`,
    )
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    toast.success('CSV exported successfully')
  }

  const handleExportJSON = () => {
    if (!submissionsData?.submissions || !fieldsData?.fields) {
      toast.error('No data to export')
      return
    }

    const exportData = {
      form: {
        id: formId,
        title: formData?.form.title,
        description: formData?.form.description,
      },
      fields: fieldsData.fields.map((f) => ({
        id: f.$id,
        type: f.fieldType,
        label: f.label,
        required: f.required,
      })),
      submissions: submissionsData.submissions.map((s) => ({
        id: s.$id,
        submittedAt: s.submittedAt
          ? new Date(s.submittedAt).toISOString()
          : null,
        participantEmail: s.participantEmail,
        data: JSON.parse(s.submissionData),
      })),
    }

    const jsonString = JSON.stringify(exportData, null, 2)
    const blob = new Blob([jsonString], { type: 'application/json' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute(
      'download',
      `${formData?.form.title || 'form'}-submissions-${Date.now()}.json`,
    )
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    toast.success('JSON exported successfully')
  }

  const isLoading = isLoadingForm || isLoadingFields || isLoadingSubmissions

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-4"></div>
          <p className="text-gray-500">Loading submissions...</p>
        </div>
      </DashboardLayout>
    )
  }

  if (!formData?.form) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-gray-500">Form not found</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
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
              <h1 className="text-3xl font-bold text-gray-900">Submissions</h1>
              <p className="text-gray-600 mt-1">{formData.form.title}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* View Mode Toggle - Only show on submissions tab */}
            {activeTab === 'submissions' && (
              <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
                <Button
                  variant={viewMode === 'card' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('card')}
                  className="gap-2"
                >
                  <LayoutGrid className="w-4 h-4" />
                  Card
                </Button>
                <Button
                  variant={viewMode === 'table' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('table')}
                  className="gap-2"
                >
                  <Table2 className="w-4 h-4" />
                  Table
                </Button>
              </div>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleEditForm}
              className="gap-2"
            >
              <Edit className="w-4 h-4" />
              Edit Form
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              disabled={!submissionsData?.submissions?.length}
            >
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportJSON}
              disabled={!submissionsData?.submissions?.length}
            >
              <Download className="w-4 h-4 mr-2" />
              Export JSON
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <p className="text-sm text-gray-500 mb-1">Total Submissions</p>
            <p className="text-3xl font-bold text-gray-900">
              {submissionsData?.total || 0}
            </p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <p className="text-sm text-gray-500 mb-1">Total Fields</p>
            <p className="text-3xl font-bold text-gray-900">
              {fieldsData?.fields.filter((f) => f.fieldType !== 'divider')
                .length || 0}
            </p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <p className="text-sm text-gray-500 mb-1">Auth Required</p>
            <p className="text-3xl font-bold text-gray-900">
              {formData.form.requireAuth ? 'Yes' : 'No'}
            </p>
          </div>
        </div>

        {/* Tabs - Conditional rendering based on poll fields */}
        {hasPollFields && (
          <div className="border-b border-gray-200">
            <div className="flex gap-4">
              <button
                onClick={() => setActiveTab('submissions')}
                className={`px-4 py-2 font-medium text-sm transition-colors relative ${
                  activeTab === 'submissions'
                    ? 'text-primary'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Submissions
                {activeTab === 'submissions' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                )}
              </button>
              <button
                onClick={() => setActiveTab('polls')}
                className={`px-4 py-2 font-medium text-sm transition-colors relative flex items-center gap-2 ${
                  activeTab === 'polls'
                    ? 'text-primary'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                Poll Results
                {activeTab === 'polls' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                )}
              </button>
            </div>
          </div>
        )}

        {/* Tab Content */}
        {activeTab === 'submissions' ? (
          <SubmissionsTable
            submissions={submissionsData?.submissions || []}
            fields={fieldsData?.fields || []}
            onRefresh={() => refetchSubmissions()}
            viewMode={viewMode}
          />
        ) : (
          <PollResults
            submissions={submissionsData?.submissions || []}
            fields={fieldsData?.fields || []}
          />
        )}
      </div>
    </DashboardLayout>
  )
}
