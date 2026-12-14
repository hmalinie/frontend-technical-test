import type { Conversation } from '@/types/conversation'
import type { Message } from '@/types/message'
import { request } from '@/utils/api'

export function getMessages(conversationId: Conversation['id']): Promise<Message[]> {
  return request(`/messages/${conversationId}`)
}

export function createMessage(
  conversationId: Conversation['id'],
  message: Pick<Message, 'authorId' | 'body' | 'timestamp'>,
): Promise<Pick<Message, 'id'>> {
  return request(`/messages/${conversationId}`, {
    method: 'POST',
    body: JSON.stringify({ ...message, conversationId }),
  })
}

export function deleteMessage(messageId: Message['id']): Promise<void> {
  return request(`/message/${messageId}`, { method: 'DELETE' })
}
