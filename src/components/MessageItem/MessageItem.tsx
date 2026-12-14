import type { ReactElement } from 'react'
import type { Message } from '@/types/message'
import type { User } from '@/types/user'
import { formatTimestamp, timestampToDate } from '@/utils/date'
import styles from './MessageItem.module.scss'

type Props = {
  message: Message
  userId: User['id']
}

export default function MessageItem({ message, userId }: Props): ReactElement {
  const isOwn = message.authorId === userId

  return (
    <div className={[styles.message, isOwn && styles.own].filter(Boolean).join(' ')}>
      <p className={styles.bubble}>{message.body}</p>
      <time className={styles.date} dateTime={timestampToDate(message.timestamp).toISOString()}>
        {formatTimestamp(message.timestamp)}
      </time>
    </div>
  )
}
