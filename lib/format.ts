export const formatDate = (date: Date) =>
  date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })

export const formatType = (book: { kindle: boolean; audible?: boolean }) => {
  const parts = [book.kindle && "Kindle", book.audible && "Audible"].filter(Boolean)
  return parts.length > 0 ? parts.join(" · ") : "Print"
}

// Lets "ismail" match "İsmail" and "Ismail" match "ısmail" style spellings
export const normalizeText = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i")
    .toLowerCase()
