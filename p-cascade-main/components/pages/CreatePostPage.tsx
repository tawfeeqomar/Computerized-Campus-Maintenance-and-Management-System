'use client'

import type { CreatePostData } from '@/lib/types'
import { useCreatePostPresenter } from '@/lib/presenters'
import { PostFormWidget } from '@/components/widgets/PostFormWidget'
import { Card, CardContent } from '@/components/ui/card'
import { addToast } from '@/components/ui/toaster'

interface CreatePostPageProps {
  onNavigate?: (view: string) => void
  editPostId?: string | null
}

export function CreatePostPage({ onNavigate, editPostId }: CreatePostPageProps = {}) {
  const vm = useCreatePostPresenter(editPostId || null)

  const handleSubmit = async (data: CreatePostData) => {
    const result = await vm.handleSubmit(data)
    
    if (result.success) {
      addToast({
        title: vm.isEditMode ? 'Issue updated successfully!' : 'Issue reported successfully!',
        description: vm.isEditMode ? 'Your issue has been updated.' : 'Your issue has been submitted for review.'
      })
      // Navigate to home after a short delay
      setTimeout(() => {
        onNavigate?.('home')
      }, 1500)
    } else {
      addToast({
        title: vm.isEditMode ? 'Failed to update issue' : 'Failed to report issue',
        description: result.error || 'Please check the form and try again.',
        variant: 'destructive'
      })
    }
  }

  if (!vm.canCreate) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-gray-600">You don't have permission to create posts</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          {vm.isEditMode ? 'Edit Issue' : 'Report Issue'}
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          {vm.isEditMode ? 'Update your campus issue or request' : 'Submit a new campus issue or request'}
        </p>
      </div>

      <PostFormWidget
        fields={vm.fields}
        onSubmit={handleSubmit}
        isSubmitting={vm.isSubmitting}
        errors={vm.errors}
        initialData={vm.initialData}
      />
    </div>
  )
}



