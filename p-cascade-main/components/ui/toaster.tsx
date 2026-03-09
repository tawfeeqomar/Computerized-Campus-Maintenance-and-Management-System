'use client'

import * as React from 'react'
import { Toast } from './toast'
import type { ToastOptions } from '@/lib/types'

interface Toast {
  id: string
  options: ToastOptions
}

let toasts: Toast[] = []
let listeners: Array<() => void> = []

export function addToast(options: ToastOptions) {
  const id = Math.random().toString(36).substring(2, 9)
  toasts = [...toasts, { id, options }]
  listeners.forEach(listener => listener())
  return id
}

export function removeToast(id: string) {
  toasts = toasts.filter(t => t.id !== id)
  listeners.forEach(listener => listener())
}

export function Toaster() {
  const [, setForceUpdate] = React.useState(0)
  
  React.useEffect(() => {
    const listener = () => setForceUpdate(prev => prev + 1)
    listeners.push(listener)
    return () => {
      listeners = listeners.filter(l => l !== listener)
    }
  }, [])
  
  return (
    <div className="pointer-events-none fixed bottom-0 right-0 z-50 flex max-w-full flex-col gap-2 p-4">
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          {...toast.options}
          onDismiss={() => removeToast(toast.id)}
        />
      ))}
    </div>
  )
}

