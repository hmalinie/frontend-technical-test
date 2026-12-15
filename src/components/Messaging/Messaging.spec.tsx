import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { useRouter } from 'next/router'
import Messaging from '@/components/Messaging/Messaging'
import { createConversation, deleteConversation, getConversations } from '@/services/conversations'
import type { Conversation } from '@/types/conversation'

jest.mock('next/router', () => ({
  useRouter: jest.fn(),
}))

jest.mock('@/services/conversations', () => ({
  getConversations: jest.fn(),
  createConversation: jest.fn(),
  deleteConversation: jest.fn(),
}))

jest.mock('@/services/users', () => ({
  getUsers: jest.fn().mockResolvedValue([
    { id: 1, nickname: 'Thibaut', token: 'xxxx' },
    { id: 2, nickname: 'Jeremie', token: 'xxxx' },
    { id: 5, nickname: 'Camille', token: 'xxxx' },
  ]),
}))

jest.mock('@/services/messages', () => ({
  getMessages: jest.fn().mockResolvedValue([]),
}))

const conversations: Conversation[] = [
  {
    id: 1,
    recipientId: 2,
    recipientNickname: 'Jeremie',
    senderId: 1,
    senderNickname: 'Thibaut',
    lastMessageTimestamp: 1625637849,
  },
  {
    id: 2,
    recipientId: 3,
    recipientNickname: 'Patrick',
    senderId: 1,
    senderNickname: 'Thibaut',
    lastMessageTimestamp: 1620284667,
  },
]

function mockQuery(query: Record<string, string>) {
  const push = jest.fn()
  const replace = jest.fn()
  jest.mocked(useRouter).mockReturnValue({ query, push, replace } as never)
  return { push, replace }
}

describe('Messaging', () => {
  beforeEach(() => {
    jest.mocked(getConversations).mockResolvedValue(conversations)
  })

  it('should render the conversation list', async () => {
    mockQuery({})
    render(<Messaging userId={1} />)

    expect(await screen.findByRole('button', { name: /^Jeremie/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Patrick/ })).toBeInTheDocument()
  })

  it('should not invite to select a conversation when there is none', async () => {
    jest.mocked(getConversations).mockResolvedValue([])
    mockQuery({})
    render(<Messaging userId={1} />)

    expect(await screen.findByText('Aucune conversation.')).toBeInTheDocument()
    expect(screen.queryByText('Sélectionnez une conversation.')).not.toBeInTheDocument()
  })

  it('should show the list on mobile when no conversation is selected', async () => {
    mockQuery({})
    const { container } = render(<Messaging userId={1} />)

    await screen.findByRole('button', { name: /^Jeremie/ })

    expect(container.querySelector('.grid')).not.toHaveClass('hasDetail')
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
    expect(screen.getByText('Sélectionnez une conversation.')).toBeInTheDocument()
  })

  it('should show the detail on mobile when a conversation is selected', async () => {
    mockQuery({ conversation: '1' })
    const { container } = render(<Messaging userId={1} />)

    expect(await screen.findByRole('heading', { name: 'Jeremie' })).toBeInTheDocument()
    expect(container.querySelector('.grid')).toHaveClass('hasDetail')
  })

  it.each(['999', 'abc'])(
    'should silently remove an unknown conversation "%s" from the url',
    async (conversation) => {
      const { replace } = mockQuery({ conversation, other: 'kept' })
      render(<Messaging userId={1} />)

      await screen.findByRole('button', { name: /^Jeremie/ })

      expect(replace).toHaveBeenCalledWith({ query: { other: 'kept' } }, undefined, {
        shallow: true,
      })
    },
  )

  it('should keep a known conversation in the url', async () => {
    const { replace } = mockQuery({ conversation: '1' })
    render(<Messaging userId={1} />)

    await screen.findByRole('heading', { name: 'Jeremie' })

    expect(replace).not.toHaveBeenCalled()
  })

  it('should not touch the url while the conversations are loading', () => {
    const { replace } = mockQuery({ conversation: '999' })
    jest.mocked(getConversations).mockReturnValue(new Promise(() => {}))
    render(<Messaging userId={1} />)

    expect(replace).not.toHaveBeenCalled()
  })

  it('should show the loader while loading', () => {
    mockQuery({})
    jest.mocked(getConversations).mockReturnValue(new Promise(() => {}))
    const { container } = render(<Messaging userId={1} />)

    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(container.querySelector('.grid')).not.toBeInTheDocument()
  })

  it('should show the error and reload on retry', async () => {
    mockQuery({})
    jest.mocked(getConversations).mockRejectedValueOnce(new Error('Network error'))
    const { container } = render(<Messaging userId={1} />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Impossible de charger les conversations.',
    )
    expect(container.querySelector('.grid')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }))

    expect(await screen.findByRole('button', { name: /^Jeremie/ })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('should delete a conversation once confirmed then reload the list without the loader', async () => {
    mockQuery({})
    jest.mocked(deleteConversation).mockResolvedValue(undefined)
    render(<Messaging userId={1} />)
    await screen.findByRole('button', { name: /^Jeremie/ })
    jest.mocked(getConversations).mockResolvedValue([conversations[1]])

    fireEvent.click(screen.getByRole('button', { name: 'Supprimer la conversation avec Jeremie' }))
    expect(deleteConversation).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Valider' }))

    await waitFor(() =>
      expect(screen.queryByRole('button', { name: /^Jeremie/ })).not.toBeInTheDocument(),
    )
    expect(deleteConversation).toHaveBeenCalledWith(1)
    expect(screen.getByRole('button', { name: /^Patrick/ })).toHaveFocus()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('should select the existing conversation without reloading the list', async () => {
    const { push } = mockQuery({})
    render(<Messaging userId={1} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Nouvelle conversation' }))
    jest.mocked(getConversations).mockClear()

    const dialog = screen.getByRole('dialog', { name: 'Nouvelle conversation' })
    fireEvent.click(await within(dialog).findByRole('button', { name: 'Jeremie' }))

    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    expect(push).toHaveBeenCalledWith({ query: { conversation: 1 } }, undefined, { shallow: true })
    expect(getConversations).not.toHaveBeenCalled()
  })

  it('should create a conversation, reload the list then select it', async () => {
    const { push } = mockQuery({})
    jest.mocked(getConversations).mockResolvedValue([])
    jest.mocked(createConversation).mockResolvedValue({ id: 4 })
    render(<Messaging userId={1} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Nouvelle conversation' }))
    jest
      .mocked(getConversations)
      .mockResolvedValue([
        { ...conversations[0], id: 4, recipientId: 5, recipientNickname: 'Camille' },
      ])

    const dialog = screen.getByRole('dialog', { name: 'Nouvelle conversation' })
    fireEvent.click(await within(dialog).findByRole('button', { name: 'Camille' }))

    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    expect(createConversation).toHaveBeenCalledWith(1, 5)
    expect(screen.getByRole('button', { name: /^Camille/ })).toBeInTheDocument()
    expect(push).toHaveBeenCalledWith({ query: { conversation: 4 } }, undefined, { shallow: true })
  })
})
