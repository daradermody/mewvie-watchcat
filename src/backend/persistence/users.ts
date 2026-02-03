import { db } from './database.ts'

export class StoredUser {
  constructor(
    public readonly id: number,
    public readonly username: string,
    public readonly firstName: string,
    public readonly lastName: string
  ) {}
}

const getUserByUsernameQuery = db.query(`
  SELECT id, username, firstName, lastName
  FROM users
  WHERE username = $username
`).as(StoredUser)
export function getUserByUsername(username: string): StoredUser {
  const user = getUserByUsernameQuery.get({ username })
  if (!user) {
    throw new Error(`User with username ${username} not found`)
  }
  return user
}

const addOrUpdateSavedAttributeStmt = db.prepare(`
  INSERT INTO user_movie_attributes (userId, movieId, saved)
  VALUES ($userId, $movieId, $saved)
  ON CONFLICT(userId, movieId) DO UPDATE SET saved = $saved
`)
export function setSavedAttribute(userId: number, movieId: number, saved: boolean): void {
  addOrUpdateSavedAttributeStmt.run({ userId, movieId, saved })
}

const addOrUpdateHiddenAttributeStmt = db.prepare(`
  INSERT INTO user_movie_attributes (userId, movieId, hidden)
  VALUES ($userId, $movieId, $hidden)
  ON CONFLICT(userId, movieId) DO UPDATE SET hidden = $hidden
`)
export function setHiddenAttribute(userId: number, movieId: number, hidden: boolean): void {
  addOrUpdateHiddenAttributeStmt.run({ userId, movieId, hidden })
}