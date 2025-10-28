import { useMemo } from 'react'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { BarChart3, Users } from 'lucide-react'
import type { FormSubmissions, FormFields } from '@/server/lib/appwrite.types'

interface PollResultsProps {
  submissions: FormSubmissions[]
  fields: FormFields[]
}

export function PollResults({ submissions, fields }: PollResultsProps) {
  // Filter to only poll fields
  const pollFields = useMemo(() => {
    return fields.filter((f) => f.fieldType === 'poll')
  }, [fields])

  // Aggregate poll results
  const pollResults = useMemo(() => {
    const results: Record<
      string,
      {
        field: FormFields
        pollMode: 'single' | 'multiple'
        options: string[]
        voteCounts: Record<string, number>
        totalVotes: number
      }
    > = {}

    // Initialize results for each poll field
    pollFields.forEach((field) => {
      // Parse poll mode from placeholder
      let pollMode: 'single' | 'multiple' = 'single'
      if (field.placeholder) {
        try {
          const config = JSON.parse(field.placeholder)
          pollMode = config.mode || 'single'
        } catch {
          // Keep default single mode
        }
      }

      // Parse options from field.options
      let options: string[] = []
      if (field.options) {
        try {
          options =
            typeof field.options === 'string'
              ? JSON.parse(field.options)
              : field.options
        } catch {
          options = []
        }
      }

      // Initialize vote counts
      const voteCounts: Record<string, number> = {}
      options.forEach((option) => {
        voteCounts[option] = 0
      })

      results[field.$id] = {
        field,
        pollMode,
        options,
        voteCounts,
        totalVotes: 0,
      }
    })

    // Count votes from submissions
    submissions.forEach((submission) => {
      const data = JSON.parse(submission.submissionData)

      pollFields.forEach((field) => {
        const fieldId = field.$id
        const value = data[fieldId]

        if (value !== undefined && value !== null && results[fieldId]) {
          // Handle single selection (string value)
          if (typeof value === 'string') {
            if (results[fieldId].voteCounts[value] !== undefined) {
              results[fieldId].voteCounts[value]++
              results[fieldId].totalVotes++
            }
          }
          // Handle multiple selection (array value)
          else if (Array.isArray(value)) {
            value.forEach((option) => {
              if (results[fieldId].voteCounts[option] !== undefined) {
                results[fieldId].voteCounts[option]++
                results[fieldId].totalVotes++
              }
            })
          }
        }
      })
    })

    return results
  }, [submissions, pollFields])

  // If no poll fields, show message
  if (pollFields.length === 0) {
    return (
      <div className="text-center py-12">
        <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No Poll Fields
        </h3>
        <p className="text-gray-500">
          Add poll fields to your form to see voting results here.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Polls</p>
                <p className="text-3xl font-bold text-gray-900">
                  {pollFields.length}
                </p>
              </div>
              <BarChart3 className="w-10 h-10 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Responses</p>
                <p className="text-3xl font-bold text-gray-900">
                  {submissions.length}
                </p>
              </div>
              <Users className="w-10 h-10 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Votes</p>
                <p className="text-3xl font-bold text-gray-900">
                  {Object.values(pollResults).reduce(
                    (sum, poll) => sum + poll.totalVotes,
                    0,
                  )}
                </p>
              </div>
              <BarChart3 className="w-10 h-10 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Poll Results */}
      {pollFields.map((field) => {
        const result = pollResults[field.$id]
        if (!result) return null

        return (
          <Card key={field.$id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-purple-600" />
                    {field.label}
                    {field.required && <span className="text-red-500">*</span>}
                  </CardTitle>
                  <CardDescription className="mt-1 flex items-center gap-2">
                    <Badge variant="outline">
                      {result.pollMode === 'single'
                        ? 'Single Choice'
                        : 'Multiple Choice'}
                    </Badge>
                    <span>
                      {result.totalVotes}{' '}
                      {result.totalVotes === 1 ? 'vote' : 'votes'}
                    </span>
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {result.options.map((option) => {
                  const votes = result.voteCounts[option] || 0
                  const percentage =
                    result.totalVotes > 0
                      ? Math.round((votes / result.totalVotes) * 100)
                      : 0

                  return (
                    <div key={option} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-gray-900">
                          {option}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-600">
                            {votes} {votes === 1 ? 'vote' : 'votes'}
                          </span>
                          <Badge variant="secondary">{percentage}%</Badge>
                        </div>
                      </div>
                      {/* Progress Bar */}
                      <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-purple-500 to-purple-600 transition-all duration-500 ease-out"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
