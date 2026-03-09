import * as React from 'react'
import { cn } from '@/lib/utils'

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'success' | 'warning' | 'danger' | 'info'
}

function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        variant === 'default' && 'bg-gray-100 text-gray-800',
        variant === 'secondary' && 'bg-gray-200 text-gray-900',
        variant === 'success' && 'bg-success-100 text-success-800',
        variant === 'warning' && 'bg-warning-100 text-warning-800',
        variant === 'danger' && 'bg-danger-100 text-danger-800',
        variant === 'info' && 'bg-info-100 text-info-800',
        className
      )}
      {...props}
    />
  )
}

export { Badge }



