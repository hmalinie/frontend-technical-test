import type { ReactElement, Ref } from 'react'
import { Trash2 } from 'lucide-react'
import type { Conversation } from '@/types/conversation'
import type { User } from '@/types/user'
import { getInterlocutorNickname } from '@/utils/conversation'
import { formatTimestamp, timestampToDate } from '@/utils/date'
import styles from './ConversationItem.module.scss'

type Props = {
  conversation: Conversation
  userId: User['id']
  isSelected: boolean
  isDeleting: boolean
  selectButtonRef?: Ref<HTMLButtonElement>
  onSelect: (conversationId: Conversation['id']) => void
  onDelete: (conversationId: Conversation['id']) => void
}

export default function ConversationItem({
  conversation,
  userId,
  isSelected,
  isDeleting,
  selectButtonRef,
  onSelect,
  onDelete,
}: Props): ReactElement {
  const nickname = getInterlocutorNickname(conversation, userId)

  return (
    <div className={[styles.item, isSelected && styles.selected].filter(Boolean).join(' ')}>
      <button
        ref={selectButtonRef}
        type="button"
        className={styles.button}
        aria-current={isSelected || undefined}
        onClick={() => {
          if (!isSelected) onSelect(conversation.id)
        }}
      >
        <span className={styles.nickname}>{nickname}</span>
        <time
          className={styles.date}
          dateTime={timestampToDate(conversation.lastMessageTimestamp).toISOString()}
        >
          {formatTimestamp(conversation.lastMessageTimestamp)}
        </time>
      </button>
      <button
        type="button"
        className={styles.deleteButton}
        aria-label={`Supprimer la conversation avec ${nickname}`}
        disabled={isDeleting}
        onClick={() => onDelete(conversation.id)}
      >
        <Trash2 size={16} aria-hidden />
      </button>
    </div>
  )
}
