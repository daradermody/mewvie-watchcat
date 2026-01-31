import { useDocumentTitle } from '@mantine/hooks'
import { createRoute } from '@tanstack/react-router'
import { rootRoute } from '../root.tsx'
import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { trpc } from '../queryClient.ts'
import { useErrorNotifier } from '../tools/errors.tsx'
import { Center, Grid, Group, Loader, Notification, Select, Title } from '@mantine/core'
import { MovieCard } from '../components/movie_card.tsx'
import { LocationsShowingMovie } from '../components/locations_showing_movie.tsx'

export const upcomingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/upcoming',
  component: Upcoming,
})

function Upcoming() {
  useDocumentTitle('Mewview Watchcat - Upcoming movies')
  const [selectedLocation, setSelectedLocation] = useState<string | undefined>(undefined)
  const { data: cinemas, isLoading, error} = useQuery(trpc.cinema.all.queryOptions())
  useErrorNotifier('Error fetching cinemas', error)

  const locations = useMemo(() => {
    return Array.from(new Set<string>(cinemas?.map(cinema => cinema.location)))
  }, [cinemas])

  return (
    <div>
      <Group justify="space-between">
        <Title pb="sm">Upcoming movies</Title>
        <Select
          visibleFrom="xs"
          disabled={!locations.length || isLoading || !!error}
          placeholder="Filter by location"
          data={locations}
          onChange={value => setSelectedLocation(value || undefined)}
          clearable
        />
      </Group>
      <UpcomingMoviesList filterByLocation={selectedLocation}/>
    </div>
  )
}

function UpcomingMoviesList({ filterByLocation }: { filterByLocation?: string }) {
  const { data, isLoading, error } = useQuery(trpc.upcomingMovies.queryOptions({ location: filterByLocation } ))
  useErrorNotifier('Error fetching upcoming movies', error)

  if (isLoading) return <Center h="100px"><Loader type="dots"/></Center>

  if (error) {
    return (
      <Notification withCloseButton={false} title="An error occurred fetching upcoming movies" color="red">
        {error.message}
      </Notification>
    )
  }
  if (!data?.length) {
    return <div>No new movies on the horizon.</div>
  }
  return (
    <Grid gutter={{ base: 'xs', sm: 'md', md: 'lg' }}>
      {data.map(movie => (
        <Grid.Col span={{ xs: 12, sm: 6 }} key={movie.id}>
          <MovieCard movie={movie}>
            <LocationsShowingMovie movieTimes={movie.times}/>
          </MovieCard>
        </Grid.Col>
      ))}
    </Grid>
  )
}
