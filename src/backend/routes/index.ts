import { initTRPC } from '@trpc/server'
import { z } from 'zod'
import type { Cinema } from '../../api_types.ts'
import { storedData, storedUsers } from '../persistence/index.ts'
import { cinemas } from '../cinemas.ts'
import type { StoredUser } from '../persistence/users.ts'
import { type StoredMovieV2 } from '../persistence/data.ts'
import { Temporal } from 'temporal-polyfill'

const t = initTRPC.context<{ user: StoredUser }>().create()
export const router = t.router
const publicProcedure = t.procedure

export const appRouter = router({
  moviesInCinemas: publicProcedure
    .input(z.object({
      includeHidden: z.boolean().optional(),
      location: z.string().optional()
    }).optional())
    .query(({ input, ctx }): StoredMovieV2[] => {
      let movies = storedData.getMoviesForUser(ctx.user.id)
      movies = filterMoviesByLocation(movies, input?.location)
      movies = filterMoviesByHidden(movies, input?.includeHidden)
      const threshold = Temporal.Now.instant().add({ hours: 24 }).toString()
      return movies.filter(movie => movie.times[0] && Temporal.Instant.from(movie.times[0].time).toString() < threshold)
    }),
  upcomingMovies: publicProcedure
    .input(z.object({
      location: z.string().optional(),
      includeHidden: z.boolean().optional()
    }).optional())
    .query(({ input, ctx }): StoredMovieV2[] => {
      let movies = storedData.getMoviesForUser(ctx.user.id)
      movies = filterMoviesByLocation(movies, input?.location)
      movies = filterMoviesByHidden(movies, input?.includeHidden)
      const threshold = Temporal.Now.instant().add({ hours: 24 }).toString()
      return movies.filter(movie => movie.times[0] && Temporal.Instant.from(movie.times[0].time).toString() > threshold)
    }),
  movie: {
    all: publicProcedure
      .input(z.object({ saved: z.boolean() }))
      .query(({ input, ctx }) => {
        const movies = storedData.getMoviesForUser(ctx.user.id)
        return filterMoviesBySaved(movies, input.saved).sort(sortByNextTime)
      }),
    info: publicProcedure
      .input(z.number())
      .query(({ input, ctx }): StoredMovieV2 => {
        const movie = storedData.getMoviesForUser(ctx.user.id).find(m => m.id === input)
        if (!movie) {
          throw new Error(`Movie with ID '${input}' not found`)
        }
        return movie
      })
  },
  cinema: {
    all: publicProcedure
      .query((): Cinema[] => cinemas)
  },
  user: {
    setMovieHidden: publicProcedure
      .input(z.object({ movieId: z.number(), hidden: z.boolean() }))
      .mutation(({ input, ctx }): void => {
        storedUsers.setHiddenAttribute(ctx.user.id, input.movieId, input.hidden)
      }),
    setMovieSaved: publicProcedure
      .input(z.object({ movieId: z.number(), saved: z.boolean() }))
      .mutation(({ input, ctx }): void => {
        storedUsers.setSavedAttribute(ctx.user.id, input.movieId, input.saved)
      })
  }
});

function filterMoviesByLocation(movies: StoredMovieV2[], location?: string): StoredMovieV2[] {
  if (!location) return movies
  const cinemaIds = cinemas
    .filter(cinema => cinema.location === location)
    .map(cinema => cinema.id)
  return movies.filter(movie => movie.times.some(time => cinemaIds.includes(time.cinemaId)))
}

function filterMoviesByHidden(movies: StoredMovieV2[], includeHidden?: boolean): StoredMovieV2[] {
  return includeHidden ? movies : movies.filter(movie => !movie.hidden)
}

function filterMoviesBySaved(movies: StoredMovieV2[], savedOnly?: boolean): StoredMovieV2[] {
  return savedOnly ? movies.filter(movie => movie.saved) : movies
}

function sortByNextTime(movieA: StoredMovieV2, movieB: StoredMovieV2): number {
  const timeA = movieA.times[0]?.time
  const timeB = movieB.times[0]?.time
  if (!timeA && !timeB) return 0
  if (!timeA) return 1
  if (!timeB) return -1
  return timeA.localeCompare(timeB)
}

export type AppRouter = typeof appRouter;
