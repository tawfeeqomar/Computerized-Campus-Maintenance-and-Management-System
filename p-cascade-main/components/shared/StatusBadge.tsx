import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { PostStatus } from '@/lib/types'

interface StatusBadgeProps {
  status: PostStatus
  className?: string
}

const STATUS_CONFIG: Record<PostStatus, { label: string; variant: 'warning' | 'info' | 'success' }> = {
  posted: { label: 'Posted', variant: 'warning' },
  working: { label: 'Working', variant: 'info' },
  resolved: { label: 'Resolved', variant: 'success' }
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status]
  
  return (
    <Badge variant={config.variant} className={cn(className)}>
      {config.label}
    </Badge>
  )
}
