import { fireEvent, render, screen, within } from '@testing-library/react'
import ConversationList from '@/components/ConversationList/ConversationList'
import type { Conversation } from '@/types/conversation'

const conversations: Conversation[] = [
  {
    id: 1,
    recipientId: 2,
    recipientNickname: 'Jeremie',
    senderId: 1,
    senderNickname: 'Thibaut',
    lastMessageTimestamp: 1625659200,
  },
  {
    id: 2,
    recipientId: 3,
    recipientNickname: 'Patrick',
    senderId: 1,
    senderNickname: 'Thibaut',
    lastMessageTimestamp: 1640433600,
  },
]

function renderList(props: Partial<Parameters<typeof ConversationList>[0]> = {}) {
  render(
    <ConversationList
      conversations={conversations}
      userId={1}
      selectedConversationId={null}
      onSelect={jest.fn()}
      onDeleted={jest.fn()}
      {...props}
    />,
  )
}

describe('ConversationList', () => {
  it('should render an empty state when there is no conversation', () => {
    renderList({ conversations: [] })

    expect(screen.getByText('Aucune conversation.')).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('should render each conversation in its own list item', () => {
    renderList()

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(within(items[0]).getByText('Jeremie')).toBeInTheDocument()
    expect(within(items[1]).getByText('Patrick')).toBeInTheDocument()
  })

  it('should mark only the selected conversation as current', () => {
    renderList({ selectedConversationId: 2 })

    expect(screen.getByRole('button', { name: /^Patrick/ })).toHaveAttribute('aria-current', 'true')
    expect(screen.getByRole('button', { name: /^Jeremie/ })).not.toHaveAttribute('aria-current')
  })

  it('should focus the next conversation name on ArrowDown, from the name or the delete button', () => {
    renderList()
    const jeremie = screen.getByRole('button', { name: /^Jeremie/ })
    const patrick = screen.getByRole('button', { name: /^Patrick/ })
    const deleteJeremie = screen.getByRole('button', {
      name: 'Supprimer la conversation avec Jeremie',
    })

    jeremie.focus()
    fireEvent.keyDown(jeremie, { key: 'ArrowDown' })
    expect(patrick).toHaveFocus()

    deleteJeremie.focus()
    fireEvent.keyDown(deleteJeremie, { key: 'ArrowDown' })
    expect(patrick).toHaveFocus()
  })

  it('should focus the previous conversation name on ArrowUp, from the name or the delete button', () => {
    renderList()
    const jeremie = screen.getByRole('button', { name: /^Jeremie/ })
    const patrick = screen.getByRole('button', { name: /^Patrick/ })
    const deletePatrick = screen.getByRole('button', {
      name: 'Supprimer la conversation avec Patrick',
    })

    patrick.focus()
    fireEvent.keyDown(patrick, { key: 'ArrowUp' })
    expect(jeremie).toHaveFocus()

    deletePatrick.focus()
    fireEvent.keyDown(deletePatrick, { key: 'ArrowUp' })
    expect(jeremie).toHaveFocus()
  })

  it('should keep the focus at the edges of the list', () => {
    renderList()
    const jeremie = screen.getByRole('button', { name: /^Jeremie/ })
    const patrick = screen.getByRole('button', { name: /^Patrick/ })

    jeremie.focus()
    fireEvent.keyDown(jeremie, { key: 'ArrowUp' })
    expect(jeremie).toHaveFocus()

    patrick.focus()
    fireEvent.keyDown(patrick, { key: 'ArrowDown' })
    expect(patrick).toHaveFocus()
  })

  it('should focus the closed conversation when the selection is cleared', () => {
    const props = {
      conversations,
      userId: 1,
      onSelect: jest.fn(),
      onDeleted: jest.fn(),
    }
    const { rerender } = render(<ConversationList {...props} selectedConversationId={2} />)

    rerender(<ConversationList {...props} selectedConversationId={null} />)

    expect(screen.getByRole('button', { name: /^Patrick/ })).toHaveFocus()
  })

  it('should not move the focus when switching to another conversation', () => {
    const props = {
      conversations,
      userId: 1,
      onSelect: jest.fn(),
      onDeleted: jest.fn(),
    }
    const { rerender } = render(<ConversationList {...props} selectedConversationId={2} />)

    rerender(<ConversationList {...props} selectedConversationId={1} />)

    expect(document.body).toHaveFocus()
  })

  it('should open the confirmation modal of the clicked conversation and close it on cancel', () => {
    const onDeleted = jest.fn()
    renderList({ onDeleted })
    const deletePatrick = screen.getByRole('button', {
      name: 'Supprimer la conversation avec Patrick',
    })
    deletePatrick.focus()

    fireEvent.click(deletePatrick)
    expect(screen.getByRole('dialog')).toHaveTextContent('Patrick')

    fireEvent.click(screen.getByRole('button', { name: 'Annuler' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(deletePatrick).toHaveFocus()
    expect(onDeleted).not.toHaveBeenCalled()
  })
})
