'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { StatusBadge } from './StatusBadge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { DisplayPost, PostStatus } from '@/lib/types'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu'
import { getValidStatusOptions, isValidStatusTransition } from '@/lib/rules/status.rules'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { AssignPostDialog } from './AssignPostDialog'
import { CompletePostDialog } from './CompletePostDialog'
import { addToast } from '@/components/ui/toaster'
// Using inline SVGs for icons
const PencilIcon = () => (
  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
  </svg>
)

const TrashIcon = () => (
  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
)

const UserIcon = () => (
  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
)

const CheckIcon = () => (
  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
)

interface PostCardProps {
  post: DisplayPost
  onEdit?: () => void
  onDelete?: () => void
  onStatusChange?: (status: PostStatus) => void
  onAssign?: (postId: string, assignedTo: string | null) => Promise<void>
  onComplete?: (postId: string, completionNotes: string) => Promise<void>
}

export function PostCard({ post, onEdit, onDelete, onStatusChange, onAssign, onComplete }: PostCardProps) {
  const [assignDialogOpen, setAssignDialogOpen] = useState(false)
  const [completeDialogOpen, setCompleteDialogOpen] = useState(false)

  const handleAssign = async (assignedTo: string | null) => {
    if (!onAssign) return
    try {
      await onAssign(post.id, assignedTo)
      addToast({
        title: 'Task Assigned',
        description: assignedTo ? 'Task has been assigned successfully' : 'Task has been unassigned'
      })
    } catch (error) {
      addToast({
        title: 'Assignment Failed',
        description: error instanceof Error ? error.message : 'Failed to assign task',
        variant: 'destructive'
      })
    }
  }

  const handleComplete = async (completionNotes: string) => {
    if (!onComplete) return
    try {
      await onComplete(post.id, completionNotes)
      addToast({
        title: 'Completion Submitted',
        description: 'Your completion has been submitted and is awaiting HOD approval'
      })
    } catch (error) {
      addToast({
        title: 'Completion Failed',
        description: error instanceof Error ? error.message : 'Failed to submit completion',
        variant: 'destructive'
      })
    }
  }

  return (
    <>
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            {/* Author */}
            {(post.authorName || post.authorAvatar) && (
              <div className="flex items-center gap-2 mb-2">
                <Avatar className="h-6 w-6">
                  {post.authorAvatar ? (
                    <AvatarImage src={post.authorAvatar} alt={post.authorName || 'Author'} />
                  ) : null}
                  <AvatarFallback>
                    {(post.authorName || 'U')
                      .split(' ')
                      .map(part => part.charAt(0))
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm text-gray-700 font-medium">{post.authorName || 'Unknown'}</span>
              </div>
            )}
            {/* Title and Status */}
            <div className="flex items-start justify-between mb-3">
              <h3 className="text-lg font-semibold text-gray-900 pr-2">
                {post.title}
              </h3>
              {post.canChangeStatus && onStatusChange ? (
                <DropdownMenu>
                  <DropdownMenuTrigger>
                    <div className="cursor-pointer">
                      <StatusBadge status={post.status} />
                    </div>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="right-0">
                    {(() => {
                      // Get valid status options based on current status
                      const validStatuses = getValidStatusOptions(post.status)
                      const allStatuses: PostStatus[] = ['posted', 'working', 'resolved']
                      
                      // Show current status + valid transitions
                      return allStatuses
                        .filter(status => 
                          status === post.status || isValidStatusTransition(post.status, status)
                        )
                        .map((status) => (
                          <DropdownMenuItem
                            key={status}
                            onClick={() => onStatusChange(status)}
                            className={cn(
                              'cursor-pointer',
                              post.status === status && 'bg-blue-50 text-blue-700',
                              !isValidStatusTransition(post.status, status) && status !== post.status && 'opacity-50 cursor-not-allowed'
                            )}
                            disabled={!isValidStatusTransition(post.status, status) && status !== post.status}
                          >
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </DropdownMenuItem>
                        ))
                    })()}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <StatusBadge status={post.status} />
              )}
            </div>

            

            {/* Description */}
            <p className="text-sm text-gray-600 mb-3 line-clamp-2">
              {post.description}
            </p>

            {/* Assigned User Info */}
            {post.assignedTo && (
              <div className="flex items-center gap-2 mb-2 text-sm text-gray-600">
                <UserIcon />
                <span>Assigned</span>
                {post.pendingFinalization && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
                    Pending Approval
                  </span>
                )}
              </div>
            )}

            {/* Metadata */}
            <div className="flex items-center gap-4 text-xs text-gray-500">
              {post.roomNumber && (
                <span className="flex items-center gap-1">
                  📍 Room {post.roomNumber}
                </span>
              )}
              {post.priority && (
                <span className={cn(
                  'px-2 py-0.5 rounded-full font-medium',
                  post.priority === 'critical' && 'bg-danger-100 text-danger-700',
                  post.priority === 'high' && 'bg-orange-100 text-orange-700',
                  post.priority === 'medium' && 'bg-yellow-100 text-yellow-700',
                  post.priority === 'low' && 'bg-blue-100 text-blue-700'
                )}>
                  {post.priority.charAt(0).toUpperCase() + post.priority.slice(1)}
                </span>
              )}
              <span>{post.formattedDate}</span>
            </div>

            {/* Images */}
            {post.images && post.images.length > 0 && (
              <div className="flex gap-2 mt-3">
                {post.images.slice(0, 3).map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt={`Image ${idx + 1}`}
                    className="w-16 h-16 object-cover rounded border border-gray-200"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          {(post.canEdit || post.canDelete || post.canAssign || post.canComplete) && (
            <div className="flex flex-col gap-2">
              {post.canAssign && onAssign && (
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setAssignDialogOpen(true)}
                  aria-label="Assign post"
                  title="Assign task"
                >
                  <UserIcon />
                </Button>
              )}
              {post.canComplete && onComplete && (
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setCompleteDialogOpen(true)}
                  aria-label="Complete post"
                  title="Submit completion"
                  className="text-green-600"
                >
                  <CheckIcon />
                </Button>
              )}
              {post.canEdit && (
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={onEdit}
                  aria-label="Edit post"
                >
                  <PencilIcon />
                </Button>
              )}
              {post.canDelete && (
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={onDelete}
                  aria-label="Delete post"
                  className="text-danger-600"
                >
                  <TrashIcon />
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>

    {/* Assignment Dialog */}
    {onAssign && (
      <AssignPostDialog
        open={assignDialogOpen}
        onOpenChange={setAssignDialogOpen}
        postId={post.id}
        currentAssignedTo={post.assignedTo}
        onAssign={handleAssign}
      />
    )}

    {/* Completion Dialog */}
    {onComplete && (
      <CompletePostDialog
        open={completeDialogOpen}
        onOpenChange={setCompleteDialogOpen}
        postId={post.id}
        onComplete={handleComplete}
      />
    )}
    </>
  )
}



