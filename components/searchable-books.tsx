"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Book, Bookshelf } from "../core/model";
import BookCard from "./book-card";
import { ReadingHistoryPanel, ReadingHistoryToggle, useReadingHistory } from "./reading-history";
import { normalizeText } from "../lib/format";

type Filter = "all" | "print" | "kindle" | "audible";
type Sort = "newest" | "rating" | "title";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "print", label: "Print" },
  { value: "kindle", label: "Kindle" },
  { value: "audible", label: "Audible" },
];

const matchesFilter = (book: Book, filter: Filter) => {
  switch (filter) {
    case "print":
      return !book.kindle && !book.audible;
    case "kindle":
      return book.kindle;
    case "audible":
      return book.audible;
    default:
      return true;
  }
};

export const SearchableBooks = ({ bookshelf }: { bookshelf: Bookshelf }) => {
  const archive = bookshelf.archive;
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("newest");
  const searchRef = useRef<HTMLInputElement>(null);
  const history = useReadingHistory();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const isTyping = ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable;
      if (event.key === "/" && !isTyping) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const searched = useMemo(() => {
    const needle = normalizeText(query.trim());
    return archive.filter(
      (book) => !needle || normalizeText(`${book.title} ${book.author}`).includes(needle)
    );
  }, [archive, query]);

  const counts: Record<Filter, number> = {
    all: searched.length,
    print: searched.filter((book) => matchesFilter(book, "print")).length,
    kindle: searched.filter((book) => matchesFilter(book, "kindle")).length,
    audible: searched.filter((book) => matchesFilter(book, "audible")).length,
  };

  const visible = useMemo(() => {
    const filtered = searched.filter((book) => matchesFilter(book, filter));
    switch (sort) {
      case "rating":
        return [...filtered].sort((a, b) => b.rating - a.rating || b.end.getTime() - a.end.getTime());
      case "title":
        return [...filtered].sort((a, b) => a.title.localeCompare(b.title, "tr"));
      default:
        return [...filtered].sort((a, b) => b.end.getTime() - a.end.getTime());
    }
  }, [searched, filter, sort]);

  const groups = useMemo(() => {
    if (sort !== "newest") return [{ year: null, books: visible }];
    const byYear = new Map<number, Book[]>();
    for (const book of visible) {
      const year = book.end.getUTCFullYear();
      byYear.set(year, [...(byYear.get(year) ?? []), book]);
    }
    return Array.from(byYear, ([year, books]) => ({ year, books }));
  }, [visible, sort]);

  const hasActiveFilters = query !== "" || filter !== "all";
  const clearFilters = () => {
    setQuery("");
    setFilter("all");
  };

  return (
    <section aria-labelledby="library-title">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <h2 id="library-title" className="text-sm font-medium text-muted">
            Library
          </h2>
          <span className="text-sm tabular-nums text-faint">{visible.length}</span>
        </div>
        <ReadingHistoryToggle open={history.open} onToggle={history.toggle} />
      </div>

      <ReadingHistoryPanel
        bookshelf={bookshelf}
        open={history.open}
        animate={history.animate}
        panelRef={history.panelRef}
      />

      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div role="group" aria-label="Filter by format" className="grid w-full grid-cols-4 rounded-lg border border-line bg-surface p-0.5 md:inline-flex md:w-auto">
          {FILTERS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={filter === option.value}
              onClick={() => setFilter(option.value)}
              className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === option.value ? "bg-elevated text-ink shadow-sm" : "text-muted hover:text-ink"
              }`}
            >
              {option.label}
              <span className="tabular-nums text-faint">{counts[option.value]}</span>
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1 md:w-56 md:flex-none">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 fill-none stroke-faint"
              strokeWidth={2}
              strokeLinecap="round"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setQuery("");
                  event.currentTarget.blur();
                }
              }}
              placeholder="Search books"
              aria-label="Search books by title or author"
              className="h-9 w-full rounded-lg border border-line bg-surface pl-8 pr-9 text-sm text-ink placeholder:text-faint outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/25"
            />
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-line px-1.5 text-[11px] text-faint">
              /
            </kbd>
          </div>
          <div className="relative">
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as Sort)}
              aria-label="Sort books"
              className="h-9 appearance-none rounded-lg border border-line bg-surface pl-3 pr-8 text-sm text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/25"
            >
              <option value="newest">Newest first</option>
              <option value="rating">Highest rated</option>
              <option value="title">Title A–Z</option>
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
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="text-sm text-muted">No books match these filters.</p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-md border border-line px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-elevated"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div>
          {groups.map((group) => {
            const average = group.books.reduce((sum, book) => sum + book.rating, 0) / group.books.length;
            return (
              <div key={group.year ?? "all"}>
                {group.year !== null && (
                  <div className="sticky top-14 z-10 flex items-baseline justify-between border-b border-line bg-canvas/85 py-2.5 backdrop-blur-md">
                    <h3 className="text-sm font-semibold tabular-nums text-ink">{group.year}</h3>
                    <p className="text-xs tabular-nums text-faint">
                      {`${group.books.length} ${group.books.length === 1 ? "book" : "books"} · avg ${average.toFixed(1)} / 5`}
                    </p>
                  </div>
                )}
                <ul className="grid grid-cols-1 gap-3 pb-6 pt-4 sm:grid-cols-2 lg:grid-cols-3">
                  {group.books.map((book) => (
                    <BookCard key={`${book.title}-${book.end.getTime()}`} book={book} />
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
