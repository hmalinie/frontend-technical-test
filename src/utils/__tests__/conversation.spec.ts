import { findConversationWith, getInterlocutorNickname } from '@/utils/conversation'
import type { Conversation } from '@/types/conversation'

const conversation: Conversation = {
  id: 3,
  recipientId: 1,
  recipientNickname: 'Thibaut',
  senderId: 4,
  senderNickname: 'Elodie',
  lastMessageTimestamp: 1625648667,
}

describe('getInterlocutorNickname', () => {
  it('should return the recipient nickname when the user is the sender', () => {
    expect(getInterlocutorNickname(conversation, 4)).toBe('Thibaut')
  })

  it('should return the sender nickname when the user is the recipient', () => {
    expect(getInterlocutorNickname(conversation, 1)).toBe('Elodie')
  })
})

describe('findConversationWith', () => {
  it('should find the conversation when the interlocutor is the sender', () => {
    expect(findConversationWith([conversation], 4)).toBe(conversation)
  })

  it('should find the conversation when the interlocutor is the recipient', () => {
    expect(findConversationWith([conversation], 1)).toBe(conversation)
  })

  it('should return undefined when there is no conversation with the interlocutor', () => {
    expect(findConversationWith([conversation], 5)).toBeUndefined()
  })
})
