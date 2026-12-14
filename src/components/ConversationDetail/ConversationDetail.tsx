import { useEffect, useId, useRef } from 'react'
import type { KeyboardEvent, ReactElement } from 'react'
import { ArrowLeft, CircleAlert, X } from 'lucide-react'
import type { Conversation } from '@/types/conversation'
import type { User } from '@/types/user'
import { useMessages } from '@/hooks/useMessages'
import { useSendMessage } from '@/hooks/useSendMessage'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { getInterlocutorNickname } from '@/utils/conversation'
import Loader from '@/components/Loader/Loader'
import ErrorMessage from '@/components/ErrorMessage/ErrorMessage'
import MessageList from '@/components/MessageList/MessageList'
import MessageForm from '@/components/MessageForm/MessageForm'
import styles from './ConversationDetail.module.scss'

type Props = {
  conversation: Conversation
  userId: User['id']
  onClose: () => void
}

export default function ConversationDetail({ conversation, userId, onClose }: Props): ReactElement {
  const { data: messages, isLoading, error: messagesError, refetch } = useMessages(conversation.id)
  const {
    sendMessage,
    isPending,
    error: sendMessageError,
  } = useSendMessage(conversation.id, userId)
  const titleId = useId()
  const containerRef = useRef<HTMLElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useFocusTrap(containerRef)

  useEffect(() => {
    if (document.activeElement === document.body) return
    closeButtonRef.current?.focus()
  }, [conversation.id])

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape' && !event.nativeEvent.isComposing) onClose()
  }

  async function handleSubmit(body: string) {
    const isSent = await sendMessage(body)
    if (isSent) refetch()
    return isSent
  }

  return (
    <section
      ref={containerRef}
      className={styles.container}
      aria-labelledby={titleId}
      onKeyDown={handleKeyDown}
    >
      <header className={styles.header}>
        <h2 id={titleId}>{getInterlocutorNickname(conversation, userId)}</h2>
        <button
          ref={closeButtonRef}
          type="button"
          className={styles.closeButton}
          aria-label="Fermer la conversation"
          onClick={onClose}
        >
          <ArrowLeft className={styles.mobileIcon} size={24} aria-hidden />
          <X className={styles.desktopIcon} size={24} aria-hidden />
        </button>
      </header>

      <div className={styles.content}>
        {isLoading && (
          <div className={styles.status}>
            <Loader />
          </div>
        )}
        {!isLoading && messagesError && (
          <div className={styles.status}>
            <ErrorMessage message="Impossible de charger les messages." onRetry={refetch} />
          </div>
        )}
        {!isLoading && !messagesError && <MessageList messages={messages} userId={userId} />}
      </div>

      <div className={styles.footer}>
        {sendMessageError && (
          <p role="alert" className={styles.sendMessageError}>
            <CircleAlert size={16} aria-hidden />
            Le message n&apos;a pas pu être envoyé.
          </p>
        )}
        <MessageForm isPending={isPending} onSubmit={handleSubmit} />
      </div>
    </section>
  )
}
