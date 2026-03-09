'use client'

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'

interface ProfileWidgetProps {
  user: {
    name: string
    email: string
    role: string
    department?: string | undefined
    initials: string
    memberSince?: string | undefined
    avatar?: string | undefined
  }
  canEdit: boolean
  onEdit?: () => void
}

export function ProfileWidget({ user, canEdit, onEdit }: ProfileWidgetProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
      </CardHeader>
      <CardContent>
        {/* Avatar and Name */}
        <div className="flex items-center gap-4 mb-6">
          <Avatar className="w-20 h-20">
            <AvatarImage 
              src={user.avatar || undefined} 
              alt={user.name}
              key={user.avatar || 'no-avatar'} // Force re-render when avatar changes
            />
            <AvatarFallback>{user.initials}</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
          </div>
        </div>

        {/* User Details */}
        <div className="space-y-3">
          {user.department && <InfoRow label="Department" value={user.department} />}
          {user.memberSince && <InfoRow label="Member Since" value={user.memberSince} />}
        </div>
      </CardContent>
    </Card>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-sm text-gray-600">{label}:</span>
      <span className="text-sm font-medium text-gray-900">{value}</span>
    </div>
  )
}


