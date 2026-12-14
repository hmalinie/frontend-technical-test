import type { ReactElement } from 'react'
import { LoaderCircle } from 'lucide-react'
import styles from './Loader.module.scss'

export default function Loader(): ReactElement {
  return (
    <div role="status" className={styles.loader}>
      <LoaderCircle className={styles.icon} size={32} aria-hidden />
      <span className="sr-only">Chargement...</span>
    </div>
  )
}
