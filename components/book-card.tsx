import Image from "next/image"
import { Book } from "../core/model"
import { formatType } from "../lib/format"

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

export default function BookCard({ book }: { book: Book }) {
  return (
    <li className="group relative flex gap-3.5 rounded-xl border border-line bg-surface p-3 transition-colors hover:border-accent/50">
      <Cover src={book.cover} sizes="(min-width: 640px) 96px, 80px" className="w-20 shrink-0 sm:w-24" />
      <div className="flex min-w-0 flex-1 flex-col">
        <a
          href={book.externalLink}
          target="_blank"
          rel="noopener noreferrer"
          className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-accent"
        >
          <p
            title={book.title}
            className="line-clamp-2 text-sm font-semibold leading-snug text-ink transition-colors group-hover:text-accent"
          >
            {book.title}
          </p>
          <p className="mt-0.5 truncate text-xs text-muted">{book.author}</p>
        </a>
        <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-2">
          <Stars rating={book.rating} />
          <span aria-hidden="true" className="text-[11px] text-faint">
            ·
          </span>
          <span className="text-[11px] text-muted">{formatType(book)}</span>
          {book.summary && (
            <a
              href={book.summary}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 ml-auto text-[11px] text-muted underline-offset-4 transition-colors hover:text-accent hover:underline"
            >
              Summary ↗
            </a>
          )}
        </div>
      </div>
    </li>
  )
}
