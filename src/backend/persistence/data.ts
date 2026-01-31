import { db } from './database.ts'

db.run(`
    CREATE TABLE IF NOT EXISTS movies (
        id INTEGER PRIMARY KEY,
        title TEXT NOT NULL,
        posterPath TEXT
    );
`)
db.run(`
    CREATE TABLE IF NOT EXISTS times (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        movieId INTEGER NOT NULL,
        cinemaId TEXT NOT NULL,
        time DATETIME NOT NULL,
        FOREIGN KEY (movieId) REFERENCES movies (id) ON DELETE CASCADE
    );
`)


export interface StoredMovieV2 {
  readonly id: number
  readonly title: string
  readonly posterPath: string
  readonly hidden: boolean
  readonly saved: boolean
  /** Times in ISO format, sorted chronologically ascending */
  readonly times: TimesForMovie[]
}

export interface TimesForMovie {
  readonly cinemaId: string
  readonly time: string
}

export function getMoviesForUser(userId: number): StoredMovieV2[] {
  const moviesData = db.query<
    { id: number, title: string, posterPath: string, hidden: number, saved: number, times: string  },
    { userId: number }
  >(`
      SELECT m.id,
             m.title,
             m.posterPath,
             COALESCE(a.hidden, 0) AS hidden,
             COALESCE(a.saved, 0) AS saved,
             COALESCE(
                     json_group_array(
                             json_object(
                                     'cinemaId', t.cinemaId,
                                     'time', t.time
                             )
                     ), '[]'
             ) AS times
      FROM movies m
               LEFT JOIN user_movie_attributes a ON a.movieId = m.id AND a.userId = $userId
               LEFT JOIN times t ON t.movieId = m.id
      GROUP BY m.id, m.title, m.posterPath, a.hidden, a.saved
  `).all({ userId })

  const now = new Date().toISOString()
  return moviesData.map(movieData => ({
    ...movieData,
    hidden: Boolean(movieData.hidden),
    saved: Boolean(movieData.saved),
    times: JSON.parse(movieData.times)
      .filter((time: TimesForMovie) => time.time >= now)
      .sort((a: TimesForMovie, b: TimesForMovie) => a.time.localeCompare(b.time)),
  }))
}


















export class StoredTime {
  constructor(
    public readonly id: number,
    public readonly movieId: number,
    public readonly cinemaId: string,
    public readonly time: string,
  ) {
  }
}

export type MovieToStore = Pick<StoredMovieV2, 'id' | 'title' | 'posterPath'>;
const insertMovie = db.prepare('INSERT OR IGNORE INTO movies (id, title, posterPath) VALUES ($id, $title, $posterPath)')
const insertMovies = db.transaction<[MovieToStore[]], void>(movies => {
  for (const movie of movies) {
    insertMovie.run(movie)
  }
})

export function storeMovies(movies: MovieToStore[]): void {
  insertMovies(movies)
}

const getTimesForMovieQuery = db.query('SELECT id, movieId, cinemaId, time FROM times WHERE movieId = $movieId').as(StoredTime)

export function getTimesForMovie(movieId: number): StoredTime[] {
  return getTimesForMovieQuery.all({ movieId })
}

export type TimeToStore = Omit<StoredTime, 'id'>;
const insertTime = db.prepare('INSERT OR IGNORE INTO times (movieId, cinemaId, time) VALUES ($movieId, $cinemaId, $time)')
const insertTimes = db.transaction<[TimeToStore[]], void>(times => {
  for (const time of times) {
    insertTime.run(time)
  }
})

export function storeTimes(times: TimeToStore[]): void {
  insertTimes(times)
}

export class NotFoundError extends Error {
}