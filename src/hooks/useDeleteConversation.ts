import { useState } from 'react'
import { removeCachedMessages } from '@/hooks/useMessages'
import { deleteConversation as deleteConversationRequest } from '@/services/conversations'
import type { Conversation } from '@/types/conversation'

type UseDeleteConversationOptions = {
  onSuccess?: () => void
}

type UseDeleteConversationResult = {
  deleteConversation: (conversationId: Conversation['id']) => Promise<boolean>
  isPending: boolean
  error: Error | null
}

export function useDeleteConversation({
  onSuccess,
}: UseDeleteConversationOptions = {}): UseDeleteConversationResult {
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  async function deleteConversation(conversationId: Conversation['id']) {
    if (isPending) return false

    setIsPending(true)
    setError(null)

    try {
      await deleteConversationRequest(conversationId)
      removeCachedMessages(conversationId)
      onSuccess?.()
      return true
    } catch (err) {
      setError(err as Error)
      return false
    } finally {
      setIsPending(false)
    }
  }

  return { deleteConversation, isPending, error }
}
