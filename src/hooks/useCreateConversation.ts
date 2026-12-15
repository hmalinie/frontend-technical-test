import { useState } from 'react'
import { createConversation as createConversationRequest } from '@/services/conversations'
import type { Conversation } from '@/types/conversation'
import type { User } from '@/types/user'

type UseCreateConversationResult = {
  createConversation: (
    userId: User['id'],
    recipientId: User['id'],
  ) => Promise<Conversation['id'] | null>
  isPending: boolean
  error: Error | null
}

export function useCreateConversation(): UseCreateConversationResult {
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  async function createConversation(userId: User['id'], recipientId: User['id']) {
    if (isPending) return null

    setIsPending(true)
    setError(null)

    try {
      const { id } = await createConversationRequest(userId, recipientId)
      return id
    } catch (err) {
      setError(err as Error)
      return null
    } finally {
      setIsPending(false)
    }
  }

  return { createConversation, isPending, error }
}
