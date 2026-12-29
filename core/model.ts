export interface OngoingBook {
  title: string
  author: string
  start: Date
  cover: string
  externalLink: string
  kindle: boolean
  audible?: boolean
} 

export interface Book extends OngoingBook {
  rating: number
  end: Date
  summary?: string
}

export type ChartDatum = {
  name: string
  label: string
  count: number
}

export interface Bookshelf {
  archive: Book[]
  current: OngoingBook[]
  chartData: ChartDatum[]
  overview: string
  title: string
}
