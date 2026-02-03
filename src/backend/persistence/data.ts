import { type Movie, type TimesForMovie, type Tomatometer } from '../../api_types.ts'
import { db, type StoredMovie, type StoredUserMovieAttribute } from './database.ts'

export function getMoviesForUser(userId: number): Movie[] {
  interface FetchedMovieInfo extends StoredMovie {
    hidden: StoredUserMovieAttribute['hidden']
    saved: StoredUserMovieAttribute['saved']
    times: string
  }

  const moviesData = db.query<FetchedMovieInfo, { userId: number }>(`
      SELECT m.id,
             m.title,
             m.poster_path,
             m.rt_consensus,
             m.rt_link,
             m.rt_score,
             m.rt_state,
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
      GROUP BY m.id, m.title, m.poster_path, a.hidden, a.saved
  `).all({ userId })

  const now = new Date().toISOString()
  return moviesData.map(movieData => ({
    id: movieData.id,
    imdbId: movieData.imdb_id || undefined,
    title: movieData.title,
    posterPath: movieData.poster_path,
    tomatometer: movieData.rt_score ?? movieData.rt_link ?? movieData.rt_state ? {
      consensus: movieData.rt_consensus || undefined,
      link: movieData.rt_link!,
      score: movieData.rt_score!,
      state: movieData.rt_state as Tomatometer['state'],
    } : undefined,
    hidden: Boolean(movieData.hidden),
    saved: Boolean(movieData.saved),
    times: JSON.parse(movieData.times)
      .filter((time: TimesForMovie) => time.time >= now)
      .sort((a: TimesForMovie, b: TimesForMovie) => a.time.localeCompare(b.time)),
  }))
}

export interface MovieToStore {
  id: Movie['id']
  imdbId?: Movie['imdbId']
  title: Movie['title']
  posterPath: Movie['posterPath']
  rtConsensus?: Tomatometer['consensus'];
  rtLink?: Tomatometer['link'];
  rtScore?: Tomatometer['score'];
  rtState?: Tomatometer['state'];
}

const insertMovie = db.prepare(`
    INSERT OR IGNORE INTO movies
    (id, imdb_id, title, poster_path, rt_consensus, rt_link, rt_score, rt_state)
    VALUES ($id, $imdbId, $title, $posterPath, $rtConsensus, $rtLink, $rtScore, $rtState)
`)
export const replaceMovies = db.transaction<[MovieToStore[]], void>(movies => {
  db.run('DELETE FROM movies')
  for (const movie of movies) {
    insertMovie.run({
      id: movie.id,
      imdbId: movie.imdbId || null,
      title: movie.title,
      posterPath: movie.posterPath,
      rtConsensus: movie.rtConsensus || null,
      rtLink: movie.rtLink || null,
      rtScore: movie.rtScore ?? null,
      rtState: movie.rtState || null,
    })
  }
})


interface StoredTime {
  id: number
  movieId: number
  cinemaId: string
  time: string
}

export type TimeToStore = Omit<StoredTime, 'id'>;
const insertTime = db.prepare('INSERT OR IGNORE INTO times (movieId, cinemaId, time) VALUES ($movieId, $cinemaId, $time)')
export const replaceTimes = db.transaction<[TimeToStore[]], void>(times => {
  db.run('DELETE FROM times')
  for (const time of times) {
    insertTime.run(time)
  }
})
