"use client";

import { useEffect, useRef, useState } from "react";
import { BarChart3 } from "lucide-react";
import { Bookshelf } from "../core/model";

const LEVELS = ["bg-elevated", "bg-accent/30", "bg-accent/60", "bg-accent"]

const MONTH_INITIALS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"]

const GRID = "grid grid-cols-[2.5rem_repeat(12,minmax(0,1fr))] gap-1.5"

export default function ReadingHistory({ bookshelf }: { bookshelf: Bookshelf }) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  const data = bookshelf.chartData
  const years = Array.from(new Set(data.map(item => item.year)))
  const byMonth = new Map(data.map(item => [`${item.year}-${item.month}`, item]))
  const busiest = data.reduce((best, item) => (item.count > best.count ? item : best), data[0])
  const bookCount = bookshelf.archive.length
  const averagePerMonth = bookshelf.averagePerMonth.toFixed(1)
  const summary = [
    `${bookCount} books since ${data[0].label}`,
    `${averagePerMonth} a month`,
    busiest.count > 0 ? `best month ${busiest.label} (${busiest.count})` : null,
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(current => !current)}
        aria-label="Reading history"
        title="Reading history"
        aria-expanded={open}
        aria-controls="reading-history-popover"
        aria-haspopup="dialog"
        className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${
          open ? "bg-elevated text-ink" : "text-muted hover:bg-elevated hover:text-ink"
        }`}
      >
        <BarChart3 className="h-4 w-4" aria-hidden="true" />
      </button>

      {open && (
        <div
          id="reading-history-popover"
          role="dialog"
          aria-label="Reading history"
          className="absolute right-0 top-full z-50 mt-2 w-[calc(100vw_-_2rem)] rounded-xl border border-line bg-surface p-4 shadow-2xl shadow-black/20 md:w-[22rem]"
        >
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-ink">Reading history</h2>
            <p className="mt-1 text-xs leading-relaxed tabular-nums text-faint">{summary}</p>
          </div>

          <div>
            <div className={`${GRID} text-center text-[10px] text-faint`} aria-hidden="true">
              <span />
              {MONTH_INITIALS.map((initial, index) => (
                <span key={index}>{initial}</span>
              ))}
            </div>
            {years.map(year => (
              <div key={year} className={`${GRID} mt-1.5 items-center`}>
                <span className="text-xs tabular-nums text-faint">{year}</span>
                {MONTH_INITIALS.map((_, month) => {
                  const item = byMonth.get(`${year}-${month}`);
                  if (!item) return <span key={month} />;
                  return (
                    <div
                      key={month}
                      role="img"
                      aria-label={`${item.label}: ${item.count} ${item.count === 1 ? "book" : "books"} finished`}
                      title={`${item.label}: ${item.count} ${item.count === 1 ? "book" : "books"} finished`}
                      className={`aspect-square rounded-[4px] transition-transform hover:scale-125 ${LEVELS[Math.min(item.count, LEVELS.length - 1)]}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center gap-1.5 text-[11px] text-faint" aria-hidden="true">
            <span>Less</span>
            {LEVELS.map(level => (
              <span key={level} className={`h-2.5 w-2.5 rounded-[3px] ${level}`} />
            ))}
            <span>More</span>
          </div>
        </div>
      )}
    </div>
  )
}
