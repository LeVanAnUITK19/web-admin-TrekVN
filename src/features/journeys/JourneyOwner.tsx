import { useUser } from '@/features/users/useUsers'

export function JourneyOwner({ userId, userName, userEmail, detailed = false }: {
  userId: string; userName?: string | null; userEmail?: string | null; detailed?: boolean
}) {
  const { data: user } = useUser(userName ? '' : userId)
  return <div className="text-xs text-muted-foreground">
    <span className="font-medium text-foreground">{userName || user?.name || 'Chưa rõ người dùng'}</span>
    {detailed && (userEmail || user?.email) && <span className="block">{userEmail || user?.email}</span>}
    <span className="block break-all">ID: {userId}</span>
  </div>
}
