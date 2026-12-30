import { OngoingBook } from "../core/model"
import { formatDate, formatType } from "../lib/format"
import { Cover } from "./book-card"

export default function NowReading({ books }: { books: OngoingBook[] }) {
  if (books.length === 0) return null

  return (
    <section aria-labelledby="now-reading">
      <h2 id="now-reading" className="mb-3 text-sm font-medium text-muted">
        Reading now
      </h2>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {books.map(book => (
          <li key={book.title} className="min-w-0">
            <a
              href={book.externalLink}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex gap-4 rounded-xl border border-line bg-surface p-4 transition-colors hover:border-accent/50"
            >
              <Cover src={book.cover} sizes="80px" className="w-20 shrink-0" />
              <div className="flex min-w-0 flex-col">
                <span className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-accent">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  In progress
                </span>
                <p className="font-semibold leading-snug text-ink transition-colors group-hover:text-accent">{book.title}</p>
                <p className="mt-1 text-sm text-muted">{book.author}</p>
                <p className="mt-auto pt-3 text-xs text-faint">{`Started ${formatDate(book.start)} · ${formatType(book)}`}</p>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
