import { act, renderHook, waitFor } from '@testing-library/react'
import { clearUsersCache, useUsers } from '@/hooks/useUsers'
import { getUsers } from '@/services/users'
import type { User } from '@/types/user'

jest.mock('@/services/users', () => ({
  getUsers: jest.fn(),
}))

const users: User[] = [
  { id: 1, nickname: 'Thibaut', token: 'xxxx' },
  { id: 2, nickname: 'Jeremie', token: 'xxxx' },
]

describe('useUsers', () => {
  beforeEach(() => {
    jest.mocked(getUsers).mockReset()
    clearUsersCache()
  })

  it('should return the cached users without loading nor requesting them again', async () => {
    jest.mocked(getUsers).mockResolvedValue(users)
    const first = renderHook(() => useUsers())
    await waitFor(() => expect(first.result.current.data).toEqual(users))

    const { result } = renderHook(() => useUsers())

    expect(result.current.isLoading).toBe(false)
    expect(result.current.data).toEqual(users)
    expect(getUsers).toHaveBeenCalledTimes(1)
  })

  it('should be loading then return the users', async () => {
    jest.mocked(getUsers).mockResolvedValue(users)
    const { result } = renderHook(() => useUsers())

    expect(result.current.isLoading).toBe(true)

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.data).toEqual(users)
    expect(result.current.error).toBeNull()
  })

  it('should return the error when the request fails', async () => {
    const error = new Error('Network error')
    jest.mocked(getUsers).mockRejectedValue(error)
    const { result } = renderHook(() => useUsers())

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.error).toBe(error)
    expect(result.current.data).toEqual([])
  })

  it('should reload the users and clear the error on refetch', async () => {
    jest
      .mocked(getUsers)
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce(users)
    const { result } = renderHook(() => useUsers())
    await waitFor(() => expect(result.current.error).not.toBeNull())

    act(() => result.current.refetch())

    expect(result.current.isLoading).toBe(true)
    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.error).toBeNull()
    expect(result.current.data).toEqual(users)
  })
})
