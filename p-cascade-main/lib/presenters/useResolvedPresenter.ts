import { useMemo } from 'react'
import { useAuthStore } from '@/features/auth'
import { usePostsStore } from '@/features/posts'
import { filterPostsByStatus, sortPostsByDate } from '@/lib/services'
import { canPerform } from '@/lib/rules'
import { formatRelativeTime } from '@/lib/utils'

export function useResolvedPresenter() {
  // Get data
  const user = useAuthStore(state => state.user)
  const posts = usePostsStore(state => state.posts)
  
  // Filter resolved posts
  const resolvedPosts = useMemo(() => 
    filterPostsByStatus(posts, 'resolved'),
    [posts]
  )
  
  const sortedPosts = useMemo(() => 
    sortPostsByDate(resolvedPosts, 'desc'),
    [resolvedPosts]
  )
  
  const displayPosts = useMemo(() => 
    sortedPosts.map(post => ({
      ...post,
      formattedDate: formatRelativeTime(post.createdAt),
      canEdit: canPerform(user, 'post:edit', post),
      canDelete: canPerform(user, 'post:delete', post)
    })),
    [sortedPosts, user]
  )
  
  return {
    posts: displayPosts
  }
}



