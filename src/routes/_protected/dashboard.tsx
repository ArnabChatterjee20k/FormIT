import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { useQuery } from '@tanstack/react-query'
import { DashboardLayout } from '@/components/dashboard/dashboard-layout'
import { CreateFormDialog } from '@/components/dashboard/create-form-dialog'
import { FormsTable } from '@/components/dashboard/forms-table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, Search } from 'lucide-react'
import { listFormsFn } from '@/server/functions/forms'

export const Route = createFileRoute('/_protected/dashboard')({
  component: DashboardPage,
})

function DashboardPage() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const listForms = useServerFn(listFormsFn)

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['forms', searchQuery],
    queryFn: async () => {
      return await listForms({
        data: searchQuery
          ? { search: searchQuery, limit: 50, offset: 0 }
          : undefined,
      })
    },
  })

  const forms = data?.forms || []

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Forms</h1>
            <p className="text-gray-600 mt-1">Create and manage your forms</p>
          </div>
          <Button onClick={() => setCreateDialogOpen(true)} size="lg">
            <Plus className="w-5 h-5 mr-2" />
            Create Form
          </Button>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            type="text"
            placeholder="Search forms by title..."
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Forms Table */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <p className="text-gray-500 mt-4">Loading forms...</p>
          </div>
        ) : (
          <FormsTable forms={forms} onRefresh={() => refetch()} />
        )}
      </div>

      <CreateFormDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={() => refetch()}
      />
    </DashboardLayout>
  )
}
