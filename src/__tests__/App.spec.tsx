import { render, screen } from '@testing-library/react'
import App from '@/pages'

jest.mock('next/router', () => ({
  useRouter: () => ({ query: {}, push: jest.fn() }),
}))

describe('App', () => {
  it('should render correctly App', () => {
    render(<App />)
    expect(screen.getByRole('banner')).toBeInTheDocument()
  })
})
