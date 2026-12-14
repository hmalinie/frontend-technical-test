import { act, renderHook, waitFor } from '@testing-library/react'
import { useSendMessage } from '@/hooks/useSendMessage'
import { createMessage } from '@/services/messages'

jest.mock('@/services/messages', () => ({
  createMessage: jest.fn(),
}))

describe('useSendMessage', () => {
  beforeEach(() => {
    jest.mocked(createMessage).mockReset()
  })

  it('should send the trimmed message with the author and the current timestamp in seconds', async () => {
    jest.spyOn(Date, 'now').mockReturnValue(1625637849000)
    jest.mocked(createMessage).mockResolvedValue({ id: 10 })
    const { result } = renderHook(() => useSendMessage(1, 2))

    await act(() => result.current.sendMessage('  Bonjour  '))

    expect(createMessage).toHaveBeenCalledWith(1, {
      authorId: 2,
      body: 'Bonjour',
      timestamp: 1625637849,
    })
    jest.restoreAllMocks()
  })

  it('should be pending while the message is being sent', async () => {
    let resolve: (value: { id: number }) => void = () => {}
    jest.mocked(createMessage).mockReturnValue(new Promise((r) => (resolve = r)))
    const { result } = renderHook(() => useSendMessage(1, 2))

    act(() => {
      result.current.sendMessage('Bonjour')
    })
    expect(result.current.isPending).toBe(true)

    await act(async () => resolve({ id: 10 }))
    expect(result.current.isPending).toBe(false)
  })

  it('should call onSuccess and return true once the message is sent', async () => {
    jest.mocked(createMessage).mockResolvedValue({ id: 10 })
    const onSuccess = jest.fn()
    const { result } = renderHook(() => useSendMessage(1, 2, { onSuccess }))

    let isSent = false
    await act(async () => {
      isSent = await result.current.sendMessage('Bonjour')
    })

    expect(isSent).toBe(true)
    expect(onSuccess).toHaveBeenCalledTimes(1)
    expect(result.current.error).toBeNull()
  })

  it('should return false with the error and not call onSuccess when the request fails', async () => {
    const error = new Error('Network error')
    jest.mocked(createMessage).mockRejectedValue(error)
    const onSuccess = jest.fn()
    const { result } = renderHook(() => useSendMessage(1, 2, { onSuccess }))

    let isSent = true
    await act(async () => {
      isSent = await result.current.sendMessage('Bonjour')
    })

    expect(isSent).toBe(false)
    await waitFor(() => expect(result.current.error).toBe(error))
    expect(onSuccess).not.toHaveBeenCalled()
    expect(result.current.isPending).toBe(false)
  })

  it('should not send an empty message', async () => {
    const { result } = renderHook(() => useSendMessage(1, 2))

    await act(() => result.current.sendMessage('   '))

    expect(createMessage).not.toHaveBeenCalled()
  })
})
