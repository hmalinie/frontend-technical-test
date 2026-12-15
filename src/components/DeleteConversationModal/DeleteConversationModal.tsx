import type { ReactElement } from 'react'
import { CircleAlert, LoaderCircle } from 'lucide-react'
import type { Conversation } from '@/types/conversation'
import type { User } from '@/types/user'
import { useDeleteConversation } from '@/hooks/useDeleteConversation'
import { getInterlocutorNickname } from '@/utils/conversation'
import Modal from '@/components/Modal/Modal'
import styles from './DeleteConversationModal.module.scss'

type Props = {
  conversation: Conversation
  userId: User['id']
  onClose: () => void
  onDeleted: () => void
}

export default function DeleteConversationModal({
  conversation,
  userId,
  onClose,
  onDeleted,
}: Props): ReactElement {
  const { deleteConversation, isPending, error } = useDeleteConversation()

  function handleClose() {
    if (!isPending) onClose()
  }

  async function handleConfirm() {
    const isDeleted = await deleteConversation(conversation.id)
    if (!isDeleted) return

    onDeleted()
    onClose()
  }

  return (
    <Modal
      title="Supprimer la conversation"
      onClose={handleClose}
      footer={
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancelButton}
            aria-disabled={isPending}
            onClick={handleClose}
          >
            Annuler
          </button>
          <button
            type="button"
            className={styles.confirmButton}
            aria-disabled={isPending}
            aria-busy={isPending}
            onClick={handleConfirm}
          >
            {isPending && <LoaderCircle className={styles.loader} size={20} aria-hidden />}
            {!isPending && 'Valider'}
          </button>
        </div>
      }
    >
      <p>
        Voulez-vous vraiment supprimer la conversation avec{' '}
        {getInterlocutorNickname(conversation, userId)}&nbsp;?
      </p>
      {error && (
        <p role="alert" className={styles.error}>
          <CircleAlert size={16} aria-hidden />
          La conversation n&apos;a pas pu être supprimée.
        </p>
      )}
    </Modal>
  )
}
