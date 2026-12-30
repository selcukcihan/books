"use client";

import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { FILTERS, SORTS, useLibrary } from "./library-state";

export default function LibraryControls() {
  const { query, setQuery, filter, setFilter, sort, setSort, counts, hasActiveFilters, reset } = useLibrary();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping = target
        ? ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable
        : false;
      if (event.key === "/" && !isTyping) {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();

    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(current => !current)}
        aria-label="Search and filter books"
        title="Search and filter books"
        aria-expanded={open}
        aria-controls="library-controls-popover"
        aria-haspopup="dialog"
        className={`relative inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${
          open ? "bg-elevated text-ink" : "text-muted hover:bg-elevated hover:text-ink"
        }`}
      >
        <Search className="h-4 w-4" aria-hidden="true" />
        {hasActiveFilters && (
          <span
            aria-hidden="true"
            className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-accent ring-2 ring-canvas"
          />
        )}
      </button>

      {open && (
        <div
          id="library-controls-popover"
          role="dialog"
          aria-label="Search and filter books"
          className="absolute right-0 top-full z-50 mt-2 w-[calc(100vw_-_2rem)] rounded-xl border border-line bg-surface p-4 shadow-2xl shadow-black/20 md:w-[22rem]"
        >
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-faint"
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search books"
              aria-label="Search books by title or author"
              className="h-9 w-full rounded-lg border border-line bg-canvas pl-8 pr-3 text-base text-ink placeholder:text-faint outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/25 md:text-sm"
            />
          </div>

          <div className="mt-4">
            <p className="mb-2 text-[11px] font-medium tracking-wide text-faint">Format</p>
            <div
              role="group"
              aria-label="Filter by format"
              className="grid grid-cols-4 rounded-lg border border-line bg-surface p-0.5"
            >
              {FILTERS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={filter === option.value}
                  onClick={() => setFilter(option.value)}
                  className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
                    filter === option.value ? "bg-elevated text-ink shadow-sm" : "text-muted hover:text-ink"
                  }`}
                >
                  {option.label}
                  <span className="tabular-nums text-faint">{counts[option.value]}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="library-sort" className="mb-2 block text-[11px] font-medium tracking-wide text-faint">
              Sort
            </label>
            <div className="relative">
              <select
                id="library-sort"
                value={sort}
                onChange={(event) => setSort(event.target.value as typeof sort)}
                aria-label="Sort books"
                className="h-9 w-full appearance-none rounded-lg border border-line bg-canvas pl-3 pr-8 text-base text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/25 md:text-sm"
              >
                {SORTS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 fill-none stroke-faint"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </div>
          </div>

          {hasActiveFilters && (
            <div className="mt-4 flex justify-end border-t border-line pt-3">
              <button
                type="button"
                onClick={reset}
                className="text-xs font-medium text-muted transition-colors hover:text-ink"
              >
                Reset
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
