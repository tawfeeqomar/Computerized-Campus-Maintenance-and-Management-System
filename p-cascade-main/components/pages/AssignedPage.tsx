'use client'

import { useAssignedPresenter } from '@/lib/presenters'
import { PostListWidget } from '@/components/widgets/PostListWidget'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface AssignedPageProps {
  onNavigate?: (view: string) => void
  editPostId?: string | null
}

export function AssignedPage({ onNavigate }: AssignedPageProps = {}) {
  const vm = useAssignedPresenter(onNavigate ? { onNavigate } : {})

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Assigned to Me</h1>
          <p className="text-sm text-gray-600 mt-1">
            View and manage tasks assigned to you
          </p>
        </div>
      </div>

      {/* Statistics Card */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{vm.stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Working</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{vm.stats.working}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Pending Approval</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{vm.stats.pending}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{vm.stats.completed}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <FilterButton
          active={vm.filter === 'all'}
          onClick={() => vm.setFilter('all')}
        >
          All
        </FilterButton>
        <FilterButton
          active={vm.filter === 'working'}
          onClick={() => vm.setFilter('working')}
        >
          Working
        </FilterButton>
        <FilterButton
          active={vm.filter === 'pending'}
          onClick={() => vm.setFilter('pending')}
        >
          Pending Approval
        </FilterButton>
        <FilterButton
          active={vm.filter === 'completed'}
          onClick={() => vm.setFilter('completed')}
        >
          Completed
        </FilterButton>
      </div>

      {/* Post List */}
      <PostListWidget
        posts={vm.posts}
        isLoading={vm.isLoading}
        emptyMessage="No tasks assigned to you yet."
        onEdit={vm.handleEdit}
        onDelete={vm.handleDelete}
        onComplete={vm.handleComplete}
      />
    </div>
  )
}

function FilterButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <Button
      variant={active ? 'default' : 'outline'}
      size="sm"
      onClick={onClick}
    >
      {children}
    </Button>
  )
}

