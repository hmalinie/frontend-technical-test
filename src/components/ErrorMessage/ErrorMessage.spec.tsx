import { fireEvent, render, screen } from '@testing-library/react'
import ErrorMessage from '@/components/ErrorMessage/ErrorMessage'

describe('ErrorMessage', () => {
  it('should announce the message', () => {
    render(<ErrorMessage message="Une erreur est survenue." onRetry={jest.fn()} />)

    expect(screen.getByRole('alert')).toHaveTextContent('Une erreur est survenue.')
  })

  it('should call onRetry when the retry button is clicked', () => {
    const onRetry = jest.fn()
    render(<ErrorMessage message="Une erreur est survenue." onRetry={onRetry} />)

    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }))

    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})
