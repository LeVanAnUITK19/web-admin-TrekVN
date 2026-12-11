import { useQuery } from '@tanstack/react-query'
import apiClient from '@/services/api/client'
import { ENDPOINTS } from '@/services/api/endpoints'

export interface CommunityUserSummary {
  postCount: number
  commentCount: number
  reactionsMade: number
  reactionsReceived: number
  commentsReceived: number
  recentPosts: { id: string; content: string; createdAt: string; reactionCount: number; commentCount: number }[]
  recentComments: { id: string; postId: string; content: string; createdAt: string }[]
}

export interface UserLoginEvent {
  id: string
  method: 'PASSWORD' | 'GOOGLE'
  loggedAt: string
  ipAddress?: string | null
  userAgent?: string | null
}

export function useCommunityUserSummary(userId: string) {
  return useQuery({
    queryKey: ['community', 'user-summary', userId],
    enabled: !!userId,
    queryFn: async (): Promise<CommunityUserSummary> => {
      const response = await apiClient.get<{ data: CommunityUserSummary }>(ENDPOINTS.ADMIN_COMMUNITY_USER_SUMMARY(userId))
      return response.data.data
    },
    refetchInterval: 30_000,
  })
}

export function useUserLoginHistory(userId: string) {
  return useQuery({
    queryKey: ['user-login-history', userId],
    enabled: !!userId,
    queryFn: async (): Promise<UserLoginEvent[]> => {
      const response = await apiClient.get<{ data: { data: UserLoginEvent[] } }>(ENDPOINTS.ADMIN_USER_LOGIN_HISTORY(userId),
        { params: { page: 1, limit: 10 } })
      return response.data.data.data
    },
    refetchInterval: 30_000,
  })
}
