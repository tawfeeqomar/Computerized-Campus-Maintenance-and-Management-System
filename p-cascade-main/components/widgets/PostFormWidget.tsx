'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import type { FieldDefinition, FormErrors } from '@/lib/types'
import type { CreatePostData } from '@/lib/types'
import { uploadImages, validateImageFile } from '@/lib/utils/upload-client'

interface PostFormWidgetProps {
  fields: FieldDefinition[]
  onSubmit: (data: CreatePostData) => Promise<any>
  isSubmitting?: boolean
  errors?: FormErrors
  initialData?: Partial<CreatePostData>
}

export function PostFormWidget({
  fields,
  onSubmit,
  isSubmitting,
  errors,
  initialData
}: PostFormWidgetProps) {
  const [formData, setFormData] = useState<Record<string, string>>(() => {
    const data: Record<string, string> = {}
    if (initialData) {
      if (initialData.title) data.title = initialData.title
      if (initialData.description) data.description = initialData.description
      if (initialData.roomNumber) data.roomNumber = initialData.roomNumber
    }
    return data
  })

  const [selectedImages, setSelectedImages] = useState<File[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const [uploadProgress, setUploadProgress] = useState(false)
  const [uploadError, setUploadError] = useState<string>('')

  const fileInputRef = useRef<HTMLInputElement>(null)
  
  useEffect(() => {
    if (initialData && Object.keys(initialData).length > 0) {
      const newData: Record<string, string> = {}
      if (initialData.title) newData.title = initialData.title
      if (initialData.description) newData.description = initialData.description
      if (initialData.roomNumber) newData.roomNumber = initialData.roomNumber
      setFormData(newData)
    }
  }, [initialData])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setUploadError('')

    // Validate and filter files
    const validFiles: File[] = []
    const newPreviews: string[] = []

    for (const file of files.slice(0, 3)) {
      const error = validateImageFile(file)
      if (!error) {
        validFiles.push(file)
        // Create preview
        const reader = new FileReader()
        reader.onload = (event) => {
          const result = event.target?.result
          if (result) {
            const preview = result as string
            newPreviews.push(preview)
            setImagePreviews(prev => [...prev, preview])
          }
        }
        reader.readAsDataURL(file)
      } else {
        setUploadError(error)
      }
    }

    setSelectedImages(prev => {
      const updated = [...prev, ...validFiles].slice(0, 3)
      return updated
    })
  }

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index))
    setImagePreviews(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setUploadError('')

    // Upload images if any selected
    let finalImageUrls: string[] = []
    
    if (selectedImages.length > 0) {
      setUploadProgress(true)
      try {
        // Create FileList from File array
        const fileList = new DataTransfer()
        selectedImages.forEach(file => fileList.items.add(file))
        
        const result = await uploadImages(fileList.files)
        
        if (result.error) {
          setUploadError(result.error)
          setUploadProgress(false)
          return
        }

        finalImageUrls = result.urls
        setUploadProgress(false)
      } catch (error) {
        setUploadError('Failed to upload images')
        setUploadProgress(false)
        return
      }
    }

    // Submit with image URLs (construct proper CreatePostPayload)
    const payload: CreatePostData = {
      title: formData.title || '',
      description: formData.description || '',
      roomNumber: formData.roomNumber || undefined,
      images: finalImageUrls.length > 0 ? finalImageUrls : undefined
    }
    await onSubmit(payload)
    
    // Reset form
    setSelectedImages([])
    setImagePreviews([])
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleChange = (fieldId: string, value: string) => {
    setFormData(prev => ({ ...prev, [fieldId]: value }))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Report New Issue</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map(field => (
            field.id === 'images' ? null : (
              <div key={field.id}>
                <Label htmlFor={field.id}>{field.label}</Label>
                {field.type === 'textarea' ? (
                  <Textarea
                    id={field.id}
                    placeholder={field.placeholder}
                    required={field.required}
                    value={formData[field.id] || ''}
                    onChange={e => handleChange(field.id, e.target.value)}
                    className={errors?.[field.id] ? 'border-danger-500' : ''}
                  />
                ) : (
                  <Input
                    id={field.id}
                    type="text"
                    placeholder={field.placeholder}
                    required={field.required}
                    value={formData[field.id] || ''}
                    onChange={e => handleChange(field.id, e.target.value)}
                    className={errors?.[field.id] ? 'border-danger-500' : ''}
                  />
                )}
                {errors?.[field.id] && (
                  <p className="text-xs text-danger-600 mt-1">{errors[field.id]}</p>
                )}
                {field.helpText && (
                  <p className="text-xs text-gray-500 mt-1">{field.helpText}</p>
                )}
              </div>
            )
          ))}

          {/* Image Upload Section */}
          <div>
            <Label htmlFor="images">Images (Optional, max 3)</Label>
            <Input
              ref={fileInputRef}
              id="images"
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              multiple
              onChange={handleFileSelect}
              disabled={uploadProgress || selectedImages.length >= 3}
              className="mb-2"
            />
            <p className="text-xs text-gray-500">
              Supported: JPG, PNG, WebP. Max 5MB per image.
            </p>
            
            {uploadError && (
              <p className="text-xs text-danger-600 mt-1">{uploadError}</p>
            )}

            {uploadProgress && (
              <p className="text-xs text-blue-600 mt-1">Uploading images...</p>
            )}

            {/* Image Previews */}
            {imagePreviews.length > 0 && (
              <div className="grid grid-cols-3 gap-4 mt-4">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="relative">
                    <img
                      src={preview}
                      alt={`Preview ${index + 1}`}
                      className="w-full h-24 object-cover rounded border"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Button type="submit" disabled={isSubmitting || uploadProgress} className="w-full">
            {isSubmitting || uploadProgress ? 'Saving...' : (initialData?.title ? 'Update' : 'Submit')}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}