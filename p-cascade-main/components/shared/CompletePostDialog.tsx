'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

interface CompletePostDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  postId: string
  onComplete: (completionNotes: string) => Promise<void>
}

export function CompletePostDialog({
  open,
  onOpenChange,
  postId,
  onComplete
}: CompletePostDialogProps) {
  const [completionNotes, setCompletionNotes] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async () => {
    setIsSubmitting(true)
    try {
      await onComplete(completionNotes)
      setCompletionNotes('')
      onOpenChange(false)
    } catch (error) {
      console.error('Failed to complete:', error)
      // Error handling is done in the parent component
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    setCompletionNotes('')
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Complete Task</DialogTitle>
          <DialogDescription>
            Submit completion details. The task will be marked as pending HOD approval.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div>
            <Label htmlFor="completionNotes">Completion Notes (Optional)</Label>
            <Textarea
              id="completionNotes"
              placeholder="Describe what was done to complete this task..."
              value={completionNotes}
              onChange={(e) => setCompletionNotes(e.target.value)}
              rows={4}
              className="mt-2"
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={isSubmitting}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex-1"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Completion'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

