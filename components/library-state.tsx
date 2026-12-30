"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { Book } from "../core/model";
import { normalizeText } from "../lib/format";

export type Filter = "all" | "print" | "kindle" | "audible";
export type Sort = "newest" | "rating" | "title";

export const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "print", label: "Print" },
  { value: "kindle", label: "Kindle" },
  { value: "audible", label: "Audible" },
];

export const SORTS: { value: Sort; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "rating", label: "Highest rated" },
  { value: "title", label: "Title A–Z" },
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

interface LibraryState {
  archive: Book[];
  query: string;
  setQuery: (value: string) => void;
  filter: Filter;
  setFilter: (value: Filter) => void;
  sort: Sort;
  setSort: (value: Sort) => void;
  counts: Record<Filter, number>;
  visible: Book[];
  hasActiveFilters: boolean;
  reset: () => void;
}

const LibraryContext = createContext<LibraryState | null>(null);

export function LibraryProvider({ archive, children }: { archive: Book[]; children: ReactNode }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("newest");

  const searched = useMemo(() => {
    const needle = normalizeText(query.trim());
    return archive.filter(
      (book) => !needle || normalizeText(`${book.title} ${book.author}`).includes(needle)
    );
  }, [archive, query]);

  const counts = useMemo<Record<Filter, number>>(
    () => ({
      all: searched.length,
      print: searched.filter((book) => matchesFilter(book, "print")).length,
      kindle: searched.filter((book) => matchesFilter(book, "kindle")).length,
      audible: searched.filter((book) => matchesFilter(book, "audible")).length,
    }),
    [searched]
  );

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

  const reset = () => {
    setQuery("");
    setFilter("all");
    setSort("newest");
  };

  return (
    <LibraryContext.Provider
      value={{
        archive,
        query,
        setQuery,
        filter,
        setFilter,
        sort,
        setSort,
        counts,
        visible,
        hasActiveFilters: query !== "" || filter !== "all" || sort !== "newest",
        reset,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary() {
  const context = useContext(LibraryContext);
  if (!context) throw new Error("useLibrary must be used within LibraryProvider");
  return context;
}
