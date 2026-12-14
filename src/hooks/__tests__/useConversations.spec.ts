import { act, renderHook, waitFor } from '@testing-library/react'
import { useConversations } from '@/hooks/useConversations'
import { getConversations } from '@/services/conversations'
import type { Conversation } from '@/types/conversation'

jest.mock('@/services/conversations', () => ({
  getConversations: jest.fn(),
}))

const conversations: Conversation[] = [
  {
    id: 1,
    recipientId: 2,
    recipientNickname: 'Jeremie',
    senderId: 1,
    senderNickname: 'Thibaut',
    lastMessageTimestamp: 1625637849,
  },
]

describe('useConversations', () => {
  it('should be loading then return the conversations of the user', async () => {
    jest.mocked(getConversations).mockResolvedValue(conversations)
    const { result } = renderHook(() => useConversations(1))

    expect(result.current.isLoading).toBe(true)

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.data).toEqual(conversations)
    expect(result.current.error).toBeNull()
    expect(getConversations).toHaveBeenCalledWith(1)
  })

  it('should return the error when the request fails', async () => {
    const error = new Error('Network error')
    jest.mocked(getConversations).mockRejectedValue(error)
    const { result } = renderHook(() => useConversations(1))

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.error).toBe(error)
    expect(result.current.data).toEqual([])
  })

  it('should reload the conversations on refetch without going back to loading', async () => {
    const updatedConversations = [{ ...conversations[0], lastMessageTimestamp: 1625637900 }]
    jest
      .mocked(getConversations)
      .mockResolvedValueOnce(conversations)
      .mockResolvedValueOnce(updatedConversations)
    const { result } = renderHook(() => useConversations(1))
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    act(() => result.current.refetch())

    expect(result.current.isLoading).toBe(false)
    await waitFor(() => expect(result.current.data).toEqual(updatedConversations))
  })

  it('should reload the conversations and clear the error on refetch', async () => {
    jest.mocked(getConversations).mockRejectedValueOnce(new Error('Network error'))
    jest.mocked(getConversations).mockResolvedValueOnce(conversations)
    const { result } = renderHook(() => useConversations(1))
    await waitFor(() => expect(result.current.error).not.toBeNull())

    act(() => result.current.refetch())

    expect(result.current.isLoading).toBe(true)
    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.error).toBeNull()
    expect(result.current.data).toEqual(conversations)
  })
})
