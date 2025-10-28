import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useServerFn } from '@tanstack/react-start'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Trash2, Eye, FileText, ExternalLink, Grid3x3 } from 'lucide-react'
import { deleteSubmissionFn } from '@/server/functions/submissions'
import { toast } from 'sonner'
import type { FormSubmissions, FormFields } from '@/server/lib/appwrite.types'

interface SubmissionsTableProps {
  submissions: FormSubmissions[]
  fields: FormFields[]
  onRefresh: () => void
  viewMode: 'card' | 'table'
}

export function SubmissionsTable({
  submissions,
  fields,
  onRefresh,
  viewMode,
}: SubmissionsTableProps) {
  const deleteSubmission = useServerFn(deleteSubmissionFn)

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [submissionToDelete, setSubmissionToDelete] = useState<string | null>(
    null,
  )
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [selectedSubmission, setSelectedSubmission] =
    useState<FormSubmissions | null>(null)
  const [matrixDialogOpen, setMatrixDialogOpen] = useState(false)
  const [matrixData, setMatrixData] = useState<{
    label: string
    data: any
    columns: string[]
  } | null>(null)

  const deleteMutation = useMutation({
    mutationFn: async (submissionId: string) => {
      return await deleteSubmission({ data: { submissionId } })
    },
    onSuccess: () => {
      toast.success('Submission deleted successfully')
      setDeleteDialogOpen(false)
      setSubmissionToDelete(null)
      onRefresh()
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete submission')
    },
  })

  const handleDeleteClick = (submissionId: string) => {
    setSubmissionToDelete(submissionId)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (submissionToDelete) {
      deleteMutation.mutate(submissionToDelete)
    }
  }

  const handleViewClick = (submission: FormSubmissions) => {
    setSelectedSubmission(submission)
    setViewDialogOpen(true)
  }

  const handleMatrixClick = (field: FormFields, value: any) => {
    // Parse columns from placeholder
    let columns: string[] = ['Col 1', 'Col 2', 'Col 3']
    if (field.placeholder) {
      try {
        const parsed = JSON.parse(field.placeholder)
        if (Array.isArray(parsed) && parsed.length > 0) {
          columns = parsed
        }
      } catch {
        // Keep default columns
      }
    }

    setMatrixData({
      label: field.label,
      data: value,
      columns: columns,
    })
    setMatrixDialogOpen(true)
  }

  const formatDate = (timestamp: number | null) => {
    if (!timestamp) return 'N/A'
    return new Date(timestamp).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const parseSubmissionData = (dataString: string) => {
    try {
      return JSON.parse(dataString)
    } catch {
      return {}
    }
  }

  const getFieldLabel = (fieldId: string) => {
    const field = fields.find((f) => f.$id === fieldId)
    return field?.label || 'Unknown Field'
  }

  const getFieldById = (fieldId: string) => {
    return fields.find((f) => f.$id === fieldId)
  }

  const formatValue = (value: any): string => {
    if (value === null || value === undefined) return 'N/A'
    if (Array.isArray(value)) return value.join(', ')
    if (typeof value === 'object') return JSON.stringify(value)
    return String(value)
  }

  const renderCellValue = (
    field: FormFields,
    value: any,
    inDialog: boolean = false,
  ) => {
    if (value === null || value === undefined) return 'N/A'

    // Image fields - render as hyperlink
    if (field.fieldType === 'image-upload' || field.fieldType === 'signature') {
      const url = String(value)
      if (url.startsWith('http')) {
        return (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-800 underline flex items-center gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            View Image
            <ExternalLink className="w-3 h-3" />
          </a>
        )
      }
      return 'Invalid URL'
    }

    // Matrix fields - render as clickable "View Matrix" button
    if (field.fieldType === 'matrix' && !inDialog) {
      return (
        <button
          onClick={(e) => {
            e.stopPropagation()
            handleMatrixClick(field, value)
          }}
          className="text-blue-600 hover:text-blue-800 underline flex items-center gap-1 cursor-pointer"
        >
          <Grid3x3 className="w-4 h-4" />
          View Matrix
        </button>
      )
    }

    // Matrix in dialog - show formatted
    if (field.fieldType === 'matrix' && inDialog) {
      if (typeof value === 'object' && !Array.isArray(value)) {
        return (
          <div className="space-y-1">
            {Object.entries(value).map(([row, col]) => (
              <div key={row} className="text-sm">
                <span className="font-medium">{row}:</span> {String(col)}
              </div>
            ))}
          </div>
        )
      }
      return formatValue(value)
    }

    // All other fields - standard formatting
    if (Array.isArray(value)) return value.join(', ')
    if (typeof value === 'object') return JSON.stringify(value)
    return String(value)
  }

  // Filter out divider and section-header fields for table view
  const displayFields = fields.filter(
    (f) => f.fieldType !== 'divider' && f.fieldType !== 'section-header',
  )

  if (submissions.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No submissions yet
        </h3>
        <p className="text-gray-500">
          Submissions will appear here once participants fill out your form.
        </p>
      </div>
    )
  }

  // Card View (Original)
  if (viewMode === 'card') {
    return (
      <>
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Submitted At</TableHead>
                <TableHead>Participant</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {submissions.map((submission) => (
                <TableRow key={submission.$id}>
                  <TableCell className="font-medium">
                    {formatDate(submission.submittedAt)}
                  </TableCell>
                  <TableCell>
                    {submission.participantEmail || (
                      <span className="text-gray-400">Anonymous</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">Complete</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewClick(submission)}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => handleDeleteClick(submission.$id)}
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* View Submission Dialog */}
        <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Submission Details</DialogTitle>
              <DialogDescription>
                View all questions and answers submitted by the participant.
              </DialogDescription>
            </DialogHeader>
            {selectedSubmission && (
              <div className="space-y-4">
                {/* Metadata Section */}
                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm text-gray-500">Submitted:</span>
                      <p className="font-medium text-gray-900">
                        {formatDate(selectedSubmission.submittedAt)}
                      </p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">
                        Participant:
                      </span>
                      <p className="font-medium text-gray-900">
                        {selectedSubmission.participantEmail || 'Anonymous'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Submission Data Table */}
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <ScrollArea className="max-h-[500px]">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50">
                          <TableHead className="font-semibold text-gray-900">
                            Question
                          </TableHead>
                          <TableHead className="font-semibold text-gray-900">
                            Answer
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {Object.entries(
                          parseSubmissionData(
                            selectedSubmission.submissionData,
                          ),
                        ).map(([fieldId, value]) => {
                          const field = getFieldById(fieldId)
                          if (!field) return null
                          return (
                            <TableRow key={fieldId}>
                              <TableCell className="font-medium text-gray-700 align-top w-1/3">
                                {field.label}
                              </TableCell>
                              <TableCell className="text-gray-900 align-top">
                                <div className="whitespace-pre-wrap break-words">
                                  {renderCellValue(field, value, true)}
                                </div>
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Matrix View Dialog */}
        <Dialog open={matrixDialogOpen} onOpenChange={setMatrixDialogOpen}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>{matrixData?.label || 'Matrix Data'}</DialogTitle>
              <DialogDescription>
                View the matrix responses in detail.
              </DialogDescription>
            </DialogHeader>
            {matrixData && typeof matrixData.data === 'object' && (
              <div className="border border-gray-200 rounded-lg overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="font-semibold">Row</TableHead>
                      <TableHead className="font-semibold">
                        Selected Answer
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Object.entries(matrixData.data).map(([row, answer]) => (
                      <TableRow key={row}>
                        <TableCell className="font-medium">{row}</TableCell>
                        <TableCell>{String(answer)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete this submission. This action cannot
                be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteConfirm}
                className="bg-red-600 hover:bg-red-700"
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </>
    )
  }

  // Table View (New) - Shows all answers directly
  return (
    <>
      <div className="bg-white rounded-lg border border-gray-200 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-[150px]">Submitted At</TableHead>
              <TableHead className="min-w-[200px]">Participant</TableHead>
              <TableHead className="min-w-[100px]">Status</TableHead>
              {displayFields.map((field) => (
                <TableHead key={field.$id} className="min-w-[150px]">
                  {field.label}
                  {field.required && (
                    <span className="text-red-500 ml-1">*</span>
                  )}
                </TableHead>
              ))}
              <TableHead className="text-right min-w-[150px]">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {submissions.map((submission) => {
              const submissionData = parseSubmissionData(
                submission.submissionData,
              )
              return (
                <TableRow key={submission.$id}>
                  <TableCell className="font-medium">
                    {formatDate(submission.submittedAt)}
                  </TableCell>
                  <TableCell>
                    {submission.participantEmail || (
                      <span className="text-gray-400">Anonymous</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">Complete</Badge>
                  </TableCell>
                  {displayFields.map((field) => (
                    <TableCell key={field.$id}>
                      <div className="max-w-[200px] truncate">
                        {renderCellValue(field, submissionData[field.$id])}
                      </div>
                    </TableCell>
                  ))}
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewClick(submission)}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => handleDeleteClick(submission.$id)}
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      {/* View Submission Dialog - Same as Card View */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Submission Details</DialogTitle>
            <DialogDescription>
              View all questions and answers submitted by the participant.
            </DialogDescription>
          </DialogHeader>
          {selectedSubmission && (
            <div className="space-y-4">
              {/* Metadata Section */}
              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-500">Submitted:</span>
                    <p className="font-medium text-gray-900">
                      {formatDate(selectedSubmission.submittedAt)}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Participant:</span>
                    <p className="font-medium text-gray-900">
                      {selectedSubmission.participantEmail || 'Anonymous'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Submission Data Table */}
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <ScrollArea className="max-h-[500px]">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50">
                        <TableHead className="font-semibold text-gray-900">
                          Question
                        </TableHead>
                        <TableHead className="font-semibold text-gray-900">
                          Answer
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.entries(
                        parseSubmissionData(selectedSubmission.submissionData),
                      ).map(([fieldId, value]) => {
                        const field = getFieldById(fieldId)
                        if (!field) return null
                        return (
                          <TableRow key={fieldId}>
                            <TableCell className="font-medium text-gray-700 align-top w-1/3">
                              {field.label}
                            </TableCell>
                            <TableCell className="text-gray-900 align-top">
                              <div className="whitespace-pre-wrap break-words">
                                {renderCellValue(field, value, true)}
                              </div>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Matrix View Dialog */}
      <Dialog open={matrixDialogOpen} onOpenChange={setMatrixDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{matrixData?.label || 'Matrix Data'}</DialogTitle>
            <DialogDescription>
              View the matrix responses in detail.
            </DialogDescription>
          </DialogHeader>
          {matrixData && typeof matrixData.data === 'object' && (
            <div className="border border-gray-200 rounded-lg overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="font-semibold">Row</TableHead>
                    <TableHead className="font-semibold">
                      Selected Answer
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Object.entries(matrixData.data).map(([row, answer]) => (
                    <TableRow key={row}>
                      <TableCell className="font-medium">{row}</TableCell>
                      <TableCell>{String(answer)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this submission. This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
