import { render, screen } from '@testing-library/react'
import MessageList from '@/components/MessageList/MessageList'
import type { Message } from '@/types/message'

const messages: Message[] = [
  { id: 1, conversationId: 1, authorId: 1, timestamp: 1625637849, body: 'Premier message' },
  { id: 2, conversationId: 1, authorId: 2, timestamp: 1625637867, body: 'Second message' },
]

describe('MessageList', () => {
  it('should render an empty state when there is no message', () => {
    render(<MessageList messages={[]} userId={1} />)

    expect(screen.getByText('Aucun message pour le moment.')).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('should render the messages in order', () => {
    render(<MessageList messages={messages} userId={1} />)

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('Premier message')
    expect(items[1]).toHaveTextContent('Second message')
  })

  it('should scroll to the last message on render and whenever the messages are reloaded', () => {
    jest.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(500)
    const { container, rerender } = render(<MessageList messages={messages} userId={1} />)
    const scrollContainer = container.firstChild as HTMLElement

    expect(scrollContainer.scrollTop).toBe(500)

    scrollContainer.scrollTop = 0
    rerender(<MessageList messages={[...messages]} userId={1} />)

    expect(scrollContainer.scrollTop).toBe(500)
    jest.restoreAllMocks()
  })

  it('should not scroll when re-rendered with the same messages', () => {
    jest.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(500)
    const { container, rerender } = render(<MessageList messages={messages} userId={1} />)
    const scrollContainer = container.firstChild as HTMLElement

    scrollContainer.scrollTop = 100
    rerender(<MessageList messages={messages} userId={1} />)

    expect(scrollContainer.scrollTop).toBe(100)
    jest.restoreAllMocks()
  })
})
