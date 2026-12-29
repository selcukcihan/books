'use client'

import { ResponsiveBar, BarTooltipProps } from "@nivo/bar"
import { Bookshelf, ChartDatum } from "../core/model"

const TONES = ["#4793AF", "#3F8199", "#367085", "#2E5F70", "#264E5C"]

const getColor = (datum: { value: number | null }) => {
  const index = Math.min(Math.max((datum.value ?? 1) - 1, 0), TONES.length - 1)
  return TONES[index]
}

// Whole-number ticks, at most 4 steps above zero
const getTicks = (peak: number) => {
  const top = Math.max(peak, 1)
  const step = Math.ceil(top / 4)
  return Array.from({ length: Math.ceil(top / step) + 1 }, (_, i) => i * step)
}

const Tooltip = ({ data }: BarTooltipProps<ChartDatum>) => (
  <div className="rounded-md bg-gray-900 px-3 py-2 text-xs text-white shadow-lg">
    <div className="font-semibold">{data.label}</div>
    <div>{`${data.count} ${data.count === 1 ? "book" : "books"} finished`}</div>
  </div>
)

export default function BooksChart({ bookshelf, className }: { bookshelf: Bookshelf; className?: string }) {
  const peak = bookshelf.chartData.reduce((acc, item) => Math.max(acc, item.count), 0)
  const ticks = getTicks(peak)
  return (
    <div className={className}>
      <ResponsiveBar<ChartDatum>
        data={bookshelf.chartData}
        keys={["count"]}
        indexBy="name"
        maxValue={ticks[ticks.length - 1]}
        margin={{ top: 12, right: 8, bottom: 40, left: 32 }}
        padding={0.35}
        colors={getColor}
        colorBy="indexValue"
        axisBottom={{
          tickSize: 0,
          tickPadding: 12,
        }}
        axisLeft={{
          tickSize: 0,
          tickValues: ticks,
          tickPadding: 12,
        }}
        gridYValues={ticks}
        theme={{
          labels: {
            text: {
              fontSize: 12,
              fontWeight: 600,
            },
          },
          grid: {
            line: {
              stroke: "#f3f4f6",
            },
          },
        }}
        tooltip={Tooltip}
        enableLabel
        label={({ value }) => (value ? `${value}` : "")}
        labelSkipHeight={16}
        labelTextColor="#ffffff"
        ariaLabel="Books finished per month, last 12 months"
        barAriaLabel={({ indexValue, value }) => `${indexValue}: ${value} books finished`}
      />
    </div>
  )
}
