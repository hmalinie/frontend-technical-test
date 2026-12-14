import { useId, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent, KeyboardEvent, ReactElement } from 'react'
import { SendHorizontal } from 'lucide-react'
import styles from './MessageForm.module.scss'

type Props = {
  isPending: boolean
  onSubmit: (body: string) => Promise<boolean>
}

export default function MessageForm({ isPending, onSubmit }: Props): ReactElement {
  const textareaId = useId()
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [body, setBody] = useState('')

  function resizeTextarea() {
    const textarea = textareaRef.current
    if (!textarea) return

    textarea.style.height = 'auto'
    const borders = textarea.offsetHeight - textarea.clientHeight
    textarea.style.height = `${textarea.scrollHeight + borders}px`
  }

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setBody(event.target.value)
    resizeTextarea()
  }

  const isDisabled = isPending || !body.trim()

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return

    event.preventDefault()
    if (!isDisabled) event.currentTarget.form?.requestSubmit()
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const isSent = await onSubmit(body)
    if (!isSent) return

    setBody('')
    if (textareaRef.current) textareaRef.current.style.height = ''
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label htmlFor={textareaId} className="sr-only">
        Votre message
      </label>
      <textarea
        ref={textareaRef}
        id={textareaId}
        className={styles.textarea}
        rows={1}
        placeholder="Écrire un message…"
        value={body}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
      />
      <button type="submit" className={styles.button} aria-label="Envoyer" disabled={isDisabled}>
        <SendHorizontal size={20} aria-hidden />
      </button>
    </form>
  )
}
