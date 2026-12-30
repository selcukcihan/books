"use client";

import { useMemo } from "react";
import { Book } from "../core/model";
import BookCard from "./book-card";
import { FILTERS, SORTS, useLibrary } from "./library-state";

export const SearchableBooks = () => {
  const { archive, visible, query, filter, sort, hasActiveFilters, reset } = useLibrary();

  const groups = useMemo(() => {
    if (sort !== "newest") return [{ year: null, books: visible }];
    const byYear = new Map<number, Book[]>();
    for (const book of visible) {
      const year = book.end.getUTCFullYear();
      byYear.set(year, [...(byYear.get(year) ?? []), book]);
    }
    return Array.from(byYear, ([year, books]) => ({ year, books }));
  }, [visible, sort]);

  const filterLabel = FILTERS.find((option) => option.value === filter)?.label;
  const sortLabel = SORTS.find((option) => option.value === sort)?.label;

  return (
    <section aria-labelledby="library-title">
      <h2 id="library-title" className="sr-only">
        Library
      </h2>

      {hasActiveFilters && (
        <div className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
          <span className="tabular-nums text-faint">
            {`Showing ${visible.length} of ${archive.length}`}
          </span>
          {query && (
            <>
              <span className="text-faint">·</span>
              <span>{`Search “${query}”`}</span>
            </>
          )}
          {filter !== "all" && (
            <>
              <span className="text-faint">·</span>
              <span>{filterLabel}</span>
            </>
          )}
          {sort !== "newest" && (
            <>
              <span className="text-faint">·</span>
              <span>{sortLabel}</span>
            </>
          )}
          <button
            type="button"
            onClick={reset}
            className="font-medium underline-offset-4 transition-colors hover:text-ink hover:underline"
          >
            Clear
          </button>
        </div>
      )}

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="text-sm text-muted">No books match these filters.</p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={reset}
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
