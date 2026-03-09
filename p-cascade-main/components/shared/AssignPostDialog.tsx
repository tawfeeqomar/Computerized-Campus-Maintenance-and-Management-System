'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { useUsersStore } from '@/features/users'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

interface AssignPostDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  postId: string
  currentAssignedTo?: string
  onAssign: (userId: string | null) => Promise<void>
}

export function AssignPostDialog({
  open,
  onOpenChange,
  postId,
  currentAssignedTo,
  onAssign
}: AssignPostDialogProps) {
  const { users, isLoading, error, fetchUsers } = useUsersStore()
  const [selectedUserId, setSelectedUserId] = useState<string | null>(currentAssignedTo || null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Fetch users when dialog opens
  useEffect(() => {
    if (open) {
      fetchUsers('department').catch(console.error)
      setSelectedUserId(currentAssignedTo || null)
    }
  }, [open, currentAssignedTo, fetchUsers])

  const handleSubmit = async () => {
    setIsSubmitting(true)
    try {
      await onAssign(selectedUserId)
      onOpenChange(false)
    } catch (error) {
      console.error('Failed to assign:', error)
      // Error handling is done in the parent component
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleUnassign = async () => {
    setIsSubmitting(true)
    try {
      await onAssign(null)
      onOpenChange(false)
    } catch (error) {
      console.error('Failed to unassign:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Assign Task</DialogTitle>
          <DialogDescription>
            Select a department staff member to assign this task to, or leave unassigned.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">
              {error}
            </div>
          )}

          {isLoading ? (
            <div className="py-8 text-center text-gray-500">
              Loading users...
            </div>
          ) : users.length === 0 ? (
            <div className="py-8 text-center text-gray-500">
              No department staff available
            </div>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              <div
                className={cn(
                  'flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors',
                  selectedUserId === null
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                )}
                onClick={() => setSelectedUserId(null)}
              >
                <div className="flex-1">
                  <div className="font-medium text-gray-900">Unassigned</div>
                  <div className="text-sm text-gray-500">Leave task unassigned</div>
                </div>
              </div>

              {users.map((user) => (
                <div
                  key={user.id}
                  className={cn(
                    'flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors',
                    selectedUserId === user.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  )}
                  onClick={() => setSelectedUserId(user.id)}
                >
                  <Avatar className="h-10 w-10">
                    {user.avatar ? (
                      <AvatarImage src={user.avatar} alt={user.name} />
                    ) : null}
                    <AvatarFallback>
                      {user.name
                        .split(' ')
                        .map(part => part.charAt(0))
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{user.name}</div>
                    <div className="text-sm text-gray-500">
                      {user.department || 'No department'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-2 pt-4">
            {currentAssignedTo && (
              <Button
                variant="outline"
                onClick={handleUnassign}
                disabled={isSubmitting}
                className="flex-1"
              >
                Unassign
              </Button>
            )}
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || isLoading}
              className="flex-1"
            >
              {isSubmitting ? 'Assigning...' : 'Assign'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

