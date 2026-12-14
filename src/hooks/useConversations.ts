import { useCallback, useEffect, useRef, useState } from 'react'
import { getConversations } from '@/services/conversations'
import type { Conversation } from '@/types/conversation'
import type { User } from '@/types/user'

type UseConversationsResult = {
  data: Conversation[]
  isLoading: boolean
  error: Error | null
  refetch: () => void
}

export function useConversations(userId: User['id']): UseConversationsResult {
  const [data, setData] = useState<Conversation[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const loadedUserId = useRef<User['id'] | null>(null)

  useEffect(() => {
    let ignore = false
    if (loadedUserId.current !== userId) setIsLoading(true)
    setError(null)

    ;(async () => {
      try {
        const conversations = await getConversations(userId)
        if (ignore) return
        loadedUserId.current = userId
        setData(conversations)
      } catch (err) {
        if (!ignore) setError(err as Error)
      } finally {
        if (!ignore) setIsLoading(false)
      }
    })()

    return () => {
      ignore = true
    }
  }, [userId, reloadKey])

  const refetch = useCallback(() => setReloadKey((key) => key + 1), [])

  return { data, isLoading, error, refetch }
}
