import { act, fireEvent, render, screen } from '@testing-library/react'
import { useRouter } from 'next/router'
import App from '@/pages'
import { getConversations } from '@/services/conversations'

jest.mock('next/router', () => ({
  useRouter: jest.fn(),
}))

jest.mock('@/services/conversations', () => ({
  getConversations: jest.fn().mockResolvedValue([]),
}))

jest.mock('@/services/users', () => ({
  getUsers: jest.fn().mockResolvedValue([
    { id: 1, nickname: 'Thibaut', token: 'xxxx' },
    { id: 2, nickname: 'Jeremie', token: 'xxxx' },
  ]),
}))

function mockRouter(query: Record<string, string>, isReady = true) {
  const push = jest.fn()
  const replace = jest.fn()
  jest.mocked(useRouter).mockReturnValue({ query, isReady, push, replace } as never)
  return { push, replace }
}

describe('App', () => {
  beforeEach(() => {
    jest.mocked(getConversations).mockClear()
  })

  it.each<Record<string, string>>([{}, { user: 'abc' }])(
    'should add the default user to the url when there is no valid one in %p',
    async (query) => {
      const { replace } = mockRouter({ ...query, conversation: '3' })
      render(<App />)
      await act(async () => {})

      expect(replace).toHaveBeenCalledWith({ query: { user: 1, conversation: '3' } }, undefined, {
        shallow: true,
      })
      expect(getConversations).not.toHaveBeenCalled()
    },
  )

  it('should log in the user of the url', async () => {
    const { replace } = mockRouter({ user: '2' })
    render(<App />)

    expect(await screen.findByRole('combobox')).toHaveValue('2')
    expect(getConversations).toHaveBeenCalledTimes(1)
    expect(getConversations).toHaveBeenCalledWith(2)
    expect(replace).not.toHaveBeenCalled()
  })

  it('should wait for the url to be known', async () => {
    const { replace } = mockRouter({}, false)
    const { rerender } = render(<App />)
    await act(async () => {})
    expect(getConversations).not.toHaveBeenCalled()
    expect(replace).not.toHaveBeenCalled()

    mockRouter({ user: '2' })
    rerender(<App />)

    expect(await screen.findByRole('combobox')).toHaveValue('2')
    expect(getConversations).toHaveBeenCalledTimes(1)
    expect(getConversations).toHaveBeenCalledWith(2)
  })

  it('should change the user in the url and close the conversation', async () => {
    const { push } = mockRouter({ user: '1', conversation: '3' })
    const { rerender } = render(<App />)

    fireEvent.change(await screen.findByRole('combobox'), { target: { value: '2' } })
    expect(push).toHaveBeenCalledWith({ query: { user: 2 } }, undefined, { shallow: true })

    mockRouter({ user: '2' })
    rerender(<App />)

    expect(await screen.findByText('Aucune conversation.')).toBeInTheDocument()
    expect(getConversations).toHaveBeenLastCalledWith(2)
  })
})
