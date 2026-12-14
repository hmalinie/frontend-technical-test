import type { ReactElement } from 'react'
import styles from './ErrorMessage.module.scss'

type Props = {
  message: string
  onRetry: () => void
}

export default function ErrorMessage({ message, onRetry }: Props): ReactElement {
  return (
    <div className={styles.container}>
      <p role="alert" className={styles.message}>
        {message}
      </p>
      <button type="button" className="link" onClick={onRetry}>
        Réessayer
      </button>
    </div>
  )
}
