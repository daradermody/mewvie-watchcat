import { useDisclosure } from '@mantine/hooks'
import { type ReactNode, StrictMode } from 'react'
import { AppShell, Box, Burger, Container, createTheme, Group, MantineProvider, Menu, MenuTarget, NavLink } from '@mantine/core'
import { createRootRoute, Link, Outlet } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import logo from './images/logo.png'
import '@mantine/core/styles.css'
import '@mantine/notifications/styles.css'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from './queryClient.ts'
import { Notifications } from '@mantine/notifications'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { savedMoviesRoute } from './pages/saved_movies.tsx'
import { upcomingRoute } from './pages/upcoming.tsx'

const theme = createTheme({
  colors: {
    primary: [
      '#f4f0ff',
      '#e4def4',
      '#c5bbe1',
      '#a595cf',
      '#8975bf',
      '#7861b6',
      '#694fad',
      '#5f479d',
      '#543e8d',
      '#48357e',
    ],
  },
  primaryColor: 'primary',
  autoContrast: true,
  fontFamily: 'Roboto, Open Sans, sans-serif',
})

export const rootRoute = createRootRoute({ component: Root })

function Root() {

  return (
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <ReactQueryDevtools initialIsOpen={false} />
        <MantineProvider theme={theme} defaultColorScheme="dark">
          <Notifications/>
          <AppShell
            padding="md"
            header={{
              height: {
                base: 60,
                md: 80,
              },
            }}
          >
            <Header/>

            <AppShell.Main style={{ minHeight: 'calc(100vh - 90px)' }}>
              <Container p={{ base: '0', sm: 'md' }}>
                <Outlet/>
              </Container>
            </AppShell.Main>

            <Box bg="rgba(0, 0, 0, 0.05)" mt="xl">
              <Container>
                <Group justify="center" p="md" c="gray">
                  © 2026 Caʒ
                </Group>
              </Container>
            </Box>
          </AppShell>
          <TanStackRouterDevtools/>
        </MantineProvider>
      </QueryClientProvider>
    </StrictMode>
  )
}

function Header() {
  const [opened, { toggle }] = useDisclosure()

  return (
    <AppShell.Header>
      <Container h="100%">
        <Group justify="space-between" align="center" h="100%">
          <Link to="/" style={{ textDecoration: 'none', color: 'inherit', height: '100%' }}>
            <Group align="center" gap="sm" h="100%">
              <img src={logo} alt="logo" style={{ height: '100%', marginTop: '1px' }}/>
              Mewvie Watchcat
            </Group>
          </Link>

          <Menu position="bottom-end" opened={opened} onClose={toggle}>
            <Menu.Target>
              <Burger
                opened={opened}
                onClick={toggle}
                hiddenFrom="sm"
                size="sm"
              />
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Item>
                <HeaderLink to={savedMoviesRoute.to}>Saved</HeaderLink>
              </Menu.Item>
              <Menu.Item>
                <HeaderLink to={upcomingRoute.to}>Upcoming</HeaderLink>
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>

          <Group visibleFrom="sm" h="100%" align="center" wrap="nowrap" gap="0">
            <HeaderLink to={savedMoviesRoute.to}>Saved</HeaderLink>
            <HeaderLink to={upcomingRoute.to}>Upcoming</HeaderLink>
          </Group>
        </Group>
      </Container>
    </AppShell.Header>
  )
}

function HeaderLink({ children, to }: { children: ReactNode, to: string }) {
  return (
    <NavLink
      component={Link}
      h="100%"
      to={to}
      variant="subtle"
      label={children}
      active={false}
      style={{ color: 'inherit' }}
      styles={{
        body: { display: 'flex', alignItems: 'center' },
      }}
    />
  )
}