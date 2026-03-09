'use client'

import { Card } from '@/components/ui/card'
import { PostCard } from '@/components/shared/PostCard'
import type { DisplayPost, PostStatus } from '@/lib/types'

interface PostListWidgetProps {
  posts: DisplayPost[]
  isLoading?: boolean
  emptyMessage?: string
  onEdit?: (post: DisplayPost) => void
  onDelete?: (post: DisplayPost) => void
  onStatusChange?: (postId: string, status: PostStatus) => void
  onAssign?: (postId: string, assignedTo: string | null) => Promise<void>
  onComplete?: (postId: string, completionNotes: string) => Promise<void>
}

export function PostListWidget({
  posts,
  isLoading,
  emptyMessage = 'No posts found',
  onEdit,
  onDelete,
  onStatusChange,
  onAssign,
  onComplete
}: PostListWidgetProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <div className="p-6">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-full mb-4"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          </Card>
        ))}
      </div>
    )
  }

  if (posts.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {posts.map(post => (
        <PostCard
          key={post.id}
          post={post}
          onEdit={() => onEdit?.(post)}
          onDelete={() => onDelete?.(post)}
          onStatusChange={(status) => onStatusChange?.(post.id, status)}
          onAssign={onAssign}
          onComplete={onComplete}
        />
      ))}
    </div>
  )
}



