import { serve } from 'bun'
import app from './frontend/index.html'
import { appRouter } from './backend/routes'
import { fetchRequestHandler } from '@trpc/server/adapters/fetch'
import { createContext } from './backend/request_context.ts'
import { scraperJob } from './backend/scraper/scraper.ts'

const apiHandler = (req: Request) => fetchRequestHandler({
  endpoint: '/trpc',
  req,
  router: appRouter,
  createContext,
  onError: console.error
})

const server = serve({
  port: Bun.env.PORT || 3000,
  routes: {
    '/*': app,
    '/api/triggerScraper': async () => scraperJob.trigger()
        .then(() => new Response('Scraping completed', { status: 200 }))
        .catch(err => new Response(`Error triggering scraper: ${err.message}`, { status: 500 })),
    '/api/*': {
      GET: apiHandler,
      POST: apiHandler
    }
  },
  development: Bun.env.NODE_ENV !== 'production',
  error: console.error,

});

console.log(`Listening on ${server.url}`);


