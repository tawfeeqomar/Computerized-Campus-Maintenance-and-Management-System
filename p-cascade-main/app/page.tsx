'use client'

import { useEffect, useState } from 'react'
import { useAuthStore } from '@/features/auth'
import { usePostsStore } from '@/features/posts'
import { getView } from '@/lib/registry/navigation.registry'
import { Sidebar } from '@/components/layout/Sidebar'
import { HomePage } from '@/components/pages/HomePage'
import { LoginPage } from '@/components/auth/LoginPage'

export default function Page() {
  const user = useAuthStore(state => state.user)
  const isAuthenticated = useAuthStore(state => state.isAuthenticated)
  const isLoading = useAuthStore(state => state.isLoading)
  const loadUser = useAuthStore(state => state.loadUser)
  const fetchPosts = usePostsStore(state => state.fetchPosts)
  
  const [currentView, setCurrentView] = useState('home')
  const [editPostId, setEditPostId] = useState<string | null>(null)
  
  // Initialize on mount
  useEffect(() => {
    loadUser()
  }, [loadUser])
  
  // Load posts when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchPosts()
    }
  }, [isAuthenticated, fetchPosts])
  
  // Show loading
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }
  
  // Show login page
  if (!isAuthenticated) {
    return <LoginPage />
  }
  
  // Handle navigation with optional edit post ID
  const handleNavigate = (view: string) => {
    // Check if this is an edit navigation
    if (view.startsWith('edit-')) {
      const postId = view.replace('edit-', '')
      setEditPostId(postId)
      setCurrentView('create')
    } else {
      setEditPostId(null)
      setCurrentView(view)
    }
  }
  
  // Get current view component from registry (but ignore 'edit-*' views, use 'create' instead)
  const viewDef = getView(currentView === 'edit' ? 'create' : currentView)
  const ViewComponent = viewDef?.component
  
  if (!ViewComponent) {
    return <HomePage onNavigate={handleNavigate} />
  }
  
  // Render component with props (all components now accept these props)
  const renderView = () => {
    return <ViewComponent onNavigate={handleNavigate} editPostId={editPostId} />
  }
  
  return (
    <div className="flex h-screen">
      <Sidebar 
        currentView={currentView} 
        onNavigate={handleNavigate}
        user={user}
      />
      <main className="flex-1 p-8 overflow-auto bg-gray-50">
        {renderView()}
      </main>
    </div>
  )
}



