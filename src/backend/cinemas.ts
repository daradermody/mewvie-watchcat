import type { Cinema } from '../api_types.ts'

export const cinemas: Cinema[] = [
  {
    id: 'imc_athlone',
    name: 'IMC',
    location: 'Athlone',
    url: 'https://imc.ie/film-times/athlone/today/',
    entertainmentIdUrl: 'https://entertainment.ie/cinema/cinema-listings/westmeath/imc-athlone-golden-island/',
  },
  {
    id: 'imc_mullingar',
    name: 'IMC',
    location: 'Mullingar',
    url: 'https://imc.ie/film-times/mullingar/today/',
    entertainmentIdUrl: 'https://entertainment.ie/cinema/cinema-listings/westmeath/imc-mullingar-lakepoint/',
  },
  {
    id: 'omniplex_mullingar',
    name: 'Omniplex',
    location: 'Mullingar',
    url: 'https://www.omniplex.ie/cinema/mullingar',
    entertainmentIdUrl: 'https://entertainment.ie/cinema/cinema-listings/westmeath/omniplex-mullingar/',
  },
  {
    id: 'imc_galway',
    name: 'IMC',
    location: 'Galway',
    url: 'https://imc.ie/film-times/galway-headford-road/today/',
    entertainmentIdUrl: 'https://entertainment.ie/cinema/cinema-listings/galway/imc-galway/',
  },
  {
    id: 'eye_cinema_galway',
    name: 'Eye Cinema',
    location: 'Galway',
    url: 'https://www.eyecinema.ie/',
    entertainmentIdUrl: 'https://entertainment.ie/cinema/cinema-listings/galway/eye-cinema-galway/',
  },
  {
    id: 'omniplex_galway',
    name: 'Omniplex',
    location: 'Galway',
    url: 'https://www.omniplex.ie/cinema/galway',
    entertainmentIdUrl: 'https://entertainment.ie/cinema/cinema-listings/galway/omniplex-salthill/',
  },
]

