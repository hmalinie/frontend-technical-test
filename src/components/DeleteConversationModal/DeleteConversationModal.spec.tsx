import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import DeleteConversationModal from '@/components/DeleteConversationModal/DeleteConversationModal'
import { deleteConversation } from '@/services/conversations'
import type { Conversation } from '@/types/conversation'

jest.mock('@/services/conversations', () => ({
  deleteConversation: jest.fn(),
}))

const conversation: Conversation = {
  id: 1,
  recipientId: 2,
  recipientNickname: 'Jeremie',
  senderId: 1,
  senderNickname: 'Thibaut',
  lastMessageTimestamp: 1625659200,
}

function renderModal() {
  const onClose = jest.fn()
  const onDeleted = jest.fn()
  render(
    <DeleteConversationModal
      conversation={conversation}
      userId={1}
      onClose={onClose}
      onDeleted={onDeleted}
    />,
  )
  return {
    onClose,
    onDeleted,
    cancelButton: screen.getByRole('button', { name: 'Annuler' }),
    confirmButton: screen.getByRole('button', { name: 'Valider' }),
  }
}

describe('DeleteConversationModal', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should ask for a confirmation with the interlocutor nickname', () => {
    renderModal()

    expect(screen.getByRole('dialog', { name: 'Supprimer la conversation' })).toHaveTextContent(
      'Voulez-vous vraiment supprimer la conversation avec Jeremie ?',
    )
  })

  it('should close without deleting on cancel', () => {
    const { onClose, onDeleted, cancelButton } = renderModal()

    fireEvent.click(cancelButton)

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(deleteConversation).not.toHaveBeenCalled()
    expect(onDeleted).not.toHaveBeenCalled()
  })

  it('should show a loader and stay open while deleting, then close', async () => {
    let resolveRequest = () => {}
    jest.mocked(deleteConversation).mockReturnValue(
      new Promise<void>((resolve) => {
        resolveRequest = resolve
      }) as never,
    )
    const { onClose, onDeleted, cancelButton, confirmButton } = renderModal()

    fireEvent.click(confirmButton)

    expect(confirmButton).toHaveAttribute('aria-busy', 'true')
    expect(confirmButton.querySelector('.loader')).toBeInTheDocument()

    fireEvent.click(confirmButton)
    fireEvent.click(cancelButton)
    expect(deleteConversation).toHaveBeenCalledTimes(1)
    expect(deleteConversation).toHaveBeenCalledWith(1)
    expect(onClose).not.toHaveBeenCalled()

    resolveRequest()

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(onDeleted).toHaveBeenCalledTimes(1)
  })

  it('should show an error and stay open when the deletion fails', async () => {
    jest.mocked(deleteConversation).mockRejectedValueOnce(new Error('Network error'))
    const { onClose, onDeleted, confirmButton } = renderModal()

    fireEvent.click(confirmButton)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      "La conversation n'a pas pu être supprimée.",
    )
    expect(confirmButton).toHaveAttribute('aria-busy', 'false')
    expect(onClose).not.toHaveBeenCalled()
    expect(onDeleted).not.toHaveBeenCalled()
  })
})
