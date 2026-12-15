import { useRef, useState } from 'react'
import type { ReactElement } from 'react'
import { CircleAlert, LoaderCircle } from 'lucide-react'
import type { Conversation } from '@/types/conversation'
import type { User } from '@/types/user'
import { useCreateConversation } from '@/hooks/useCreateConversation'
import { useUsers } from '@/hooks/useUsers'
import { findConversationWith } from '@/utils/conversation'
import { handleListArrowKeys } from '@/utils/handleListArrowKeys'
import ErrorMessage from '@/components/ErrorMessage/ErrorMessage'
import Loader from '@/components/Loader/Loader'
import Modal from '@/components/Modal/Modal'
import styles from './OpenConversationModal.module.scss'

type Props = {
  userId: User['id']
  conversations: Conversation[]
  onOpen: (conversationId: Conversation['id']) => Promise<void>
  onClose: () => void
}

export default function OpenConversationModal({
  userId,
  conversations,
  onOpen,
  onClose,
}: Props): ReactElement {
  const { data: users, isLoading, error, refetch } = useUsers()
  const { createConversation, error: creationError } = useCreateConversation()
  const [openingUserId, setOpeningUserId] = useState<User['id'] | null>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  const isOpening = openingUserId !== null
  const interlocutors = users.filter(({ id }) => id !== userId)

  function handleClose() {
    if (!isOpening) onClose()
  }

  function handleRetry() {
    contentRef.current?.focus()
    refetch()
  }

  async function handleUserClick(recipientId: User['id']) {
    if (isOpening) return

    setOpeningUserId(recipientId)
    const conversation = findConversationWith(conversations, recipientId)
    const conversationId = conversation?.id ?? (await createConversation(userId, recipientId))
    if (conversationId !== null) await onOpen(conversationId)
    setOpeningUserId(null)
  }

  return (
    <Modal title="Nouvelle conversation" onClose={handleClose}>
      <div ref={contentRef} className={styles.content} tabIndex={-1}>
        {isLoading && <Loader />}
        {!isLoading && error && (
          <ErrorMessage message="Impossible de charger les utilisateurs." onRetry={handleRetry} />
        )}
        {!isLoading && !error && (
          <>
            {creationError && (
              <p role="alert" className={styles.error}>
                <CircleAlert size={16} aria-hidden />
                La conversation n&apos;a pas pu être créée.
              </p>
            )}
            <ul onKeyDown={handleListArrowKeys}>
              {interlocutors.map(({ id, nickname }) => (
                <li key={id}>
                  <button
                    type="button"
                    className={styles.user}
                    aria-disabled={isOpening}
                    aria-busy={openingUserId === id}
                    onClick={() => handleUserClick(id)}
                  >
                    <span className={styles.nickname}>{nickname}</span>
                    {openingUserId === id && (
                      <LoaderCircle className={styles.loader} size={20} aria-hidden />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </Modal>
  )
}
