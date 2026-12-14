import { render, screen } from '@testing-library/react'
import MessageItem from '@/components/MessageItem/MessageItem'
import type { Message } from '@/types/message'

const message: Message = {
  id: 1,
  conversationId: 1,
  authorId: 2,
  timestamp: 1625659200,
  body: 'Bonjour',
}

describe('MessageItem', () => {
  it('should render the body and the formatted date', () => {
    render(<MessageItem message={message} userId={1} />)

    expect(screen.getByText('Bonjour')).toBeInTheDocument()
    expect(screen.getByText(/^Le 07\/07\/2021 à \d{2}:\d{2}$/)).toBeInTheDocument()
  })

  it('should keep the line breaks of a multiline body', () => {
    const multilineMessage = { ...message, body: 'Bonjour\nÇa va ?' }
    render(<MessageItem message={multilineMessage} userId={1} />)

    const body = screen.getByText(
      (_, element) => element?.tagName === 'P' && element.textContent === 'Bonjour\nÇa va ?',
    )
    expect(body).toHaveClass('bubble')
  })

  it('should not mark a message from the other person as own', () => {
    const { container } = render(<MessageItem message={message} userId={1} />)

    expect(container.firstChild).not.toHaveClass('own')
  })

  it('should mark a message from the logged user as own', () => {
    const { container } = render(<MessageItem message={message} userId={2} />)

    expect(container.firstChild).toHaveClass('own')
  })
})
