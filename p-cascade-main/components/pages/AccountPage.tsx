'use client'

import { useAccountPresenter } from '@/lib/presenters'
import { ProfileWidget } from '@/components/widgets/ProfileWidget'
import { PostListWidget } from '@/components/widgets/PostListWidget'
import { EditProfileDialog } from '@/components/auth/EditProfileDialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { LogOut, Settings, Pencil } from 'lucide-react'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu'
import { usePostActions } from '@/lib/presenters/usePostActions'
import { useAuthStore } from '@/features/auth'

interface AccountPageProps {
  onNavigate?: (view: string) => void
  editPostId?: string | null
}

export function AccountPage({ onNavigate: _onNavigate }: AccountPageProps = {}) {
  const vm = useAccountPresenter()
  const { handleEdit, handleDelete } = usePostActions()
  const user = useAuthStore(state => state.user)

  if (vm.isLoading || !vm.user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Account</h1>
          <p className="text-sm text-gray-600 mt-1">
            Manage your profile and account settings
          </p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="outline" size="icon">
              <Settings className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="right-0">
            {vm.canEditProfile && (
              <DropdownMenuItem 
                onClick={vm.handleOpenEditDialog}
                className="cursor-pointer"
              >
                <Pencil className="w-4 h-4 mr-2" />
                Edit Profile
              </DropdownMenuItem>
            )}
            <DropdownMenuItem 
              onClick={vm.handleLogout}
              className="text-red-600 hover:text-red-700 hover:bg-red-50 cursor-pointer"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Log Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Profile Widget */}
      <ProfileWidget 
        user={vm.user}
        canEdit={vm.canEditProfile}
      />

      {/* Statistics Card */}
      <Card>
        <CardHeader>
          <CardTitle>My Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <StatBox label="Total Issues" value={vm.stats.totalPosts} />
            <StatBox label="Resolved" value={vm.stats.resolvedPosts} />
            <StatBox label="Pending" value={vm.stats.pendingPosts} />
          </div>
        </CardContent>
      </Card>

      {/* My Posts Section */}
      {vm.posts && vm.posts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>My Posts ({vm.posts.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <PostListWidget 
              posts={vm.posts}
              emptyMessage="You haven't created any posts yet."
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </CardContent>
        </Card>
      )}

      {/* Edit Profile Dialog */}
      {vm.canEditProfile && (
        <EditProfileDialog
          open={vm.isEditDialogOpen}
          onOpenChange={vm.handleEditDialogOpenChange}
          user={user}
          onUpdate={vm.handleUpdateProfile}
        />
      )}
    </div>
  )
}

function StatBox({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      <div className="text-sm text-gray-600">{label}</div>
    </div>
  )
}



