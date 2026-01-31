import { createRouter, RouterProvider } from '@tanstack/react-router'
import { createRoot } from 'react-dom/client'
import { rootRoute } from './root.tsx'
import { currentlyOutRoute } from './pages/in_cinemas_page.tsx'
import { upcomingRoute } from './pages/upcoming.tsx'
import { movieInfoRoute } from './pages/movie_info.tsx'
import { savedMoviesRoute } from './pages/saved_movies.tsx'


const router = createRouter({
  routeTree: rootRoute.addChildren([
    currentlyOutRoute,
    upcomingRoute,
    movieInfoRoute,
    savedMoviesRoute,
  ]),
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

const rootElement = document.getElementById('root')!
if (!rootElement.innerHTML) {
  const root = createRoot(rootElement)
  root.render(<RouterProvider router={router}/>)
}