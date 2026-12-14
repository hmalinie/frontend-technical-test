import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import MessageForm from '@/components/MessageForm/MessageForm'

function renderForm(props: Partial<Parameters<typeof MessageForm>[0]> = {}) {
  const onSubmit = jest.fn().mockResolvedValue(true)
  render(<MessageForm isPending={false} onSubmit={onSubmit} {...props} />)

  return {
    onSubmit: (props.onSubmit as jest.Mock) ?? onSubmit,
    textarea: screen.getByRole('textbox', { name: 'Votre message' }) as HTMLTextAreaElement,
    button: screen.getByRole('button', { name: 'Envoyer' }),
  }
}

describe('MessageForm', () => {
  it('should render a labelled single-row textarea', () => {
    const { textarea } = renderForm()

    expect(textarea).toHaveAttribute('rows', '1')
  })

  it('should render an accessible icon-only send button', () => {
    const { button } = renderForm()

    expect(button).toHaveAttribute('type', 'submit')
  })

  it('should resize the textarea to its content height', () => {
    const { textarea } = renderForm()
    Object.defineProperty(textarea, 'scrollHeight', { configurable: true, value: 64 })

    fireEvent.change(textarea, { target: { value: 'Ligne 1\nLigne 2' } })

    expect(textarea.style.height).toBe('64px')
  })

  it('should submit the typed message then clear and shrink the textarea', async () => {
    const { onSubmit, textarea, button } = renderForm()
    Object.defineProperty(textarea, 'scrollHeight', { configurable: true, value: 64 })
    fireEvent.change(textarea, { target: { value: 'Bonjour' } })

    fireEvent.click(button)

    expect(onSubmit).toHaveBeenCalledWith('Bonjour')
    await waitFor(() => expect(textarea).toHaveValue(''))
    expect(textarea.style.height).toBe('')
  })

  it('should keep the typed message when sending fails', async () => {
    const onSubmit = jest.fn().mockResolvedValue(false)
    const { textarea, button } = renderForm({ onSubmit })
    fireEvent.change(textarea, { target: { value: 'Bonjour' } })

    fireEvent.click(button)

    await waitFor(() => expect(onSubmit).toHaveBeenCalled())
    expect(textarea).toHaveValue('Bonjour')
  })

  it('should disable the send button while a message is being sent', () => {
    const { textarea, button } = renderForm({ isPending: true })
    fireEvent.change(textarea, { target: { value: 'Bonjour' } })

    expect(button).toBeDisabled()
  })

  it('should disable the send button while the message is empty or blank', () => {
    const { textarea, button } = renderForm()

    expect(button).toBeDisabled()

    fireEvent.change(textarea, { target: { value: '   \n ' } })
    expect(button).toBeDisabled()

    fireEvent.change(textarea, { target: { value: 'Bonjour' } })
    expect(button).toBeEnabled()
  })

  it('should not submit an empty message when pressing Enter', () => {
    const { onSubmit, textarea } = renderForm()

    fireEvent.keyDown(textarea, { key: 'Enter' })

    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('should submit the message when pressing Enter', async () => {
    const { onSubmit, textarea } = renderForm()
    fireEvent.change(textarea, { target: { value: 'Bonjour' } })

    fireEvent.keyDown(textarea, { key: 'Enter' })

    expect(onSubmit).toHaveBeenCalledWith('Bonjour')
    await waitFor(() => expect(textarea).toHaveValue(''))
  })

  it('should not submit the message when pressing Shift+Enter', () => {
    const { onSubmit, textarea } = renderForm()
    fireEvent.change(textarea, { target: { value: 'Bonjour' } })

    const isNotPrevented = fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: true })

    expect(onSubmit).not.toHaveBeenCalled()
    expect(isNotPrevented).toBe(true)
  })

  it('should not submit the message when pressing Enter while a message is being sent', () => {
    const { onSubmit, textarea } = renderForm({ isPending: true })
    fireEvent.change(textarea, { target: { value: 'Bonjour' } })

    fireEvent.keyDown(textarea, { key: 'Enter' })

    expect(onSubmit).not.toHaveBeenCalled()
  })
})
