"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Bookshelf } from "../core/model";

const LEVELS = ["bg-elevated", "bg-accent/30", "bg-accent/60", "bg-accent"]

const MONTH_INITIALS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"]

const GRID = "grid grid-cols-[2.5rem_repeat(12,minmax(0,1fr))] gap-1.5"

const STORAGE_KEY = "reading-history-open";

export default function ReadingHistory({ bookshelf }: { bookshelf: Bookshelf }) {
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
  const shortSummary = `${bookCount} ${bookCount === 1 ? "book" : "books"} · ${averagePerMonth}/mo`

  const [open, setOpen] = useState(false)
  const [animate, setAnimate] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "true") {
        setOpen(true)
      }
    } catch {
      // Ignore storage failures (private mode, blocked storage).
    }

    // Enable transitions only after the initial (possibly open) state has painted,
    // so a saved-open panel does not animate in on load.
    let innerFrame = 0
    const outerFrame = requestAnimationFrame(() => {
      innerFrame = requestAnimationFrame(() => setAnimate(true))
    })
    return () => {
      cancelAnimationFrame(outerFrame)
      cancelAnimationFrame(innerFrame)
    }
  }, [])

  useEffect(() => {
    panelRef.current?.toggleAttribute("inert", !open)
  }, [open])

  const toggle = () => {
    const next = !open
    setOpen(next)
    try {
      localStorage.setItem(STORAGE_KEY, String(next))
    } catch {
      // Ignore storage failures (private mode, blocked storage).
    }
  }

  return (
    <section aria-labelledby="history-title" className="mb-14 max-w-[26rem]">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="reading-history-panel"
        className="group flex min-h-[44px] w-full items-center justify-between gap-2 rounded-md py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
      >
        <span
          id="history-title"
          className="text-sm font-medium text-muted transition-colors group-hover:text-ink"
        >
          Reading history
        </span>
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="whitespace-nowrap text-xs tabular-nums text-faint">
            {shortSummary}
          </span>
          <ChevronDown
            aria-hidden="true"
            className={`h-4 w-4 shrink-0 text-faint transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
          />
        </span>
      </button>

      <div
        id="reading-history-panel"
        ref={panelRef}
        aria-hidden={!open}
        className={`grid ${
          animate
            ? "transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none"
            : "transition-none"
        } ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden">
          <p className="mb-5 pt-1 text-xs leading-relaxed tabular-nums text-faint">{summary}</p>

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
      </div>
    </section>
  )
}
