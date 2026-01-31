export interface Movie {
  id: number
  title: string
  posterPath: string
}

export interface TimesByCinema {
  [cinemaId: string]: string[] // array of ISO date strings
}

export interface Cinema {
  id: string
  name: string
  location: string
  url: string
  entertainmentIdUrl: string
}
