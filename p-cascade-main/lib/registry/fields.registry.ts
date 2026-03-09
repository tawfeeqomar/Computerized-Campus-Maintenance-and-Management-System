export interface FieldDefinition {
  id: string
  label: string
  type: 'text' | 'textarea' | 'file'
  placeholder?: string
  required: boolean
  validation?: any
  helpText?: string
}

/**
 * Form field definitions for create post form
 */
const CREATE_POST_FIELDS: FieldDefinition[] = [
  {
    id: 'title',
    label: 'Issue Title',
    type: 'text',
    placeholder: 'Brief description of the issue',
    required: true,
    helpText: 'Minimum 5 characters'
  },
  {
    id: 'description',
    label: 'Description',
    type: 'textarea',
    placeholder: 'Detailed explanation',
    required: true,
    helpText: 'Provide as much detail as possible'
  },
  {
    id: 'roomNumber',
    label: 'Room Number',
    type: 'text',
    placeholder: 'e.g., 301A',
    required: false,
    helpText: 'Optional'
  },
  {
    id: 'images',
    label: 'Images',
    type: 'file',
    required: false,
    helpText: 'Upload up to 3 images (max 5MB each)'
  }
]

/**
 * Get form fields for a specific form
 */
export function getFormFields(formId: string): FieldDefinition[] {
  if (formId === 'createPost') return CREATE_POST_FIELDS
  return []
}

/**
 * Get specific field definition
 */
export function getFieldDefinition(formId: string, fieldId: string): FieldDefinition | undefined {
  const fields = getFormFields(formId)
  return fields.find(field => field.id === fieldId)
}



