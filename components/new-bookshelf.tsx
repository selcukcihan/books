import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion"
import { Bookshelf } from "../core/model"
import BooksChart from "./books-chart"
import { SearchableBooks } from "./searchable-books"
import NowReading from "./now-reading"
import Link from "next/link"

export function NewBookshelf({ bookshelf }: { bookshelf: Bookshelf }) {
  return (
    <div className="min-h-screen bg-canvas text-ink antialiased">
      <header className="sticky top-0 z-40 h-14 border-b border-line bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-5xl items-center justify-between px-4 md:px-6">
          <a href="#top" className="flex items-center gap-2.5 text-sm font-medium text-ink">
            <BookshelfIcon className="h-4 w-4 fill-current" />
            My bookshelf
          </a>
          <Link
            href="https://github.com/selcukcihan/books"
            target="_blank"
            className="text-xs text-muted transition-colors hover:text-ink"
            prefetch={false}
          >
            GitHub
          </Link>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-5xl px-4 pb-20 md:px-6">
        <section className="pb-14 pt-16 md:pb-20 md:pt-24">
          <p className="mb-4 text-sm font-medium text-accent">Reading log</p>
          <h1 className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight text-ink md:text-6xl">
            {bookshelf.overview}
          </h1>
        </section>

        <section aria-label="Reading progress" className="mb-16">
          <Accordion type="single" collapsible defaultValue="reading-progress">
            <AccordionItem value="reading-progress" className="border-y border-line">
              <AccordionTrigger className="py-4 text-sm font-medium text-ink hover:no-underline">
                {bookshelf.title}
              </AccordionTrigger>
              <AccordionContent className="pb-6 pt-1">
                <div className="rounded-xl border border-line bg-surface p-5 md:p-6">
                  <BooksChart bookshelf={bookshelf} />
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </section>

        <div className="mb-16">
          <NowReading books={bookshelf.current} />
        </div>

        <SearchableBooks archive={bookshelf.archive} />
      </main>

      <footer className="mx-auto flex w-full max-w-5xl items-center justify-between border-t border-line px-4 py-6 text-xs text-faint md:px-6">
        <p>&copy; {`${new Date().getFullYear()}`} Selçuk Cihan</p>
        <Link
          href="https://github.com/selcukcihan/books"
          target="_blank"
          className="transition-colors hover:text-ink"
          prefetch={false}
        >
          View source on GitHub
        </Link>
      </footer>
    </div>
  )
}

function BookshelfIcon(props: any) {
  return (
    <svg {...props} viewBox="0 0 64 64" aria-hidden="true"><g id="Glyph"><path d="M32,35.002h6v-28H32Zm2-26h2v2H34Zm0,4h2v20H34Z"/><rect x="24" y="9.00195" width="6" height="12"/><polygon points="40 35.002 43.781 35.002 40 16.1 40 35.002"/><polygon points="50.58 29.002 49.38 23.002 43.419 23.002 44.619 29.002 50.58 29.002"/><rect x="24" y="23.00195" width="6" height="6"/><polygon points="46.181 7.002 40.22 7.002 43.02 21.002 48.98 21.002 46.181 7.002"/><rect x="18" y="7.00195" width="4" height="28"/><rect x="8" y="43.00195" width="2" height="14"/><rect x="54" y="43.00195" width="2" height="14"/><rect x="4" y="37.00195" width="56" height="4"/><rect x="14" y="9.00195" width="2" height="26"/><polygon points="51.78 35.002 50.98 31.002 45.019 31.002 45.819 35.002 51.78 35.002"/><rect x="24" y="31.00195" width="6" height="4"/></g></svg>
  )
}
