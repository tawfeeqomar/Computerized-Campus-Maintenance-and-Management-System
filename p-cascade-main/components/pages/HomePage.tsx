'use client'

import { useHomePresenter } from '@/lib/presenters'
import { PostListWidget } from '@/components/widgets/PostListWidget'
import { Button } from '@/components/ui/button'

interface HomePageProps {
  onNavigate?: (view: string) => void
  editPostId?: string | null
}

export function HomePage({ onNavigate }: HomePageProps = {}) {
  const vm = useHomePresenter(onNavigate ? { onNavigate } : {})

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">All Issues</h1>
          <p className="text-sm text-gray-600 mt-1">
            View and manage campus issues
          </p>
        </div>
        
        {/* Button removed - use sidebar "Post" button instead */}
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
          active={vm.filter === 'posted'}
          onClick={() => vm.setFilter('posted')}
        >
          Posted
        </FilterButton>
        <FilterButton
          active={vm.filter === 'working'}
          onClick={() => vm.setFilter('working')}
        >
          Working
        </FilterButton>
        <FilterButton
          active={vm.filter === 'resolved'}
          onClick={() => vm.setFilter('resolved')}
        >
          Resolved
        </FilterButton>
      </div>

      {/* Post List */}
      <PostListWidget
        posts={vm.posts}
        isLoading={vm.isLoading}
        onEdit={vm.handleEdit}
        onDelete={vm.handleDelete}
        onStatusChange={vm.handleStatusChange}
        onAssign={vm.handleAssign}
        onComplete={vm.handleComplete}
      />
    </div>
  )
}

function FilterButton({ active, onClick, children }: any) {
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



