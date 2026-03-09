'use client'

import * as React from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { validateImageFile } from '@/lib/utils/upload-client'
import { addToast } from '@/components/ui/toaster'
import { getInitials } from '@/lib/utils'
import type { AuthUser } from '@/lib/types'

interface EditProfileDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  user: AuthUser | null
  onUpdate: (data: { name: string; avatar?: string | null }) => Promise<void>
}

export function EditProfileDialog({ open, onOpenChange, user, onUpdate }: EditProfileDialogProps) {
  const [name, setName] = React.useState('')
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null)
  const [removeExistingAvatar, setRemoveExistingAvatar] = React.useState(false)
  const [isUploading, setIsUploading] = React.useState(false)
  const [isSaving, setIsSaving] = React.useState(false)
  const [errors, setErrors] = React.useState<{ name?: string; photo?: string }>({})

  // Initialize form when dialog opens or user changes
  React.useEffect(() => {
    if (open && user) {
      setName(user.name || '')
      setSelectedFile(null)
      setPreviewUrl(null)
      setRemoveExistingAvatar(false)
      setErrors({})
    }
  }, [open, user])

  // Generate preview URL for selected file
  const previewUrlRef = React.useRef<string | null>(null)

  React.useEffect(() => {
    if (selectedFile) {
      const url = URL.createObjectURL(selectedFile)
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
      }
      previewUrlRef.current = url
      setPreviewUrl(url)
    } else {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
        previewUrlRef.current = null
      }
      setPreviewUrl(null)
    }

    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
        previewUrlRef.current = null
      }
    }
  }, [selectedFile])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) {
      setSelectedFile(null)
      setRemoveExistingAvatar(false)
      return
    }

    // Validate file
    const validationError = validateImageFile(file)
    if (validationError) {
      setErrors(prev => ({ ...prev, photo: validationError }))
      setSelectedFile(null)
      return
    }

    setErrors(prev => {
      const { photo, ...rest } = prev
      return { ...rest }
    })
    setSelectedFile(file)
    setRemoveExistingAvatar(false) // If selecting new file, cancel remove action
  }

  const handleRemovePhoto = () => {
    setSelectedFile(null)
    setPreviewUrl(null)
    // Always cleanly remove only the 'photo' field from errors, for consistency with the rest of the codebase
    setErrors(prev => {
      if (prev.photo === undefined) return prev
      const { photo, ...rest } = prev
      return rest
    })
  }

  const handleRemoveExistingPhoto = () => {
    setRemoveExistingAvatar(true)
    setSelectedFile(null)
    setPreviewUrl(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Reset errors
    setErrors({})

    // Validate name
    const trimmedName = name.trim()
    if (!trimmedName) {
      setErrors({ name: 'Name is required' })
      return
    }
    if (trimmedName.length < 2) {
      setErrors({ name: 'Name must be at least 2 characters long' })
      return
    }
    if (trimmedName.length > 100) {
      setErrors({ name: 'Name must be less than 100 characters' })
      return
    }

    setIsSaving(true)

    try {
      let avatarUrl: string | null | undefined = undefined

      // Upload photo if one is selected
      if (selectedFile) {
        setIsUploading(true)
        try {
          // Use direct FormData upload (more reliable than DataTransfer)
          const formData = new FormData()
          formData.append('files', selectedFile)

          const token = typeof window !== 'undefined' 
            ? localStorage.getItem('token') 
            : null

          if (!token) {
            throw new Error('Not authenticated')
          }

          const uploadResponse = await fetch('/api/upload', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`
            },
            body: formData
          })

          const uploadData = await uploadResponse.json()

          if (!uploadResponse.ok) {
            throw new Error(uploadData.error || 'Failed to upload photo')
          }

          if (!uploadData.data?.urls || uploadData.data.urls.length === 0) {
            throw new Error('No URL returned from upload')
          }

          avatarUrl = uploadData.data.urls[0]
          setIsUploading(false)
        } catch (error) {
          setIsUploading(false)
          setIsSaving(false)
          const errorMessage = error instanceof Error ? error.message : 'Failed to upload photo'
          console.error('Upload error:', error) // Log for debugging
          setErrors({ photo: errorMessage })
          addToast({
            title: 'Upload failed',
            description: errorMessage,
            variant: 'destructive'
          })
          return
        }
      }

      // Determine avatar value
      let finalAvatar: string | null | undefined = undefined
      
      if (removeExistingAvatar) {
        // User wants to remove existing avatar
        finalAvatar = null
      } else if (avatarUrl !== undefined) {
        // User uploaded a new photo
        finalAvatar = avatarUrl
      }
      // If undefined, avatar field won't be sent (no change)

      // Update profile
      await onUpdate({
        name: trimmedName,
        ...(finalAvatar !== undefined && { avatar: finalAvatar })
      })

      // Success!
      addToast({
        title: 'Profile updated',
        description: 'Your profile has been updated successfully.'
      })

      // Close dialog
      onOpenChange(false)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update profile'
      addToast({
        title: 'Update failed',
        description: errorMessage,
        variant: 'destructive'
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setName(user?.name || '')
    setSelectedFile(null)
    setPreviewUrl(null)
    setRemoveExistingAvatar(false)
    setErrors({})
    onOpenChange(false)
  }

  const currentAvatarUrl = removeExistingAvatar ? null : (previewUrl || user?.avatar || null)
  const currentInitials = getInitials(name || user?.name || '')

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Profile</DialogTitle>
          <DialogDescription>
            Update your profile information. Changes will be visible immediately.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Profile Photo */}
          <div className="space-y-3">
            <Label htmlFor="photo">Profile Photo</Label>
            <div className="flex items-center gap-4">
              <Avatar className="w-20 h-20">
                <AvatarImage 
                  src={currentAvatarUrl ?? undefined} 
                  alt={name || user?.name || 'User avatar'} 
                />
                <AvatarFallback className="text-lg">
                  {currentInitials}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 space-y-2">
                <div className="flex gap-2">
                  <Input
                    id="photo"
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleFileChange}
                    disabled={isUploading || isSaving}
                    className="text-sm"
                  />
                  <div className="flex gap-2">
                    {selectedFile && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleRemovePhoto}
                        disabled={isUploading || isSaving}
                      >
                        Cancel
                      </Button>
                    )}
                    {user?.avatar && !selectedFile && !removeExistingAvatar && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleRemoveExistingPhoto}
                        disabled={isUploading || isSaving}
                      >
                        Remove Photo
                      </Button>
                    )}
                    {removeExistingAvatar && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setRemoveExistingAvatar(false)
                          setPreviewUrl(user?.avatar ?? null)
                        }}
                        disabled={isUploading || isSaving}
                      >
                        Restore
                      </Button>
                    )}
                  </div>
                </div>
                {errors.photo && (
                  <p className="text-sm text-red-600">{errors.photo}</p>
                )}
                <p className="text-xs text-gray-500">
                  JPG, PNG, or WebP. Max 5MB.
                </p>
              </div>
            </div>
          </div>

          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (errors.name) {
                  // Always cleanly remove only the 'name' field from errors, for consistency with the rest of the codebase
                  setErrors(prev => {
                    if (prev.name === undefined) return prev
                    const { name, ...rest } = prev
                    return rest
                  })
                }
              }}
              disabled={isSaving || isUploading}
              placeholder="Your name"
              required
            />
            {errors.name && (
              <p className="text-sm text-red-600">{errors.name}</p>
            )}
          </div>

          {/* Email (read-only) */}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={user?.email || ''}
              disabled
              className="bg-gray-50 cursor-not-allowed"
            />
            <p className="text-xs text-gray-500">Email cannot be changed</p>
          </div>

          {/* Department (read-only, if exists) */}
          {user?.department && (
            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Input
                id="department"
                type="text"
                value={user.department}
                disabled
                className="bg-gray-50 cursor-not-allowed"
              />
              <p className="text-xs text-gray-500">Department cannot be changed</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isSaving || isUploading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSaving || isUploading || !name.trim()}
            >
              {isSaving || isUploading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

