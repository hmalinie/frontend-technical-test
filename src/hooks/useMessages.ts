import { useCallback, useEffect, useRef, useState } from 'react'
import { getMessages } from '@/services/messages'
import type { Conversation } from '@/types/conversation'
import type { Message } from '@/types/message'

type UseMessagesResult = {
  data: Message[]
  isLoading: boolean
  error: Error | null
  refetch: () => void
}

const cache = new Map<Conversation['id'], Message[]>()

export function clearMessagesCache() {
  cache.clear()
}

export function removeCachedMessages(conversationId: Conversation['id']) {
  cache.delete(conversationId)
}

export function useMessages(conversationId: Conversation['id']): UseMessagesResult {
  const [data, setData] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const loadedConversationId = useRef<Conversation['id'] | null>(null)

  useEffect(() => {
    let ignore = false
    setError(null)

    const cached = cache.get(conversationId)
    if (cached) {
      loadedConversationId.current = conversationId
      setData(cached)
      setIsLoading(false)
    } else if (loadedConversationId.current !== conversationId) {
      setIsLoading(true)
    }

    ;(async () => {
      try {
        const messages = await getMessages(conversationId)
        cache.set(conversationId, messages)
        if (ignore) return
        loadedConversationId.current = conversationId
        setData(messages)
      } catch (err) {
        if (!ignore) setError(err as Error)
      } finally {
        if (!ignore) setIsLoading(false)
      }
    })()

    return () => {
      ignore = true
    }
  }, [conversationId, reloadKey])

  const refetch = useCallback(() => setReloadKey((key) => key + 1), [])

  return { data, isLoading, error, refetch }
}
