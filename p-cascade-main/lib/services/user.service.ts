import { User, UserRole } from '@/lib/types'

/**
 * Get user initials from name
 */
export function getUserInitials(name: string): string {
  if (!name) return '??'
  
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

/**
 * Get human-readable role label
 */
export function getUserRoleLabel(role: UserRole): string {
  const labels: Record<UserRole, string> = {
    student: 'Student',
    hod: 'Head of Department',
    department: 'Department Staff'
  }
  
  return labels[role] || role
}

/**
 * Format user for display
 */
export function formatUserForDisplay(user: User) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    roleLabel: getUserRoleLabel(user.role),
    department: user.department,
    avatar: user.avatar,
    initials: getUserInitials(user.name),
    memberSince: new Date(user.createdAt).toLocaleDateString()
  }
}

/**
 * Find users by role
 */
export function findUsersByRole(users: User[], role: UserRole): User[] {
  return users.filter(user => user.role === role)
}

/**
 * Find users by department
 */
export function findUsersByDepartment(users: User[], department: string): User[] {
  return users.filter(user => user.department === department)
}



