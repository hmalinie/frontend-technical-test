import type { User } from '@/types/user'
import { request } from '@/utils/api'

export function getUsers(): Promise<User[]> {
  return request('/users')
}
