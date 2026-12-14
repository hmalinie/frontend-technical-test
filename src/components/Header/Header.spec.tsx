import { render, screen } from '@testing-library/react'
import Header from '@/components/Header/Header'

describe('Header', () => {
  it('should render the logo', () => {
    render(<Header />)
    expect(screen.getByRole('img', { name: 'Leboncoin Frontend Team' })).toBeInTheDocument()
  })
})
