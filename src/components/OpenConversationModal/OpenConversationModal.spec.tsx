import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import OpenConversationModal from '@/components/OpenConversationModal/OpenConversationModal'
import { clearUsersCache } from '@/hooks/useUsers'
import { createConversation } from '@/services/conversations'
import { getUsers } from '@/services/users'
import type { Conversation } from '@/types/conversation'
import type { User } from '@/types/user'

jest.mock('@/services/conversations', () => ({
  createConversation: jest.fn(),
}))

jest.mock('@/services/users', () => ({
  getUsers: jest.fn(),
}))

const users: User[] = [
  { id: 1, nickname: 'Thibaut', token: 'xxxx' },
  { id: 4, nickname: 'Elodie', token: 'xxxx' },
  { id: 5, nickname: 'Camille', token: 'xxxx' },
]

const conversations: Conversation[] = [
  {
    id: 3,
    recipientId: 1,
    recipientNickname: 'Thibaut',
    senderId: 4,
    senderNickname: 'Elodie',
    lastMessageTimestamp: 1625648667,
  },
]

function renderModal() {
  const onOpen = jest.fn().mockResolvedValue(undefined)
  const onClose = jest.fn()
  render(
    <OpenConversationModal
      userId={1}
      conversations={conversations}
      onOpen={onOpen}
      onClose={onClose}
    />,
  )
  return { onOpen, onClose }
}

describe('OpenConversationModal', () => {
  beforeEach(() => {
    jest.resetAllMocks()
    clearUsersCache()
    jest.mocked(getUsers).mockResolvedValue(users)
  })

  it('should show the loader then all the users except the logged one', async () => {
    renderModal()

    expect(screen.getByRole('status')).toBeInTheDocument()

    expect(await screen.findByRole('button', { name: 'Elodie' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Camille' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Thibaut' })).not.toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('should open the existing conversation without creating a new one', async () => {
    const { onOpen } = renderModal()

    fireEvent.click(await screen.findByRole('button', { name: 'Elodie' }))

    await waitFor(() => expect(onOpen).toHaveBeenCalledWith(3))
    expect(createConversation).not.toHaveBeenCalled()
  })

  it('should create the conversation then open it when there is none', async () => {
    jest.mocked(createConversation).mockResolvedValue({ id: 4 })
    const { onOpen } = renderModal()

    fireEvent.click(await screen.findByRole('button', { name: 'Camille' }))

    await waitFor(() => expect(onOpen).toHaveBeenCalledWith(4))
    expect(createConversation).toHaveBeenCalledWith(1, 5)
  })

  it('should be busy and stay open until the conversation is opened', async () => {
    let resolveOpen = () => {}
    const { onOpen, onClose } = renderModal()
    onOpen.mockReturnValue(new Promise<void>((resolve) => (resolveOpen = resolve)))
    const elodie = await screen.findByRole('button', { name: 'Elodie' })
    const camille = screen.getByRole('button', { name: 'Camille' })

    fireEvent.click(elodie)

    expect(elodie).toHaveAttribute('aria-busy', 'true')
    expect(elodie.querySelector('.loader')).toBeInTheDocument()
    expect(camille).toHaveAttribute('aria-disabled', 'true')

    fireEvent.click(camille)
    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }))
    expect(createConversation).not.toHaveBeenCalled()
    expect(onOpen).toHaveBeenCalledTimes(1)
    expect(onClose).not.toHaveBeenCalled()

    await act(async () => resolveOpen())
    expect(elodie).toHaveAttribute('aria-busy', 'false')
  })

  it('should show an error and allow to try again when the creation fails', async () => {
    jest
      .mocked(createConversation)
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({ id: 4 })
    const { onOpen } = renderModal()
    const camille = await screen.findByRole('button', { name: 'Camille' })

    fireEvent.click(camille)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      "La conversation n'a pas pu être créée.",
    )
    expect(onOpen).not.toHaveBeenCalled()
    await waitFor(() => expect(camille).toHaveAttribute('aria-disabled', 'false'))

    fireEvent.click(camille)

    await waitFor(() => expect(onOpen).toHaveBeenCalledWith(4))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('should reload the users on retry and keep the focus in the modal', async () => {
    jest.mocked(getUsers).mockRejectedValueOnce(new Error('Network error'))
    renderModal()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Impossible de charger les utilisateurs.',
    )

    const retryButton = screen.getByRole('button', { name: 'Réessayer' })
    retryButton.focus()
    fireEvent.click(retryButton)

    expect(await screen.findByRole('button', { name: 'Camille' })).toBeInTheDocument()
    expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement)
  })

  it('should move the focus between the users with the arrow keys', async () => {
    renderModal()
    const elodie = await screen.findByRole('button', { name: 'Elodie' })
    const camille = screen.getByRole('button', { name: 'Camille' })
    elodie.focus()

    fireEvent.keyDown(elodie, { key: 'ArrowUp' })
    expect(elodie).toHaveFocus()

    fireEvent.keyDown(elodie, { key: 'ArrowDown' })
    expect(camille).toHaveFocus()

    fireEvent.keyDown(camille, { key: 'ArrowDown' })
    expect(camille).toHaveFocus()

    fireEvent.keyDown(camille, { key: 'ArrowUp' })
    expect(elodie).toHaveFocus()
  })

  it('should close without opening a conversation', async () => {
    const { onOpen, onClose } = renderModal()
    await screen.findByRole('button', { name: 'Camille' })

    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onOpen).not.toHaveBeenCalled()
  })
})
