'use client'

import { cn } from '@/lib/utils'
import { ProfileWidget } from '@/components/widgets/ProfileWidget'
import { PostListWidget } from '@/components/widgets/PostListWidget'
import { PostFormWidget } from '@/components/widgets/PostFormWidget'
import { SystemInfoWidget } from '@/components/widgets/SystemInfoWidget'

interface Widget {
  id: string
  component: 'ProfileWidget' | 'PostListWidget' | 'PostFormWidget' | 'SystemInfoWidget'
  props: Record<string, any>
}

interface WidgetRendererProps {
  widgets: Widget[]
  className?: string
}

const WIDGET_MAP = {
  ProfileWidget,
  PostListWidget,
  PostFormWidget,
  SystemInfoWidget
}

export function WidgetRenderer({ widgets, className }: WidgetRendererProps) {
  return (
    <div className={cn('space-y-6', className)}>
      {widgets.map(widget => {
        const Component = WIDGET_MAP[widget.component]
        
        if (!Component) {
          console.warn(`Widget component "${widget.component}" not found`)
          return null
        }
        
        return <Component key={widget.id} {...(widget.props as any)} />
      })}
    </div>
  )
}



