import { useLayoutEffect, useRef } from 'react'
import type { ReactElement } from 'react'
import type { Message } from '@/types/message'
import type { User } from '@/types/user'
import MessageItem from '@/components/MessageItem/MessageItem'
import styles from './MessageList.module.scss'

type Props = {
  messages: Message[]
  userId: User['id']
}

export default function MessageList({ messages, userId }: Props): ReactElement {
  const containerRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const container = containerRef.current
    if (container) container.scrollTop = container.scrollHeight
  }, [messages])

  return (
    <div ref={containerRef} className={styles.container}>
      {messages.length === 0 ? (
        <p className={styles.empty}>Aucun message pour le moment.</p>
      ) : (
        <ul className={styles.list}>
          {messages.map((message) => (
            <li key={message.id}>
              <MessageItem message={message} userId={userId} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
