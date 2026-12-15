import type { KeyboardEvent } from 'react'

export function handleListArrowKeys(event: KeyboardEvent<HTMLUListElement>): void {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return

  const items = Array.from(event.currentTarget.children)
  const index = items.findIndex((item) => item.contains(event.target as Node))
  const target = items[index + (event.key === 'ArrowDown' ? 1 : -1)]
  const button = target?.querySelector('button')
  if (!button) return

  event.preventDefault()
  button.focus()
}
