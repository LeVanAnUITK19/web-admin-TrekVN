import { cleanup, renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { PropsWithChildren } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import apiClient from '@/services/api/client'
import { useDashboard } from '@/features/dashboard/useDashboard'

vi.mock('@/constants', async (original) => ({ ...await original<typeof import('@/constants')>(), IS_MOCK_MODE: false }))
vi.mock('@/services/api/client', () => ({ default: { get: vi.fn() } }))

function wrapper({ children }: PropsWithChildren) {
  return <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider>
}
afterEach(() => { cleanup(); vi.clearAllMocks() })

it('uses the community post total and clears its unavailable warning', async () => {
  vi.mocked(apiClient.get).mockImplementation(async (path) => ({ data: { data: path === '/admin/community/posts'
    ? { items: [], total: 42, page: 1, limit: 1 }
    : { stats: { totalUsers: 2, totalPosts: null }, unavailableServices: ['community'] } } }))
  const { result } = renderHook(() => useDashboard(), { wrapper })
  await waitFor(() => expect(result.current.data?.stats.totalPosts).toBe(42))
  expect(result.current.data?.unavailableServices).toEqual([])
  expect(apiClient.get).toHaveBeenCalledWith('/admin/community/posts', { params: { page: 1, limit: 1 } })
})
