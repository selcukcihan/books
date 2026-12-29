import { parse } from 'yaml'
import fs from 'fs'
import { Bookshelf, Book, ChartDatum } from './model'

const CHART_MONTHS = 12

export const bookshelf = getData()

// Counts finished books per month for the last CHART_MONTHS months, oldest first.
// Books are bucketed by their end month; dates are parsed as UTC, so UTC getters keep them in the right month.
function extractMonthlyCounts(archive: Book[]): ChartDatum[] {
  const now = new Date()
  const months: ChartDatum[] = []
  for (let i = CHART_MONTHS - 1; i >= 0; i--) {
    const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1))
    const year = month.getUTCFullYear()
    const monthIndex = month.getUTCMonth()
    const short = month.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' })
    const isFirstOfYear = monthIndex === 0 || i === CHART_MONTHS - 1
    months.push({
      name: isFirstOfYear ? `${short} '${String(year).slice(-2)}` : short,
      label: month.toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }),
      count: archive.filter(book => book.end.getUTCFullYear() === year && book.end.getUTCMonth() === monthIndex).length,
    })
  }
  return months
}

function monthDiff(d1: Date, d2: Date) {
  let months = (d2.getUTCFullYear() - d1.getUTCFullYear()) * 12
  months -= d1.getUTCMonth()
  months += d2.getUTCMonth()
  return months <= 0 ? 0 : months
}

// Describes how many books were read in how many months in total, and the average per month
function getOverview(archive: Book[]) {
  const firstBook = archive[archive.length - 1]
  const months = monthDiff(firstBook.start, new Date())
  const perMonth = (archive.length / Math.max(months, 1)).toFixed(1)
  return {
    overview: `I've read ${archive.length} books in ${months} months`,
    title: `Reading progress (${perMonth} books / month)`
  }
}

function getData(): Bookshelf {
  const rawData = parse(fs.readFileSync('core/data.yaml', 'utf8'))
  const archive = rawData.archive.map((book: any) => ({
    title: book.title,
    author: book.author,
    externalLink: book.externalLink,
    cover: book.cover,
    rating: parseInt(book.rating),
    start: new Date(Date.parse(book.start)),
    end: new Date(Date.parse(book.end)),
    summary: book.summary,
    kindle: book.kindle,
    audible: !!book.audible,
  }))
  const current = rawData.current.map((book: any) => ({
    title: book.title,
    author: book.author,
    externalLink: book.externalLink,
    cover: book.cover,
    start: new Date(Date.parse(book.start)),
    kindle: book.kindle,
    audible: !!book.audible,
  }))
  return {
    chartData: extractMonthlyCounts(archive),
    archive,
    current,
    ...getOverview(archive),
  }
}
