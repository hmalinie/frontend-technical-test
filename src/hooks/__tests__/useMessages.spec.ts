import { act, renderHook, waitFor } from '@testing-library/react'
import { clearMessagesCache, removeCachedMessages, useMessages } from '@/hooks/useMessages'
import { getMessages } from '@/services/messages'
import type { Message } from '@/types/message'

jest.mock('@/services/messages', () => ({
  getMessages: jest.fn(),
}))

const firstMessages: Message[] = [
  { id: 1, conversationId: 1, authorId: 1, timestamp: 1625637849, body: 'Premier message' },
]

const secondMessages: Message[] = [
  { id: 2, conversationId: 2, authorId: 2, timestamp: 1625637867, body: 'Autre conversation' },
]

describe('useMessages', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    clearMessagesCache()
  })

  it('should be loading then return the messages of the conversation', async () => {
    jest.mocked(getMessages).mockResolvedValue(firstMessages)
    const { result } = renderHook(() => useMessages(1))

    expect(result.current.isLoading).toBe(true)

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.data).toEqual(firstMessages)
    expect(result.current.error).toBeNull()
    expect(getMessages).toHaveBeenCalledWith(1)
  })

  it('should return the error when the request fails', async () => {
    const error = new Error('Network error')
    jest.mocked(getMessages).mockRejectedValue(error)
    const { result } = renderHook(() => useMessages(1))

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.error).toBe(error)
    expect(result.current.data).toEqual([])
  })

  it('should ignore the response of a previous conversation', async () => {
    let resolveFirst: (messages: Message[]) => void = () => {}
    jest
      .mocked(getMessages)
      .mockReturnValueOnce(new Promise((resolve) => (resolveFirst = resolve)))
      .mockResolvedValueOnce(secondMessages)

    const { result, rerender } = renderHook(({ id }) => useMessages(id), {
      initialProps: { id: 1 },
    })
    rerender({ id: 2 })

    await waitFor(() => expect(result.current.data).toEqual(secondMessages))

    resolveFirst(firstMessages)
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(result.current.data).toEqual(secondMessages)
  })

  it('should reload the messages on refetch without going back to loading', async () => {
    const newMessage: Message = {
      id: 3,
      conversationId: 1,
      authorId: 1,
      timestamp: 1625637900,
      body: 'Nouveau message',
    }
    jest
      .mocked(getMessages)
      .mockResolvedValueOnce(firstMessages)
      .mockResolvedValueOnce([...firstMessages, newMessage])
    const { result } = renderHook(() => useMessages(1))
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    act(() => result.current.refetch())

    expect(result.current.isLoading).toBe(false)
    await waitFor(() => expect(result.current.data).toEqual([...firstMessages, newMessage]))
    expect(getMessages).toHaveBeenCalledTimes(2)
  })

  it('should show the cached messages without loading then update them', async () => {
    const newMessage: Message = {
      id: 3,
      conversationId: 1,
      authorId: 2,
      timestamp: 1625637900,
      body: 'Nouveau message',
    }
    jest.mocked(getMessages).mockResolvedValueOnce(firstMessages)
    const first = renderHook(() => useMessages(1))
    await waitFor(() => expect(first.result.current.data).toEqual(firstMessages))
    first.unmount()

    let resolveSecond: (messages: Message[]) => void = () => {}
    jest
      .mocked(getMessages)
      .mockReturnValueOnce(new Promise((resolve) => (resolveSecond = resolve)))
    const { result } = renderHook(() => useMessages(1))

    expect(result.current.isLoading).toBe(false)
    expect(result.current.data).toEqual(firstMessages)

    act(() => resolveSecond([...firstMessages, newMessage]))

    await waitFor(() => expect(result.current.data).toEqual([...firstMessages, newMessage]))
  })

  it('should load the messages again once they are removed from the cache', async () => {
    jest.mocked(getMessages).mockResolvedValueOnce(firstMessages).mockResolvedValueOnce([])
    const first = renderHook(() => useMessages(1))
    await waitFor(() => expect(first.result.current.data).toEqual(firstMessages))
    first.unmount()

    removeCachedMessages(1)
    const { result } = renderHook(() => useMessages(1))

    expect(result.current.isLoading).toBe(true)
    expect(result.current.data).toEqual([])
    await waitFor(() => expect(result.current.isLoading).toBe(false))
  })

  it('should go back to loading on refetch after a failed first load', async () => {
    jest
      .mocked(getMessages)
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce(firstMessages)
    const { result } = renderHook(() => useMessages(1))
    await waitFor(() => expect(result.current.error).not.toBeNull())

    act(() => result.current.refetch())

    expect(result.current.isLoading).toBe(true)
    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.error).toBeNull()
    expect(result.current.data).toEqual(firstMessages)
  })
})
