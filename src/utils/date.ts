const dateFormatter = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short' })
const timeFormatter = new Intl.DateTimeFormat('fr-FR', { timeStyle: 'short' })

export function timestampToDate(timestamp: number): Date {
  return new Date(timestamp * 1000)
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export function formatTimestamp(timestamp: number): string {
  const date = timestampToDate(timestamp)
  const time = timeFormatter.format(date)
  const today = new Date()
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1)

  if (isSameDay(date, today)) return `Aujourd'hui à ${time}`
  if (isSameDay(date, yesterday)) return `Hier à ${time}`
  return `Le ${dateFormatter.format(date)} à ${time}`
}
