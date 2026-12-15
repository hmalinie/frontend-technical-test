import { act, renderHook } from '@testing-library/react'
import { useCreateConversation } from '@/hooks/useCreateConversation'
import { createConversation } from '@/services/conversations'

jest.mock('@/services/conversations', () => ({
  createConversation: jest.fn(),
}))

describe('useCreateConversation', () => {
  beforeEach(() => {
    jest.mocked(createConversation).mockReset()
  })

  it('should create the conversation and return its id', async () => {
    jest.mocked(createConversation).mockResolvedValue({ id: 4 })
    const { result } = renderHook(() => useCreateConversation())

    let conversationId: number | null = null
    await act(async () => {
      conversationId = await result.current.createConversation(1, 5)
    })

    expect(createConversation).toHaveBeenCalledWith(1, 5)
    expect(conversationId).toBe(4)
    expect(result.current.error).toBeNull()
  })

  it('should be pending while the conversation is being created', async () => {
    let resolve: (conversation: { id: number }) => void = () => {}
    jest.mocked(createConversation).mockReturnValue(new Promise((r) => (resolve = r)))
    const { result } = renderHook(() => useCreateConversation())

    act(() => {
      result.current.createConversation(1, 5)
    })
    expect(result.current.isPending).toBe(true)

    await act(async () => resolve({ id: 4 }))
    expect(result.current.isPending).toBe(false)
  })

  it('should return null with the error when the request fails', async () => {
    const error = new Error('Network error')
    jest.mocked(createConversation).mockRejectedValue(error)
    const { result } = renderHook(() => useCreateConversation())

    let conversationId: number | null = 4
    await act(async () => {
      conversationId = await result.current.createConversation(1, 5)
    })

    expect(conversationId).toBeNull()
    expect(result.current.error).toBe(error)
  })

  it('should ignore a creation while another one is pending', async () => {
    jest.mocked(createConversation).mockReturnValue(new Promise(() => {}))
    const { result } = renderHook(() => useCreateConversation())

    act(() => {
      result.current.createConversation(1, 5)
    })

    let conversationId: number | null = 4
    await act(async () => {
      conversationId = await result.current.createConversation(1, 2)
    })

    expect(conversationId).toBeNull()
    expect(createConversation).toHaveBeenCalledTimes(1)
  })
})
