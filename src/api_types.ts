export interface Movie {
  readonly id: number
  readonly imdbId?: string
  readonly title: string
  readonly posterPath: string
  readonly hidden: boolean
  readonly saved: boolean
  /** Times in ISO format, sorted chronologically ascending */
  readonly times: TimesForMovie[]
  readonly tomatometer?: Tomatometer
}

export interface TimesForMovie {
  readonly cinemaId: string
  readonly time: string
}

export interface Tomatometer {
  consensus?: string;
  link: string;
  score: number;
  state: TomatometerState;
}

export enum TomatometerState {
  CertifiedFresh = 'CERTIFIED_FRESH',
  Fresh = 'FRESH',
  Rotten = 'ROTTEN'
}

export interface Cinema {
  id: string
  name: string
  location: string
  url: string
  entertainmentIdUrl: string
}
