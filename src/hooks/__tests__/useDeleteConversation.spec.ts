import { act, renderHook } from '@testing-library/react'
import { useDeleteConversation } from '@/hooks/useDeleteConversation'
import { removeCachedMessages } from '@/hooks/useMessages'
import { deleteConversation } from '@/services/conversations'

jest.mock('@/services/conversations', () => ({
  deleteConversation: jest.fn(),
}))

jest.mock('@/hooks/useMessages', () => ({
  removeCachedMessages: jest.fn(),
}))

describe('useDeleteConversation', () => {
  beforeEach(() => {
    jest.mocked(deleteConversation).mockReset()
    jest.mocked(removeCachedMessages).mockReset()
  })

  it('should remove the cached messages once the conversation is deleted', async () => {
    jest.mocked(deleteConversation).mockResolvedValue(undefined)
    const { result } = renderHook(() => useDeleteConversation())

    await act(() => result.current.deleteConversation(1))

    expect(removeCachedMessages).toHaveBeenCalledWith(1)
  })

  it('should keep the cached messages when the request fails', async () => {
    jest.mocked(deleteConversation).mockRejectedValue(new Error('Network error'))
    const { result } = renderHook(() => useDeleteConversation())

    await act(() => result.current.deleteConversation(1))

    expect(removeCachedMessages).not.toHaveBeenCalled()
  })

  it('should delete the conversation', async () => {
    jest.mocked(deleteConversation).mockResolvedValue(undefined)
    const { result } = renderHook(() => useDeleteConversation())

    await act(() => result.current.deleteConversation(1))

    expect(deleteConversation).toHaveBeenCalledWith(1)
  })

  it('should be pending while the conversation is being deleted', async () => {
    let resolve: () => void = () => {}
    jest.mocked(deleteConversation).mockReturnValue(new Promise((r) => (resolve = r)))
    const { result } = renderHook(() => useDeleteConversation())

    act(() => {
      result.current.deleteConversation(1)
    })
    expect(result.current.isPending).toBe(true)

    await act(async () => resolve())
    expect(result.current.isPending).toBe(false)
  })

  it('should call onSuccess and return true once the conversation is deleted', async () => {
    jest.mocked(deleteConversation).mockResolvedValue(undefined)
    const onSuccess = jest.fn()
    const { result } = renderHook(() => useDeleteConversation({ onSuccess }))

    let isDeleted = false
    await act(async () => {
      isDeleted = await result.current.deleteConversation(1)
    })

    expect(isDeleted).toBe(true)
    expect(onSuccess).toHaveBeenCalledTimes(1)
    expect(result.current.error).toBeNull()
  })

  it('should return false with the error and not call onSuccess when the request fails', async () => {
    const error = new Error('Network error')
    jest.mocked(deleteConversation).mockRejectedValue(error)
    const onSuccess = jest.fn()
    const { result } = renderHook(() => useDeleteConversation({ onSuccess }))

    let isDeleted = true
    await act(async () => {
      isDeleted = await result.current.deleteConversation(1)
    })

    expect(isDeleted).toBe(false)
    expect(onSuccess).not.toHaveBeenCalled()
    expect(result.current.error).toBe(error)
  })

  it('should ignore a deletion while another one is pending', async () => {
    jest.mocked(deleteConversation).mockReturnValue(new Promise(() => {}))
    const { result } = renderHook(() => useDeleteConversation())

    act(() => {
      result.current.deleteConversation(1)
    })

    let isDeleted = true
    await act(async () => {
      isDeleted = await result.current.deleteConversation(2)
    })

    expect(isDeleted).toBe(false)
    expect(deleteConversation).toHaveBeenCalledTimes(1)
  })
})
