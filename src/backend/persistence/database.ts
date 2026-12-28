import { Database } from 'bun:sqlite'
import path from 'path'

const dataDir = process.env.DATA_DIR || (process.env.NODE_ENV === 'production' ? '/var/lib/mewvie-watchcat' : path.resolve(__dirname, '../../../data'))

export const db = new Database(`${dataDir}/app_data.sqlite`, { create: true, strict: true })

db.run('PRAGMA journal_mode = WAL;')
export interface StoredMovie {
    id: number
    imdb_id: string | null
    title: string
    poster_path: string
    rt_consensus: string | null
    rt_link: string | null
    rt_score: number | null
    rt_state: string | null
}
db.run(`
    CREATE TABLE IF NOT EXISTS movies (
        id INTEGER PRIMARY KEY,
        imdb_id TEXT,
        title TEXT NOT NULL,
        poster_path TEXT NOT NULL,
        rt_consensus TEXT,
        rt_link TEXT,
        rt_score INTEGER,
        rt_state TEXT
    );
`)
export interface StoredTime {
    id: number
    movieId: number
    cinemaId: string
    time: string
}
db.run(`
    CREATE TABLE IF NOT EXISTS times (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        movieId INTEGER NOT NULL,
        cinemaId TEXT NOT NULL,
        time DATETIME NOT NULL,
        FOREIGN KEY (movieId) REFERENCES movies (id) ON DELETE CASCADE
    );
`)
db.run(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL,
        firstName TEXT NOT NULL,
        lastName TEXT NOT NULL
    );
`)
export interface StoredUserMovieAttribute {
    id: number
    userId: number
    movieId: number
    saved: boolean
    hidden: boolean
}
db.run(`
    CREATE TABLE IF NOT EXISTS user_movie_attributes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER NOT NULL,
        movieId INTEGER NOT NULL,
        saved BOOLEAN DEFAULT FALSE,
        hidden BOOLEAN DEFAULT FALSE,
        FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE,
        FOREIGN KEY (movieId) REFERENCES movies (id) ON DELETE CASCADE,
        UNIQUE(userId, movieId)
    );
`)

