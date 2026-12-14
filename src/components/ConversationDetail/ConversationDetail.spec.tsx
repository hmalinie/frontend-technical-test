import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import ConversationDetail from '@/components/ConversationDetail/ConversationDetail'
import { clearMessagesCache } from '@/hooks/useMessages'
import { createMessage, getMessages } from '@/services/messages'
import type { Conversation } from '@/types/conversation'
import type { Message } from '@/types/message'

jest.mock('@/services/messages', () => ({
  getMessages: jest.fn(),
  createMessage: jest.fn(),
}))

const conversation: Conversation = {
  id: 1,
  recipientId: 2,
  recipientNickname: 'Jeremie',
  senderId: 1,
  senderNickname: 'Thibaut',
  lastMessageTimestamp: 1625637849,
}

const messages: Message[] = [
  { id: 1, conversationId: 1, authorId: 1, timestamp: 1625637849, body: 'Premier message' },
  { id: 2, conversationId: 1, authorId: 2, timestamp: 1625637867, body: 'Second message' },
]

describe('ConversationDetail', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    clearMessagesCache()
    jest.mocked(getMessages).mockResolvedValue(messages)
  })

  it('should render the recipient nickname as title', async () => {
    render(<ConversationDetail conversation={conversation} userId={1} onClose={jest.fn()} />)

    expect(screen.getByRole('heading', { name: 'Jeremie' })).toBeInTheDocument()
    await screen.findByText('Premier message')
  })

  it('should render the sender nickname as title when the user is the recipient', async () => {
    render(<ConversationDetail conversation={conversation} userId={2} onClose={jest.fn()} />)

    expect(screen.getByRole('heading', { name: 'Thibaut' })).toBeInTheDocument()
    await screen.findByText('Premier message')
  })

  it('should not move the focus when nothing was focused, like on page load', async () => {
    render(<ConversationDetail conversation={conversation} userId={1} onClose={jest.fn()} />)

    expect(screen.getByRole('button', { name: 'Fermer la conversation' })).not.toHaveFocus()
    await screen.findByText('Premier message')
  })

  it('should focus the close button when a conversation is opened by the user', async () => {
    const trigger = document.createElement('button')
    document.body.appendChild(trigger)
    trigger.focus()

    const { rerender } = render(
      <ConversationDetail conversation={conversation} userId={1} onClose={jest.fn()} />,
    )
    const closeButton = screen.getByRole('button', { name: 'Fermer la conversation' })

    expect(closeButton).toHaveFocus()

    trigger.focus()
    rerender(
      <ConversationDetail
        conversation={{ ...conversation, id: 2 }}
        userId={1}
        onClose={jest.fn()}
      />,
    )

    expect(closeButton).toHaveFocus()
    await screen.findByText('Premier message')
    trigger.remove()
  })

  it('should keep the focus inside the conversation', async () => {
    render(<ConversationDetail conversation={conversation} userId={1} onClose={jest.fn()} />)
    await screen.findByText('Premier message')
    const textarea = screen.getByRole('textbox', { name: 'Votre message' })
    textarea.focus()

    fireEvent.keyDown(textarea, { key: 'Tab' })

    expect(screen.getByRole('button', { name: 'Fermer la conversation' })).toHaveFocus()
  })

  it('should call onClose when pressing Escape inside the conversation', async () => {
    const onClose = jest.fn()
    render(<ConversationDetail conversation={conversation} userId={1} onClose={onClose} />)
    await screen.findByText('Premier message')

    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Votre message' }), { key: 'Escape' })

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('should call onClose when the close button is clicked', async () => {
    const onClose = jest.fn()
    render(<ConversationDetail conversation={conversation} userId={1} onClose={onClose} />)

    fireEvent.click(screen.getByRole('button', { name: 'Fermer la conversation' }))

    expect(onClose).toHaveBeenCalledTimes(1)
    await screen.findByText('Premier message')
  })

  it('should show a loader then the messages of the conversation', async () => {
    render(<ConversationDetail conversation={conversation} userId={1} onClose={jest.fn()} />)

    expect(screen.getByRole('status')).toBeInTheDocument()

    const items = await screen.findAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('Premier message')
    expect(items[1]).toHaveTextContent('Second message')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(getMessages).toHaveBeenCalledWith(1)
  })

  it('should show an error message then reload the messages on retry', async () => {
    jest.mocked(getMessages).mockRejectedValueOnce(new Error('Network error'))
    render(<ConversationDetail conversation={conversation} userId={1} onClose={jest.fn()} />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Impossible de charger les messages.',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }))

    expect(await screen.findByText('Premier message')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('should send the message then reload the messages', async () => {
    const newMessage: Message = {
      id: 3,
      conversationId: 1,
      authorId: 1,
      timestamp: 1625637900,
      body: 'Nouveau message',
    }
    jest.mocked(createMessage).mockResolvedValue({ id: 3 })
    render(<ConversationDetail conversation={conversation} userId={1} onClose={jest.fn()} />)
    await screen.findByText('Premier message')
    jest.mocked(getMessages).mockResolvedValue([...messages, newMessage])

    fireEvent.change(screen.getByRole('textbox', { name: 'Votre message' }), {
      target: { value: 'Nouveau message' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Envoyer' }))

    expect(await screen.findByText('Nouveau message')).toBeInTheDocument()
    expect(createMessage).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ authorId: 1, body: 'Nouveau message' }),
    )
    expect(getMessages).toHaveBeenCalledTimes(2)
  })

  it('should show an error and keep the message when sending fails', async () => {
    jest.mocked(createMessage).mockRejectedValueOnce(new Error('Network error'))
    render(<ConversationDetail conversation={conversation} userId={1} onClose={jest.fn()} />)
    await screen.findByText('Premier message')
    const textarea = screen.getByRole('textbox', { name: 'Votre message' })

    fireEvent.change(textarea, { target: { value: 'Nouveau message' } })
    fireEvent.click(screen.getByRole('button', { name: 'Envoyer' }))

    expect(await screen.findByRole('alert')).toHaveTextContent("Le message n'a pas pu être envoyé.")
    expect(textarea).toHaveValue('Nouveau message')
    expect(getMessages).toHaveBeenCalledTimes(1)
  })

  it('should hide the send error once a message is sent', async () => {
    jest
      .mocked(createMessage)
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({ id: 3 })
    render(<ConversationDetail conversation={conversation} userId={1} onClose={jest.fn()} />)
    await screen.findByText('Premier message')

    fireEvent.change(screen.getByRole('textbox', { name: 'Votre message' }), {
      target: { value: 'Nouveau message' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Envoyer' }))
    await screen.findByRole('alert')

    fireEvent.click(screen.getByRole('button', { name: 'Envoyer' }))

    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
  })
})
