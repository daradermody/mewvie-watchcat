import { useDocumentTitle, useToggle } from '@mantine/hooks'
import { Button, Center, Grid, Group, Loader, Notification, Select, Title, Tooltip } from '@mantine/core'
import { createRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { trpc } from '../queryClient.ts'
import { rootRoute } from '../root.tsx'
import { useErrorNotifier } from '../tools/errors.tsx'
import { useMemo, useState } from 'react'
import { MovieCard } from '../components/movie_card.tsx'
import { IconEyeOff } from '@tabler/icons-react'
import { LocationsShowingMovie } from '../components/locations_showing_movie.tsx'

export const currentlyOutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: InCinemas,
})

function InCinemas() {
  useDocumentTitle('Mewview Watchcat')
  const [showHidden, toggleHidden] = useToggle()
  const [selectedLocation, setSelectedLocation] = useState<string | undefined>(undefined)

  return (
    <div>
      <Group justify="space-between">
        <Title pb="sm">In cinemas now</Title>
        <Filters showHidden={showHidden} onToggleShowHidden={toggleHidden} onLocationSelect={setSelectedLocation}/>
      </Group>
      <MoviesInCinemaList showHidden={showHidden} filterByLocation={selectedLocation}/>
    </div>
  )
}

interface FilterProps {
  showHidden: boolean
  onToggleShowHidden(): void
  onLocationSelect(location?: string): void
}

function Filters({ showHidden, onToggleShowHidden, onLocationSelect }: FilterProps) {
  const { data: cinemas, isLoading, error} = useQuery(trpc.cinema.all.queryOptions())
  useErrorNotifier('Error fetching cinemas', error)

  const locations = useMemo(() => {
    return Array.from(new Set<string>(cinemas?.map(cinema => cinema.location)))
  }, [cinemas])

  return (
    <Group>
      <Tooltip label={showHidden ? 'Hide hidden movies' : 'Show hidden movies'} openDelay={500}>
        <Button variant="subtle" c={showHidden ? 'white' : 'dark.2'} onClick={onToggleShowHidden}>
          <IconEyeOff/>
        </Button>
      </Tooltip>
      <Select
        visibleFrom="xs"
        disabled={!locations.length || isLoading || !!error}
        placeholder="Filter by location"
        data={locations}
        onChange={value => onLocationSelect(value || undefined)}
        clearable
      />
    </Group>
  )
}

function MoviesInCinemaList({ showHidden, filterByLocation }: { showHidden?: boolean; filterByLocation?: string }) {
  const { data, isLoading, error } = useQuery(trpc.moviesInCinemas.queryOptions({ includeHidden: showHidden, location: filterByLocation }))
  useErrorNotifier('Error fetching movies in cinemas', error)

  if (isLoading && !data) return <Center h="100px"><Loader type="dots"/></Center>

  if (error) {
    return (
      <Notification withCloseButton={false} title="An error occurred fetching movies" color="red">
        {error.message}
      </Notification>
    )
  }
  if (!data?.length) {
    return <div>No movies are currently in cinemas.</div>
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
