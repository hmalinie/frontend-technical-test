import { act, fireEvent, render, screen } from '@testing-library/react'
import Header from '@/components/Header/Header'
import { clearUsersCache } from '@/hooks/useUsers'
import { getUsers } from '@/services/users'

jest.mock('@/services/users', () => ({
  getUsers: jest.fn(),
}))

describe('Header', () => {
  beforeEach(() => {
    clearUsersCache()
    jest.mocked(getUsers).mockResolvedValue([
      { id: 1, nickname: 'Thibaut', token: 'xxxx' },
      { id: 2, nickname: 'Jeremie', token: 'xxxx' },
    ])
  })

  it('should render the logo', async () => {
    await act(async () => render(<Header loggedUserId={1} onUserChange={jest.fn()} />))

    expect(screen.getByRole('img', { name: 'Leboncoin Frontend Team' })).toBeInTheDocument()
  })

  it('should select the logged user among all the users', async () => {
    render(<Header loggedUserId={2} onUserChange={jest.fn()} />)

    expect(await screen.findByRole('combobox', { name: 'Utilisateur connecté' })).toHaveValue('2')
    expect(screen.getByRole('option', { name: 'Thibaut' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Jeremie', selected: true })).toBeInTheDocument()
  })

  it('should notify when another user is selected', async () => {
    const onUserChange = jest.fn()
    render(<Header loggedUserId={1} onUserChange={onUserChange} />)

    fireEvent.change(await screen.findByRole('combobox'), { target: { value: '2' } })

    expect(onUserChange).toHaveBeenCalledWith(2)
  })

  it('should not show the select while the logged user is unknown', async () => {
    await act(async () => render(<Header loggedUserId={null} onUserChange={jest.fn()} />))

    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  it('should not show the select when the users cannot be loaded', async () => {
    jest.mocked(getUsers).mockRejectedValue(new Error('Network error'))
    await act(async () => render(<Header loggedUserId={1} onUserChange={jest.fn()} />))

    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })
})
