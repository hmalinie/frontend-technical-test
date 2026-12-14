import { render, screen } from '@testing-library/react'
import Loader from '@/components/Loader/Loader'

describe('Loader', () => {
  it('should render an accessible loading status', () => {
    render(<Loader />)

    expect(screen.getByRole('status')).toHaveTextContent('Chargement...')
  })
})
