import { db } from './database.ts'

db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL,
    firstName TEXT NOT NULL,
    lastName TEXT NOT NULL
  );
`);
db.run(`
  CREATE TABLE IF NOT EXISTS user_movie_attributes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    movieId INTEGER NOT NULL,
    saved BOOLEAN DEFAULT FALSE,
    hidden BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (movieId) REFERENCES movies(id) ON DELETE CASCADE
    UNIQUE(userId, movieId)
  );
`);

export class StoredUser {
  constructor(
    public readonly id: number,
    public readonly username: string,
    public readonly firstName: string,
    public readonly lastName: string
  ) {}
}

export class UserMovieAttributes {
  constructor(
    public readonly id: number,
    public readonly userId: number,
    public readonly movieId: number,
    public readonly saved: boolean,
    public readonly hidden: boolean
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