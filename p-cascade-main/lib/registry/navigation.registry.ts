import { UserRole } from '@/lib/types'
import { HomePage } from '@/components/pages/HomePage'
import { CreatePostPage } from '@/components/pages/CreatePostPage'
import { AccountPage } from '@/components/pages/AccountPage'
import { NotificationPage } from '@/components/pages/NotificationPage'
import { AssignedPage } from '@/components/pages/AssignedPage'
import { Home, Plus, User, Bell, ClipboardList } from 'lucide-react'
import { config } from '@/lib/config'
import type { LucideIcon } from 'lucide-react'

// Common props interface for view components
export interface ViewComponentProps {
  onNavigate?: (view: string) => void
  editPostId?: string | null
}

export interface ViewDefinition {
  id: string
  label: string
  icon: LucideIcon
  component: React.ComponentType<ViewComponentProps>
  path: string
  roles: UserRole[]
  order: number
  showInNav: boolean
}

/**
 * All available views in the application
 */
const VIEWS: ViewDefinition[] = [
  {
    id: 'home',
    label: 'Home',
    icon: Home,
    component: HomePage,
    path: '/',
    roles: ['student', 'hod', 'department'],
    order: 1,
    showInNav: true
  },
  {
    id: 'create',
    label: 'Post',
    icon: Plus,
    component: CreatePostPage,
    path: '/create',
    roles: ['student', 'hod', 'department'],
    order: 2,
    showInNav: true
  },
  // Add notifications page conditionally
  ...(config.features.enableNotifications && NotificationPage ? [{
    id: 'notifications',
    label: 'Notifications',
    icon: Bell,
    component: NotificationPage,
    path: '/notifications',
    roles: ['student', 'hod', 'department'],
    order: 3,
    showInNav: true
  } as ViewDefinition] : []),
  {
    id: 'assigned',
    label: 'Assigned',
    icon: ClipboardList,
    component: AssignedPage,
    path: '/assigned',
    roles: ['department', 'hod'], // Only for department staff and HOD
    order: 3.5, // Between notifications (3) and account (4)
    showInNav: true
  },
  {
    id: 'account',
    label: 'Account',
    icon: User,
    component: AccountPage,
    path: '/account',
    roles: ['student', 'hod', 'department'],
    order: 4,
    showInNav: true
  }
]

/**
 * Get view by ID
 */
export function getView(id: string): ViewDefinition | undefined {
  return VIEWS.find(view => view.id === id)
}

/**
 * Get all views
 */
export function getAllViews(): ViewDefinition[] {
  return VIEWS
}

/**
 * Get views for a specific role
 */
export function getViewsForRole(role: UserRole): ViewDefinition[] {
  return VIEWS.filter(view => view.roles.includes(role))
}

/**
 * Get navigation items (views that should be shown in nav)
 */
export function getNavigationItems(role: UserRole): ViewDefinition[] {
  return VIEWS
    .filter(view => view.roles.includes(role) && view.showInNav)
    .sort((a, b) => a.order - b.order)
}

/**
 * Get view by path
 */
export function getViewByPath(path: string): ViewDefinition | undefined {
  return VIEWS.find(view => view.path === path)
}
