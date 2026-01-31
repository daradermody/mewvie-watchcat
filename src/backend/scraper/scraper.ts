import { Cron } from 'croner'
import { Temporal } from 'temporal-polyfill'
import { JSDOM } from 'jsdom'
import { cinemas } from '../cinemas.ts'
import { storeMovies, storeTimes, type TimeToStore } from '../persistence/data.ts'

export const scraperJob = new Cron('@daily', fetchAllCinemaListings)

async function fetchAllCinemaListings() {
  const moviesById: Record<string, ParsedMovie> = {}
  const cinemaToMovieToTimes: Record<string, Record<string, Temporal.ZonedDateTime[]>> = {}

  for (const cinema of cinemas) {
    console.log(`processing ${cinema.name} (${cinema.location})`)
    const dom = await JSDOM.fromURL(cinema.entertainmentIdUrl)
    const result = parseCinemaListings(dom.window.document)
    for (const [movieId, movie] of Object.entries(result.moviesById)) {
      moviesById[movieId] = movie
    }
    cinemaToMovieToTimes[cinema.id] = result.timesByMovie
  }

  storeMovies(Object.values(moviesById))

  const times: TimeToStore[] = []
  for (const [cinemaId, movieToTimes] of Object.entries(cinemaToMovieToTimes)) {
    for (const [movieId, movieTimes] of Object.entries(movieToTimes)) {
      for (const time of movieTimes) {
        times.push({ movieId: Number(movieId), cinemaId, time: time.toString() } )
      }
    }
  }
  storeTimes(times)
}

interface ParsedMovie {
  id: number
  title: string
  posterPath: string
}

function parseCinemaListings(document: Document): { moviesById: Record<string, ParsedMovie>, timesByMovie: Record<string, Temporal.ZonedDateTime[]> } {
  const movieInfo = JSON.parse(document.querySelector('cinema-filter')!.getAttribute(':movies')!) as { id: number; imdb_id: string, title: string }[]
  const movieTitleToId: Record<string, number> = {}
  for (const movie of movieInfo) {
    movieTitleToId[movie.title] = Number(movie.imdb_id) || movie.id
  }

  const moviesById: Record<string, ParsedMovie> = {}
  const timesByMovie: Record<string, Temporal.ZonedDateTime[]> = {}
  document.querySelectorAll('.movie-times-block')
    .forEach(block => {
      const posterImg = block.querySelector('img')!
      const title = posterImg.alt
      const movie: ParsedMovie = {
        id: movieTitleToId[title]!,
        title,
        posterPath: posterImg.src || posterImg.getAttribute('data-src') || ''
      }
      moviesById[movie.id] = movie
      timesByMovie[movie.id] = extractMovieTimes(block)
    })

  return { moviesById, timesByMovie }
}

function extractMovieTimes(block: Element): Temporal.ZonedDateTime[] {
  const currentYear = Temporal.Now.plainDateISO().year;
  const times: Temporal.ZonedDateTime[] = [];

  block.querySelectorAll('.airings-block > div')
    .forEach(airingBlock => {
      const dateText: string = airingBlock.querySelector('.date-header')!
        .textContent
        .replace('Next', '')
        .replace('Today', '')
        .trim()
      const [_day, date, month] = dateText.split(' ') as [string, string, string]
      const fullDate = `${currentYear}-${shortMonthToNumber(month)}-${date.padStart(2, '0')}`

      airingBlock.querySelectorAll('.single-time-item .time-display')
        .forEach(timeItem => {
          const isoTime = `${fullDate}T${timeItem.textContent}`
          times.push(Temporal.PlainDateTime.from(isoTime).toZonedDateTime(Temporal.Now.timeZoneId()))
        })
    })
  return times
}

function shortMonthToNumber(month: string): string {
  switch (month.toLowerCase()) {
    case 'jan': return '01';
    case 'feb': return '02';
    case 'mar': return '03';
    case 'apr': return '04';
    case 'may': return '05';
    case 'jun': return '06';
    case 'jul': return '07';
    case 'aug': return '08';
    case 'sep': return '09';
    case 'oct': return '10';
    case 'nov': return '11';
    case 'dec': return '12';
    default: throw new Error(`Invalid month value: ${month}`)
  }
}