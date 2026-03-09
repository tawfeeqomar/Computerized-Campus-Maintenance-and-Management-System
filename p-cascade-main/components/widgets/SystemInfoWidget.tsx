'use client'

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface SystemInfoWidgetProps {
  version?: string
  mode?: 'local' | 'api'
  status?: 'active' | 'maintenance'
}

export function SystemInfoWidget({
  version = '1.0.0',
  mode = 'api',
  status = 'active'
}: SystemInfoWidgetProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>System Information</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600">Version</span>
          <span className="font-medium">{version}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Storage Mode</span>
          <span className="font-medium">
            {mode === 'local' ? 'Local Development' : 'Production API'}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Status</span>
          <Badge variant={status === 'active' ? 'success' : 'warning'}>
            {status}
          </Badge>
        </div>
      </CardContent>
    </Card>
  )
}



