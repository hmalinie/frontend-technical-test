import { useCallback, useEffect, useState } from 'react'
import { getUsers } from '@/services/users'
import type { User } from '@/types/user'

type UseUsersResult = {
  data: User[]
  isLoading: boolean
  error: Error | null
  refetch: () => void
}

let cache: User[] | null = null

export function clearUsersCache() {
  cache = null
}

export function useUsers(): UseUsersResult {
  const [data, setData] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (cache) {
      setData(cache)
      setIsLoading(false)
      return
    }

    let ignore = false
    setIsLoading(true)
    setError(null)

    ;(async () => {
      try {
        const users = await getUsers()
        cache = users
        if (!ignore) setData(users)
      } catch (err) {
        if (!ignore) setError(err as Error)
      } finally {
        if (!ignore) setIsLoading(false)
      }
    })()

    return () => {
      ignore = true
    }
  }, [reloadKey])

  const refetch = useCallback(() => setReloadKey((key) => key + 1), [])

  return { data, isLoading, error, refetch }
}
