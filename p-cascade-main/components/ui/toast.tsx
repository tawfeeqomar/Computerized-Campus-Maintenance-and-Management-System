import * as React from 'react'
import { cn } from '@/lib/utils'
import type { ToastOptions } from '@/lib/types'

interface ToastProps extends ToastOptions {
  onDismiss?: () => void
}

export function Toast({ title, description, variant = 'default', onDismiss }: ToastProps) {
  const [isVisible, setIsVisible] = React.useState(true)
  
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false)
      setTimeout(() => onDismiss?.(), 300)
    }, 3000)
    
    return () => clearTimeout(timer)
  }, [onDismiss])
  
  return (
    <div
      className={cn(
        'pointer-events-auto w-full max-w-sm overflow-hidden rounded-lg shadow-lg',
        'transform transition-all duration-300',
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
      )}
    >
      <div
        className={cn(
          'p-4',
          variant === 'default' && 'bg-white border border-gray-200',
          variant === 'destructive' && 'bg-danger-50 border border-danger-200'
        )}
      >
        <div className="flex items-start">
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900">{title}</p>
            {description && <p className="mt-1 text-sm text-gray-600">{description}</p>}
          </div>
          <button
            type="button"
            onClick={() => setIsVisible(false)}
            className="inline-flex text-gray-400 hover:text-gray-600"
          >
            <span className="sr-only">Close</span>
            <svg className="h-5 w-5" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}



