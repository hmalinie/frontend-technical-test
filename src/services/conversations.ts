import type { Conversation } from '@/types/conversation'
import type { User } from '@/types/user'
import { request } from '@/utils/api'

export function getConversations(userId: User['id']): Promise<Conversation[]> {
  return request(`/conversations/${userId}`)
}

export function createConversation(
  userId: User['id'],
  recipientId: User['id'],
): Promise<Pick<Conversation, 'id'>> {
  return request(`/conversations/${userId}`, {
    method: 'POST',
    body: JSON.stringify({ recipientId }),
  })
}

export function deleteConversation(conversationId: Conversation['id']): Promise<void> {
  return request(`/conversation/${conversationId}`, { method: 'DELETE' })
}
