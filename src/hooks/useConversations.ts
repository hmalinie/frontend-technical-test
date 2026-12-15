import { useCallback, useEffect, useRef, useState } from 'react'
import { getConversations } from '@/services/conversations'
import type { Conversation } from '@/types/conversation'
import type { User } from '@/types/user'

type UseConversationsResult = {
  data: Conversation[]
  isLoading: boolean
  error: Error | null
  refetch: () => Promise<void>
}

export function useConversations(userId: User['id']): UseConversationsResult {
  const [data, setData] = useState<Conversation[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const loadedUserId = useRef<User['id'] | null>(null)
  const latestRequestId = useRef(0)

  const load = useCallback(async () => {
    const requestId = (latestRequestId.current += 1)
    if (loadedUserId.current !== userId) setIsLoading(true)
    setError(null)

    try {
      const conversations = await getConversations(userId)
      if (requestId !== latestRequestId.current) return
      loadedUserId.current = userId
      setData(conversations)
    } catch (err) {
      if (requestId === latestRequestId.current) setError(err as Error)
    } finally {
      if (requestId === latestRequestId.current) setIsLoading(false)
    }
  }, [userId])

  useEffect(() => {
    load()
    return () => {
      latestRequestId.current += 1
    }
  }, [load])

  return { data, isLoading, error, refetch: load }
}
