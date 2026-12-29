import { Bookshelf } from "../core/model"

// Whole-number ticks, at most 4 steps above zero
const getTicks = (peak: number) => {
  const top = Math.max(peak, 1)
  const step = Math.ceil(top / 4)
  return Array.from({ length: Math.ceil(top / step) + 1 }, (_, i) => i * step)
}

const percent = (value: number, top: number) => `${(value / top) * 100}%`

export default function BooksChart({ bookshelf }: { bookshelf: Bookshelf }) {
  const data = bookshelf.chartData
  const peak = data.reduce((acc, item) => Math.max(acc, item.count), 0)
  const ticks = getTicks(peak)
  const top = ticks[ticks.length - 1]

  return (
    <div className="flex h-56 flex-col md:h-64">
      <div className="relative min-h-0 flex-1 pl-7">
        {ticks.map(tick => (
          <span
            key={tick}
            className="absolute left-0 w-5 -translate-y-1/2 text-right text-[11px] leading-none tabular-nums text-faint"
            style={{ bottom: percent(tick, top) }}
          >
            {tick}
          </span>
        ))}
        <div className="absolute bottom-0 left-7 right-0 top-0">
          {ticks.map(tick => (
            <div key={tick} className="absolute inset-x-0 border-t border-line" style={{ bottom: percent(tick, top) }} />
          ))}
          <div className="absolute inset-0 flex items-end gap-1.5 md:gap-3">
            {data.map(item => (
              <div key={item.label} className="group relative flex h-full min-w-0 flex-1 items-end justify-center">
                <div
                  className="w-full max-w-[2.5rem] rounded-t-[3px] bg-accent transition-[filter] group-hover:brightness-125"
                  style={{ height: percent(item.count, top) }}
                />
                {item.count > 0 && (
                  <span
                    className="absolute inset-x-0 text-center text-[11px] font-medium tabular-nums text-ink"
                    style={{ bottom: `calc(${percent(item.count, top)} + 4px)` }}
                  >
                    {item.count}
                  </span>
                )}
                <span
                  className="pointer-events-none absolute left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-line bg-elevated px-2.5 py-1.5 text-xs text-ink shadow-lg group-hover:block"
                  style={{ bottom: `calc(${percent(item.count, top)} + 26px)` }}
                >
                  <span className="block font-medium">{item.label}</span>
                  {`${item.count} ${item.count === 1 ? "book" : "books"} finished`}
                </span>
                <span className="sr-only">{`${item.label}: ${item.count} books finished`}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex h-6 items-center gap-1.5 pl-7 md:gap-3">
        {data.map(item => (
          <span key={item.label} className="flex-1 text-center text-[11px] whitespace-nowrap text-muted" aria-hidden="true">
            <span className="md:hidden">{item.label.charAt(0)}</span>
            <span className="hidden md:inline">{item.name}</span>
          </span>
        ))}
      </div>
    </div>
  )
}
