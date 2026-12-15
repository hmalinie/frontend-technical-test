import { fireEvent, render, screen } from '@testing-library/react'
import Modal from '@/components/Modal/Modal'

describe('Modal', () => {
  it('should render the title and the content', () => {
    render(
      <Modal title="Mon titre" onClose={jest.fn()}>
        <p>Mon contenu</p>
      </Modal>,
    )

    expect(screen.getByRole('dialog', { name: 'Mon titre' })).toHaveTextContent('Mon contenu')
  })

  it('should render the footer only when provided', () => {
    const { rerender } = render(
      <Modal title="Mon titre" onClose={jest.fn()}>
        Mon contenu
      </Modal>,
    )
    const dialog = screen.getByRole('dialog')

    expect(dialog.querySelector('.footer')).not.toBeInTheDocument()

    rerender(
      <Modal title="Mon titre" footer={<button>Valider</button>} onClose={jest.fn()}>
        Mon contenu
      </Modal>,
    )

    expect(dialog.querySelector('.footer')).toContainElement(
      screen.getByRole('button', { name: 'Valider' }),
    )
  })

  it('should be 500px wide at most by default', () => {
    render(
      <Modal title="Mon titre" onClose={jest.fn()}>
        Mon contenu
      </Modal>,
    )

    expect(screen.getByRole('dialog')).toHaveStyle({ maxWidth: '500px' })
  })

  it('should accept a custom max width', () => {
    render(
      <Modal title="Mon titre" maxWidth={320} onClose={jest.fn()}>
        Mon contenu
      </Modal>,
    )

    expect(screen.getByRole('dialog')).toHaveStyle({ maxWidth: '320px' })
  })

  it('should call onClose when the close button is clicked', () => {
    const onClose = jest.fn()
    render(
      <Modal title="Mon titre" onClose={onClose}>
        Mon contenu
      </Modal>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('should call onClose on Escape without notifying the parent components', () => {
    const onClose = jest.fn()
    const onParentKeyDown = jest.fn()
    render(
      <div onKeyDown={onParentKeyDown}>
        <Modal title="Mon titre" onClose={onClose}>
          Mon contenu
        </Modal>
      </div>,
    )

    fireEvent.keyDown(screen.getByRole('button', { name: 'Fermer' }), { key: 'Escape' })

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onParentKeyDown).not.toHaveBeenCalled()
  })

  it('should call onClose when pressing the overlay but not the modal itself', () => {
    const onClose = jest.fn()
    render(
      <Modal title="Mon titre" onClose={onClose}>
        Mon contenu
      </Modal>,
    )
    const dialog = screen.getByRole('dialog')

    fireEvent.mouseDown(dialog)
    expect(onClose).not.toHaveBeenCalled()

    fireEvent.mouseDown(dialog.parentElement!)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('should focus the close button on open and restore the focus on close', () => {
    const trigger = document.createElement('button')
    document.body.appendChild(trigger)
    trigger.focus()

    const { unmount } = render(
      <Modal title="Mon titre" onClose={jest.fn()}>
        Mon contenu
      </Modal>,
    )
    expect(screen.getByRole('button', { name: 'Fermer' })).toHaveFocus()

    unmount()
    expect(trigger).toHaveFocus()
    trigger.remove()
  })

  it('should keep the focus inside the modal', () => {
    render(
      <Modal title="Mon titre" footer={<button>Valider</button>} onClose={jest.fn()}>
        Mon contenu
      </Modal>,
    )
    const lastButton = screen.getByRole('button', { name: 'Valider' })
    lastButton.focus()

    fireEvent.keyDown(lastButton, { key: 'Tab' })

    expect(screen.getByRole('button', { name: 'Fermer' })).toHaveFocus()
  })
})
