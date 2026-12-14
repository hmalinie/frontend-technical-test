import { useState } from 'react'
import { createMessage } from '@/services/messages'
import type { Conversation } from '@/types/conversation'
import type { Message } from '@/types/message'
import type { User } from '@/types/user'

type UseSendMessageOptions = {
  onSuccess?: () => void
}

type UseSendMessageResult = {
  sendMessage: (body: Message['body']) => Promise<boolean>
  isPending: boolean
  error: Error | null
}

export function useSendMessage(
  conversationId: Conversation['id'],
  authorId: User['id'],
  { onSuccess }: UseSendMessageOptions = {},
): UseSendMessageResult {
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  async function sendMessage(body: Message['body']) {
    const trimmedBody = body.trim()
    if (!trimmedBody || isPending) return false

    setIsPending(true)
    setError(null)

    try {
      await createMessage(conversationId, {
        authorId,
        body: trimmedBody,
        timestamp: Math.floor(Date.now() / 1000),
      })
      onSuccess?.()
      return true
    } catch (err) {
      setError(err as Error)
      return false
    } finally {
      setIsPending(false)
    }
  }

  return { sendMessage, isPending, error }
}
