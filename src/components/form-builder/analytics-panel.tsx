import { useState, useMemo } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  BarChart3,
  TrendingUp,
  Users,
  MousePointerClick,
  Eye,
  CheckCircle,
  Key,
  Shield,
  Activity,
  Filter,
} from 'lucide-react'
import type { Forms, FormSubmissions } from '@/server/lib/appwrite.types'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface AnalyticsPanelProps {
  form: Forms
  submissions: FormSubmissions[]
}

export function AnalyticsPanel({ form, submissions }: AnalyticsPanelProps) {
  const [filterSource, setFilterSource] = useState<string>('all')
  const [filterMedium, setFilterMedium] = useState<string>('all')
  const [filterCampaign, setFilterCampaign] = useState<string>('all')
  const [sortBy, setSortBy] = useState<string>('count')

  // Extract unique UTM values for filters
  const utmSources = useMemo(() => {
    const sources = new Set<string>()
    submissions.forEach((sub) => {
      if (sub.utmSource) sources.add(sub.utmSource)
    })
    return Array.from(sources).sort()
  }, [submissions])

  const utmMediums = useMemo(() => {
    const mediums = new Set<string>()
    submissions.forEach((sub) => {
      if (sub.utmMedium) mediums.add(sub.utmMedium)
    })
    return Array.from(mediums).sort()
  }, [submissions])

  const utmCampaigns = useMemo(() => {
    const campaigns = new Set<string>()
    submissions.forEach((sub) => {
      if (sub.utmCampaign) campaigns.add(sub.utmCampaign)
    })
    return Array.from(campaigns).sort()
  }, [submissions])

  // Calculate statistics
  const stats = useMemo(() => {
    const totalSubmissions = submissions.length
    const submissionsWithUTM = submissions.filter(
      (s) => s.utmSource || s.utmMedium || s.utmCampaign,
    ).length
    const submissionsWithoutUTM = totalSubmissions - submissionsWithUTM

    // Passkey statistics
    const passkeyAttempts = form.passkeyAttempts || 0
    const passkeySuccesses = form.passkeySuccesses || 0
    const passkeyFailures = passkeyAttempts - passkeySuccesses
    const passkeySuccessRate =
      passkeyAttempts > 0
        ? ((passkeySuccesses / passkeyAttempts) * 100).toFixed(1)
        : '0'

    // Access statistics
    const totalViews = form.totalViews || 0
    const completionRate = form.completionRate || 0
    const conversionRate =
      totalViews > 0 ? ((totalSubmissions / totalViews) * 100).toFixed(1) : '0'

    // Group by UTM parameters
    const bySource: Record<string, number> = {}
    const byMedium: Record<string, number> = {}
    const byCampaign: Record<string, number> = {}

    submissions.forEach((sub) => {
      if (sub.utmSource) {
        bySource[sub.utmSource] = (bySource[sub.utmSource] || 0) + 1
      }
      if (sub.utmMedium) {
        byMedium[sub.utmMedium] = (byMedium[sub.utmMedium] || 0) + 1
      }
      if (sub.utmCampaign) {
        byCampaign[sub.utmCampaign] = (byCampaign[sub.utmCampaign] || 0) + 1
      }
    })

    return {
      totalSubmissions,
      submissionsWithUTM,
      submissionsWithoutUTM,
      totalViews,
      completionRate,
      conversionRate,
      passkeyAttempts,
      passkeySuccesses,
      passkeyFailures,
      passkeySuccessRate,
      bySource,
      byMedium,
      byCampaign,
    }
  }, [submissions, form])

  // Filter submissions
  const filteredSubmissions = useMemo(() => {
    return submissions.filter((sub) => {
      if (filterSource !== 'all' && sub.utmSource !== filterSource) return false
      if (filterMedium !== 'all' && sub.utmMedium !== filterMedium) return false
      if (filterCampaign !== 'all' && sub.utmCampaign !== filterCampaign)
        return false
      return true
    })
  }, [submissions, filterSource, filterMedium, filterCampaign])

  // Sort UTM breakdown
  const sortedSourceData = useMemo(() => {
    const data = Object.entries(stats.bySource).map(([source, count]) => ({
      source,
      count,
      percentage: ((count / stats.totalSubmissions) * 100).toFixed(1),
    }))

    if (sortBy === 'count') {
      return data.sort((a, b) => b.count - a.count)
    } else if (sortBy === 'name') {
      return data.sort((a, b) => a.source.localeCompare(b.source))
    }
    return data
  }, [stats.bySource, stats.totalSubmissions, sortBy])

  const sortedMediumData = useMemo(() => {
    const data = Object.entries(stats.byMedium).map(([medium, count]) => ({
      medium,
      count,
      percentage: ((count / stats.totalSubmissions) * 100).toFixed(1),
    }))

    if (sortBy === 'count') {
      return data.sort((a, b) => b.count - a.count)
    } else if (sortBy === 'name') {
      return data.sort((a, b) => a.medium.localeCompare(b.medium))
    }
    return data
  }, [stats.byMedium, stats.totalSubmissions, sortBy])

  const sortedCampaignData = useMemo(() => {
    const data = Object.entries(stats.byCampaign).map(([campaign, count]) => ({
      campaign,
      count,
      percentage: ((count / stats.totalSubmissions) * 100).toFixed(1),
    }))

    if (sortBy === 'count') {
      return data.sort((a, b) => b.count - a.count)
    } else if (sortBy === 'name') {
      return data.sort((a, b) => a.campaign.localeCompare(b.campaign))
    }
    return data
  }, [stats.byCampaign, stats.totalSubmissions, sortBy])

  const clearFilters = () => {
    setFilterSource('all')
    setFilterMedium('all')
    setFilterCampaign('all')
  }

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-gray-100 dark:scrollbar-track-gray-800">
      <div className="max-w-7xl mx-auto p-8 space-y-8">
        {/* Header */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-primary" />
            Analytics & Statistics
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Track form performance, UTM parameters, and access statistics
          </p>
        </div>

        {/* Overview Stats Cards - Row 1: Access Metrics */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Access & Performance
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Total Views
                  </p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                    {stats.totalViews}
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                  <Eye className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Total Submissions
                  </p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                    {stats.totalSubmissions}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Conversion Rate
                  </p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                    {stats.conversionRate}%
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    Views → Submissions
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Completion Rate
                  </p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                    {stats.completionRate.toFixed(1)}%
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    Started → Completed
                  </p>
                </div>
                <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Passkey Protection Stats */}
        {form.passkeyEnabled && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Passkey Protection
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Total Attempts
                    </p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                      {stats.passkeyAttempts}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900 rounded-lg flex items-center justify-center">
                    <Key className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Successful Access
                    </p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                      {stats.passkeySuccesses}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Failed Attempts
                    </p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                      {stats.passkeyFailures}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-red-100 dark:bg-red-900 rounded-lg flex items-center justify-center">
                    <Shield className="w-6 h-6 text-red-600 dark:text-red-400" />
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Success Rate
                    </p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                      {stats.passkeySuccessRate}%
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                    <Activity className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* UTM Tracking Stats */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            UTM Tracking
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    With UTM Tracking
                  </p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                    {stats.submissionsWithUTM}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    {stats.totalSubmissions > 0
                      ? (
                          (stats.submissionsWithUTM / stats.totalSubmissions) *
                          100
                        ).toFixed(1)
                      : '0'}
                    % of total
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Direct (No UTM)
                  </p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                    {stats.submissionsWithoutUTM}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    {stats.totalSubmissions > 0
                      ? (
                          (stats.submissionsWithoutUTM /
                            stats.totalSubmissions) *
                          100
                        ).toFixed(1)
                      : '0'}
                    % of total
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                  <MousePointerClick className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Unique Sources
                  </p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                    {utmSources.length}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    {utmMediums.length} mediums, {utmCampaigns.length} campaigns
                  </p>
                </div>
                <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Filters and Sorting */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Filters & Sorting
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">
                Source
              </label>
              <Select value={filterSource} onValueChange={setFilterSource}>
                <SelectTrigger>
                  <SelectValue placeholder="All sources" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All sources</SelectItem>
                  {utmSources.map((source) => (
                    <SelectItem key={source} value={source}>
                      {source}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">
                Medium
              </label>
              <Select value={filterMedium} onValueChange={setFilterMedium}>
                <SelectTrigger>
                  <SelectValue placeholder="All mediums" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All mediums</SelectItem>
                  {utmMediums.map((medium) => (
                    <SelectItem key={medium} value={medium}>
                      {medium}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">
                Campaign
              </label>
              <Select value={filterCampaign} onValueChange={setFilterCampaign}>
                <SelectTrigger>
                  <SelectValue placeholder="All campaigns" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All campaigns</SelectItem>
                  {utmCampaigns.map((campaign) => (
                    <SelectItem key={campaign} value={campaign}>
                      {campaign}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">
                Sort By
              </label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="count">Count (High to Low)</SelectItem>
                  <SelectItem value="name">Name (A-Z)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {(filterSource !== 'all' ||
            filterMedium !== 'all' ||
            filterCampaign !== 'all') && (
            <div className="mt-4">
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear Filters
              </Button>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                Showing {filteredSubmissions.length} of {stats.totalSubmissions}{' '}
                submissions
              </p>
            </div>
          )}
        </Card>

        {/* UTM Breakdown Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* By Source */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              By Source
            </h3>
            {sortedSourceData.length > 0 ? (
              <div className="space-y-3">
                {sortedSourceData.map((item) => (
                  <div
                    key={item.source}
                    className="flex items-center justify-between"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {item.source}
                      </p>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-1">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                    </div>
                    <div className="ml-4 flex flex-col items-end">
                      <Badge variant="secondary">{item.count}</Badge>
                      <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {item.percentage}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No UTM source data available
              </p>
            )}
          </Card>

          {/* By Medium */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              By Medium
            </h3>
            {sortedMediumData.length > 0 ? (
              <div className="space-y-3">
                {sortedMediumData.map((item) => (
                  <div
                    key={item.medium}
                    className="flex items-center justify-between"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {item.medium}
                      </p>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-1">
                        <div
                          className="bg-green-600 h-2 rounded-full"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                    </div>
                    <div className="ml-4 flex flex-col items-end">
                      <Badge variant="secondary">{item.count}</Badge>
                      <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {item.percentage}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No UTM medium data available
              </p>
            )}
          </Card>

          {/* By Campaign */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              By Campaign
            </h3>
            {sortedCampaignData.length > 0 ? (
              <div className="space-y-3">
                {sortedCampaignData.map((item) => (
                  <div
                    key={item.campaign}
                    className="flex items-center justify-between"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {item.campaign}
                      </p>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-1">
                        <div
                          className="bg-purple-600 h-2 rounded-full"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                    </div>
                    <div className="ml-4 flex flex-col items-end">
                      <Badge variant="secondary">{item.count}</Badge>
                      <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {item.percentage}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No UTM campaign data available
              </p>
            )}
          </Card>
        </div>

        {/* Detailed Submissions Table */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            UTM Details
          </h3>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Submitted At</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Medium</TableHead>
                  <TableHead>Campaign</TableHead>
                  <TableHead>Content</TableHead>
                  <TableHead>Term</TableHead>
                  <TableHead>Participant</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSubmissions.length > 0 ? (
                  filteredSubmissions.map((submission) => (
                    <TableRow key={submission.$id}>
                      <TableCell className="text-sm">
                        {submission.submittedAt
                          ? new Date(submission.submittedAt).toLocaleString(
                              'en-US',
                              {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              },
                            )
                          : 'N/A'}
                      </TableCell>
                      <TableCell>
                        {submission.utmSource ? (
                          <Badge variant="outline">
                            {submission.utmSource}
                          </Badge>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {submission.utmMedium ? (
                          <Badge variant="outline">
                            {submission.utmMedium}
                          </Badge>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {submission.utmCampaign ? (
                          <Badge variant="outline">
                            {submission.utmCampaign}
                          </Badge>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {submission.utmContent ? (
                          <span className="text-sm text-gray-700 dark:text-gray-300">
                            {submission.utmContent}
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {submission.utmTerm ? (
                          <span className="text-sm text-gray-700 dark:text-gray-300">
                            {submission.utmTerm}
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm">
                        {submission.participantEmail || (
                          <span className="text-gray-400">Anonymous</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center text-gray-500 py-8"
                    >
                      No submissions match the selected filters
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </div>
  )
}
