import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { PropsWithChildren } from 'react'
import apiClient from '@/services/api/client'
import { useCommunityUserSummary, useUserLoginHistory } from '@/features/users/useUserActivity'

vi.mock('@/services/api/client', () => ({ default: { get: vi.fn() } }))

function wrapper({ children }: PropsWithChildren) {
  return <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider>
}
afterEach(() => { cleanup(); vi.clearAllMocks() })

it('loads only the selected user’s community totals and login history', async () => {
  vi.mocked(apiClient.get).mockImplementation(async (path) => ({ data: { data: path.includes('community')
    ? { postCount: 4, commentCount: 2, reactionsMade: 3, reactionsReceived: 8, commentsReceived: 5,
      recentPosts: [], recentComments: [] }
    : { data: [{ id: 'login-1', method: 'GOOGLE', loggedAt: '2026-12-11T01:00:00Z' }] } } }))
  const summary = renderHook(() => useCommunityUserSummary('user-1'), { wrapper })
  const history = renderHook(() => useUserLoginHistory('user-1'), { wrapper })
  await waitFor(() => expect(summary.result.current.data?.postCount).toBe(4))
  await waitFor(() => expect(history.result.current.data?.[0].method).toBe('GOOGLE'))
  expect(apiClient.get).toHaveBeenCalledWith('/admin/community/users/user-1/summary')
  expect(apiClient.get).toHaveBeenCalledWith('/admin/users/user-1/login-history', { params: { page: 1, limit: 10 } })
})
