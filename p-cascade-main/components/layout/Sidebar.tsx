'use client'

import { getNavigationItems } from '@/lib/registry/navigation.registry'
import { AuthUser } from '@/lib/types'
import { cn } from '@/lib/utils'
import { useNotificationStore } from '@/lib/notifications/store'
import { config } from '@/lib/config'

interface SidebarProps {
  currentView: string
  onNavigate: (viewId: string) => void
  user: AuthUser | null
}

export function Sidebar({ currentView, onNavigate, user }: SidebarProps) {
  if (!user) return null
  
  const navItems = getNavigationItems(user.role)
  const { hasUnread } = useNotificationStore()

  return (
    <aside className="w-64 h-screen flex-none sticky top-0 bg-white border-r border-gray-200 flex flex-col overflow-y-auto">
      <div className="p-6 border-b border-gray-200">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">CampusHub</h1>
          <p className="text-sm text-gray-600 mt-1">Issue Tracker</p>
        </div>
      </div>
      
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = currentView === item.id
            const showBadge = config.features.enableNotifications && 
                              item.id === 'notifications' && 
                              hasUnread
            
            return (
              <li key={item.id}>
                <button
                  onClick={() => onNavigate(item.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors relative',
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-medium'
                      : 'text-gray-700 hover:bg-gray-50'
                  )}
                >
                  <div className="relative flex-shrink-0">
                    <Icon className="w-5 h-5" />
                    {showBadge && (
                      <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red-500 border border-white" />
                    )}
                  </div>
                  <span>{item.label}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
      
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg">
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-medium">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
            <p className="text-xs text-gray-500 capitalize">{user.role}</p>
          </div>
        </div>
      </div>
    </aside>
  )
}



