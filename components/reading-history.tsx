import { Bookshelf } from "../core/model"

const LEVELS = ["bg-elevated", "bg-accent/30", "bg-accent/60", "bg-accent"]

const MONTH_INITIALS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"]

const GRID = "grid grid-cols-[2.5rem_repeat(12,minmax(0,1fr))] gap-1.5"

export default function ReadingHistory({ bookshelf }: { bookshelf: Bookshelf }) {
  const data = bookshelf.chartData
  const years = Array.from(new Set(data.map(item => item.year)))
  const byMonth = new Map(data.map(item => [`${item.year}-${item.month}`, item]))
  const busiest = data.reduce((best, item) => (item.count > best.count ? item : best), data[0])
  const summary = [
    `${bookshelf.archive.length} books since ${data[0].label}`,
    `${bookshelf.averagePerMonth.toFixed(1)} a month`,
    busiest.count > 0 ? `best month ${busiest.label} (${busiest.count})` : null,
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <section aria-labelledby="history-title" className="mt-16 border-t border-line pt-8">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="history-title" className="text-sm font-medium text-muted">
          Reading history
        </h2>
        <p className="text-xs tabular-nums text-faint">{summary}</p>
      </div>

      <div className="max-w-[26rem]">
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
    </section>
  )
}
