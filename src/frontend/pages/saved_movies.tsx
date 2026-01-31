import { createRoute, Link } from '@tanstack/react-router'
import { rootRoute } from '../root.tsx'
import { useDocumentTitle } from '@mantine/hooks'
import { useQuery } from '@tanstack/react-query'
import { trpc } from '../queryClient.ts'
import { useErrorNotifier } from '../tools/errors.tsx'
import { Badge, Center, Grid, Loader, Notification, Title } from '@mantine/core'
import { MovieCard } from '../components/movie_card.tsx'
import { LocationsShowingMovie } from '../components/locations_showing_movie.tsx'
import type { StoredMovieV2 } from '../../backend/persistence/data.ts'
import { Temporal } from 'temporal-polyfill'
import { useMemo } from 'react'
import { formatFullDate } from '../tools/dates.ts'

export const savedMoviesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/saved',
  component: SavedMovies,
})

function SavedMovies() {
  useDocumentTitle('Mewview Watchcat - Saved movies')

  return (
    <div>
      <Title pb="sm">Saved movies</Title>
      <UpcomingMoviesList/>
    </div>
  )
}

function UpcomingMoviesList() {
  const { data, isLoading, error } = useQuery(trpc.movie.all.queryOptions({ saved: true } ))
  useErrorNotifier('Error fetching saved movies', error)

  if (isLoading) return <Center h="100px"><Loader type="dots"/></Center>
  if (error) {
    return (
      <Notification withCloseButton={false} title="An error occurred fetching upcoming movies" color="red">
        {error.message}
      </Notification>
    )
  }

  if (!data?.length) {
    return <div>No saved movies. Check out <Link to="/">what's in cinemas</Link>.</div>
  }
  return (
    <Grid gutter={{ base: 'xs', sm: 'md', md: 'lg' }}>
      {data.map(movie => (
        <Grid.Col span={{ xs: 12, sm: 6 }} key={movie.id}>
          <MovieCardWithNextTime movie={movie}/>
        </Grid.Col>
      ))}
    </Grid>
  )
}

function MovieCardWithNextTime({ movie }: { movie: StoredMovieV2 }) {
  const nextDate = useMemo(() => {
    if (!movie.times[0]) return undefined
    return formatFullDate(Temporal.Instant.from(movie.times[0].time).toZonedDateTimeISO(Temporal.Now.timeZoneId()))
  }, [movie])

  return (
    <MovieCard movie={movie}>
      <LocationsShowingMovie movieTimes={movie.times}/>
      {nextDate && <i>{nextDate}</i>}
    </MovieCard>
  )
}