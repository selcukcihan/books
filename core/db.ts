import { parse } from 'yaml'
import fs from 'fs'
import { Bookshelf, Book, ChartDatum } from './model'

export const bookshelf = getData()

// Counts finished books for every month from the first book's start month up to the current month, oldest first.
// Books are bucketed by their end month; dates are parsed as UTC, so UTC getters keep them in the right month.
function extractMonthlyCounts(archive: Book[]): ChartDatum[] {
  const now = new Date()
  const first = new Date(Math.min(...archive.map(book => book.start.getTime())))
  const months: ChartDatum[] = []
  let year = first.getUTCFullYear()
  let monthIndex = first.getUTCMonth()
  while (year < now.getUTCFullYear() || (year === now.getUTCFullYear() && monthIndex <= now.getUTCMonth())) {
    months.push({
      year,
      month: monthIndex,
      label: new Date(Date.UTC(year, monthIndex, 1)).toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }),
      count: archive.filter(book => book.end.getUTCFullYear() === year && book.end.getUTCMonth() === monthIndex).length,
    })
    monthIndex++
    if (monthIndex === 12) {
      monthIndex = 0
      year++
    }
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
  return {
    overview: `I've read ${archive.length} books in ${months} months`,
    averagePerMonth: archive.length / Math.max(months, 1),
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
