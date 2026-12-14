import type { Conversation } from '@/types/conversation'
import type { User } from '@/types/user'

export function getInterlocutorNickname(conversation: Conversation, userId: User['id']): string {
  return conversation.senderId === userId
    ? conversation.recipientNickname
    : conversation.senderNickname
}
