import { useRef } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { useFocusTrap } from '@/hooks/useFocusTrap'

function Trap({ isEnabled }: { isEnabled?: () => boolean }) {
  const containerRef = useRef<HTMLDivElement>(null)
  useFocusTrap(containerRef, isEnabled)

  return (
    <>
      <div ref={containerRef} tabIndex={-1} data-testid="container">
        <button>Premier</button>
        <button>Milieu</button>
        <button>Dernier</button>
        <button disabled>Désactivé</button>
      </div>
      <button>Dehors</button>
    </>
  )
}

describe('useFocusTrap', () => {
  it('should move the focus from the last focusable element to the first on Tab', () => {
    render(<Trap />)
    const last = screen.getByRole('button', { name: 'Dernier' })
    last.focus()

    fireEvent.keyDown(last, { key: 'Tab' })

    expect(screen.getByRole('button', { name: 'Premier' })).toHaveFocus()
  })

  it('should move the focus from the first focusable element to the last on Shift+Tab', () => {
    render(<Trap />)
    const first = screen.getByRole('button', { name: 'Premier' })
    first.focus()

    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true })

    expect(screen.getByRole('button', { name: 'Dernier' })).toHaveFocus()
  })

  it('should move the focus from the container itself to the last focusable element on Shift+Tab', () => {
    render(<Trap />)
    const container = screen.getByTestId('container')
    container.focus()

    fireEvent.keyDown(container, { key: 'Tab', shiftKey: true })

    expect(screen.getByRole('button', { name: 'Dernier' })).toHaveFocus()
  })

  it('should let the browser handle Tab inside the container', () => {
    render(<Trap />)
    const middle = screen.getByRole('button', { name: 'Milieu' })
    middle.focus()

    const isNotPrevented = fireEvent.keyDown(middle, { key: 'Tab' })

    expect(isNotPrevented).toBe(true)
    expect(middle).toHaveFocus()
  })

  it('should not trap the focus when disabled', () => {
    render(<Trap isEnabled={() => false} />)
    const last = screen.getByRole('button', { name: 'Dernier' })
    last.focus()

    const isNotPrevented = fireEvent.keyDown(last, { key: 'Tab' })

    expect(isNotPrevented).toBe(true)
    expect(last).toHaveFocus()
  })
})
