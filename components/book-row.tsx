import Image from "next/image"
import { Book } from "../core/model"
import { formatDate, formatType } from "../lib/format"

const STAR_POINTS = "12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"

export function Stars({ rating }: { rating: number }) {
  return (
    <div role="img" aria-label={`Rated ${rating} out of 5`} className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, index) => (
        <svg
          key={index}
          aria-hidden="true"
          viewBox="0 0 24 24"
          className={`h-3.5 w-3.5 ${index < rating ? "fill-accent stroke-accent" : "fill-none stroke-faint/60"}`}
          strokeWidth={2}
          strokeLinejoin="round"
        >
          <polygon points={STAR_POINTS} />
        </svg>
      ))}
    </div>
  )
}

export function Cover({ src, sizes, className = "" }: { src: string; sizes: string; className?: string }) {
  return (
    <div className={`relative aspect-[2/3] overflow-hidden rounded-[3px] bg-elevated ring-1 ring-inset ring-line ${className}`}>
      <Image src={src} alt="" fill sizes={sizes} className="object-cover" />
    </div>
  )
}

export default function BookRow({ book }: { book: Book }) {
  return (
    <li className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 py-3 md:grid-cols-[minmax(0,1fr)_7rem_6rem_7rem_6rem] md:gap-x-6">
      <a
        href={book.externalLink}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-w-0 items-center gap-3.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <Cover src={book.cover} sizes="32px" className="w-8 shrink-0" />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-ink transition-colors group-hover:text-accent">{book.title}</p>
          <p className="truncate text-xs text-muted">{book.author}</p>
          <p className="mt-0.5 truncate text-xs text-faint md:hidden">
            {`${formatType(book)} · ${formatDate(book.end)}`}
          </p>
        </div>
      </a>
      <div className="flex flex-col items-end gap-1 md:contents">
        <Stars rating={book.rating} />
        <span className="hidden text-xs text-muted md:block">{formatType(book)}</span>
        <time dateTime={book.end.toISOString().slice(0, 10)} className="hidden text-xs tabular-nums text-muted md:block">
          {formatDate(book.end)}
        </time>
        {book.summary && (
          <a
            href={book.summary}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-muted underline-offset-4 transition-colors hover:text-accent hover:underline"
          >
            Summary ↗
          </a>
        )}
      </div>
    </li>
  )
}
