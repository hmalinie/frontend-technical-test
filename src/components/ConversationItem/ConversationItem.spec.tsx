import { fireEvent, render, screen } from '@testing-library/react'
import ConversationItem from '@/components/ConversationItem/ConversationItem'
import type { Conversation } from '@/types/conversation'

const conversation: Conversation = {
  id: 1,
  recipientId: 2,
  recipientNickname: 'Jeremie',
  senderId: 1,
  senderNickname: 'Thibaut',
  lastMessageTimestamp: 1625659200,
}

function renderItem(props: Partial<Parameters<typeof ConversationItem>[0]> = {}) {
  const onSelect = jest.fn()
  const onDelete = jest.fn()
  const { container } = render(
    <ConversationItem
      conversation={conversation}
      userId={1}
      isSelected={false}
      isDeleting={false}
      onSelect={onSelect}
      onDelete={onDelete}
      {...props}
    />,
  )
  return {
    onSelect,
    onDelete,
    item: container.firstChild as HTMLElement,
    selectButton: screen.getByRole('button', { name: /^Jeremie/ }),
    deleteButton: screen.getByRole('button', { name: 'Supprimer la conversation avec Jeremie' }),
  }
}

describe('ConversationItem', () => {
  it('should render the interlocutor nickname and the formatted date', () => {
    const { selectButton } = renderItem()

    expect(selectButton).toHaveTextContent('Jeremie')
    expect(selectButton).toHaveTextContent(/Le 07\/07\/2021 à \d{2}:\d{2}$/)
  })

  it('should display the sender nickname when the user is the recipient', () => {
    render(
      <ConversationItem
        conversation={conversation}
        userId={2}
        isSelected={false}
        isDeleting={false}
        onSelect={jest.fn()}
        onDelete={jest.fn()}
      />,
    )

    expect(screen.getByText('Thibaut')).toBeInTheDocument()
    expect(screen.queryByText('Jeremie')).not.toBeInTheDocument()
  })

  it('should mark the selected conversation as current', () => {
    const { item, selectButton } = renderItem({ isSelected: true })

    expect(selectButton).toHaveAttribute('aria-current', 'true')
    expect(item).toHaveClass('selected')
  })

  it('should not mark a conversation that is not selected as current', () => {
    const { item, selectButton } = renderItem()

    expect(selectButton).not.toHaveAttribute('aria-current')
    expect(item).not.toHaveClass('selected')
  })

  it('should call onSelect when clicking a conversation that is not selected', () => {
    const { onSelect, selectButton } = renderItem()

    fireEvent.click(selectButton)

    expect(onSelect).toHaveBeenCalledWith(1)
  })

  it('should not call onSelect when clicking the selected conversation', () => {
    const { onSelect, selectButton } = renderItem({ isSelected: true })

    fireEvent.click(selectButton)

    expect(onSelect).not.toHaveBeenCalled()
  })

  it('should call onDelete without selecting when clicking the delete button', () => {
    const { onSelect, onDelete, deleteButton } = renderItem()

    fireEvent.click(deleteButton)

    expect(onDelete).toHaveBeenCalledWith(1)
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('should disable the delete button while a conversation is being deleted', () => {
    const { deleteButton } = renderItem({ isDeleting: true })

    expect(deleteButton).toBeDisabled()
  })
})
