import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import "./globals.css";
import { Title } from "../core/meta";
import { bookshelf } from "../core/db";

const font = Inter({ subsets: ["latin"], variable: "--font-inter" });

const getBook = () =>
  bookshelf.current.length > 0 ? bookshelf.current[0] : bookshelf.archive[0];
const book = getBook();
const metaDescription =
  bookshelf.current.length > 0
    ? `I'm currently reading ${book.title} by ${book.author}`
    : `I've finished reading ${book.title} by ${book.author}`;

const images = [
  {
    url: `https://books.selcukcihan.com${book.cover}`,
    width: 360,
    height: 360,
    alt: metaDescription,
  },
];

export const metadata: Metadata = {
  title: Title,
  description: metaDescription,
  applicationName: Title,
  keywords: [
    "books",
    "reading",
    "bookshelf",
    "personal",
    "list",
    "notes",
    "ratings",
    "library",
    "bookworm",
    "booklover",
    "kindle",
    "goodreads",
    "bookclub",
    "bookstore",
    "bookshop",
    "bookcase",
    "bookstack",
    "bookshelfie",
    "bookstagram",
    "bookphotography",
    "bookcommunity",
    "bookaddict",
    "bookaholic",
    "booknerd",
    "bookgeek",
    "bookish",
    "bookdragon",
    "bookworms",
    "booklovers",
    "bookclubs",
    "bookstores",
    "bookshops",
    "bookcases",
    "bookstacks",
    "bookshelves",
    "bookstagrammer",
    "bookphotographer",
    "bookcommunitys",
    "bookaddicts",
    "bookaholics",
    "booknerds",
    "bookgeeks",
    "bookishs",
    "bookdragons",
  ],
  twitter: {
    card: "summary",
    title: Title,
    description: metaDescription,
    creator: "@scihan",
    site: "@scihan",
    images,
  },
  openGraph: {
    siteName: Title,
    title: Title,
    type: "website",
    url: "https://books.selcukcihan.com",
    description: metaDescription,
    images,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme");var d=t==="dark"||(t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);}catch(e){}})();`,
          }}
        />
      </head>
      <body className={`${font.variable} font-sans`}>
        {children}
        <script
          defer
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "e3a117714faf448e82922ae198035bbe"}'
        ></script>
      </body>
      <GoogleAnalytics gaId="G-2WV3LSMNPZ" />
    </html>
  );
}
