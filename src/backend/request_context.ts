import { getUserByUsername, type StoredUser } from './persistence/users.ts'

export function createContext(): { user: StoredUser } {
  return { user: getUserByUsername('dara') }
}