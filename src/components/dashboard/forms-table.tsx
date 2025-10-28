import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useServerFn } from '@tanstack/react-start'
import { useRouter } from '@tanstack/react-router'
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
import { Badge } from '@/components/ui/badge'
import {
  MoreVertical,
  Edit,
  Copy,
  Trash2,
  FileText,
  Eye,
  Link,
} from 'lucide-react'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { deleteFormFn, duplicateFormFn } from '@/server/functions/forms'
import { toast } from 'sonner'
import type { Forms } from '@/server/lib/appwrite.types'

interface FormsTableProps {
  forms: Forms[]
  onRefresh: () => void
}

export function FormsTable({ forms, onRefresh }: FormsTableProps) {
  const router = useRouter()
  const deleteForm = useServerFn(deleteFormFn)
  const duplicateForm = useServerFn(duplicateFormFn)

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [formToDelete, setFormToDelete] = useState<string | null>(null)

  const deleteMutation = useMutation({
    mutationFn: async (formId: string) => {
      return await deleteForm({ data: { formId } })
    },
    onSuccess: () => {
      toast.success('Form deleted successfully')
      setDeleteDialogOpen(false)
      setFormToDelete(null)
      onRefresh()
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete form')
    },
  })

  const duplicateMutation = useMutation({
    mutationFn: async (formId: string) => {
      return await duplicateForm({ data: { formId } })
    },
    onSuccess: (result) => {
      toast.success('Form duplicated successfully')
      onRefresh()
      router.navigate({
        to: '/form-builder/$formId',
        params: { formId: result.form.$id },
      })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to duplicate form')
    },
  })

  const handleDeleteClick = (formId: string) => {
    setFormToDelete(formId)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (formToDelete) {
      deleteMutation.mutate(formToDelete)
    }
  }

  const handleEdit = (formId: string) => {
    router.navigate({
      to: '/form-builder/$formId',
      params: { formId },
    })
  }

  const handleViewSubmissions = (formId: string) => {
    router.navigate({
      to: '/submissions/$formId',
      params: { formId },
    })
  }

  const handleShare = (formId: string) => {
    const url = `${window.location.origin}/form/${formId}`
    navigator.clipboard.writeText(url)
    toast.success('Form link copied to clipboard')
  }

  const handleRowClick = (formId: string, event: React.MouseEvent) => {
    // Prevent row click if user clicked on a button or dropdown
    const target = event.target as HTMLElement
    if (
      target.closest('button') ||
      target.closest('[role="menuitem"]') ||
      target.closest('[data-no-click]')
    ) {
      return
    }
    // Navigate to submissions view
    handleViewSubmissions(formId)
  }

  const formatDate = (timestamp: number | null) => {
    if (!timestamp) return 'N/A'
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  if (forms.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No forms yet</h3>
        <p className="text-gray-500">
          Get started by creating your first form.
        </p>
      </div>
    )
  }

  return (
    <>
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Auth Required</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {forms.map((form) => (
              <TableRow
                key={form.$id}
                onClick={(e) => handleRowClick(form.$id, e)}
                className="cursor-pointer hover:bg-gray-50 transition-colors"
              >
                <TableCell className="font-medium">{form.title}</TableCell>
                <TableCell className="text-gray-500 max-w-md truncate">
                  {form.description || 'No description'}
                </TableCell>
                <TableCell className="text-gray-500">
                  {formatDate(form.createdAt)}
                </TableCell>
                <TableCell>
                  {form.requireAuth ? (
                    <Badge variant="secondary">Yes</Badge>
                  ) : (
                    <Badge variant="outline">No</Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div
                    className="flex items-center justify-end gap-1"
                    data-no-click
                  >
                    {/* Quick Action Icons */}
                    <TooltipProvider>
                      {/* View Submissions Icon */}
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleViewSubmissions(form.$id)
                            }}
                            className="h-8 w-8 p-0 hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>View Submissions</p>
                        </TooltipContent>
                      </Tooltip>

                      {/* Edit Icon */}
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleEdit(form.$id)
                            }}
                            className="h-8 w-8 p-0 hover:bg-purple-50 hover:text-purple-600"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Edit Form</p>
                        </TooltipContent>
                      </Tooltip>

                      {/* Copy Link Icon */}
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleShare(form.$id)
                            }}
                            className="h-8 w-8 p-0 hover:bg-green-50 hover:text-green-600"
                          >
                            <Link className="w-4 h-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Copy Form Link</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>

                    {/* More Actions Dropdown */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation()
                            duplicateMutation.mutate(form.$id)
                          }}
                          disabled={duplicateMutation.isPending}
                        >
                          <Copy className="w-4 h-4 mr-2" />
                          Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDeleteClick(form.$id)
                          }}
                          className="text-red-600 focus:text-red-600"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the form and all its submissions.
              This action cannot be undone.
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
