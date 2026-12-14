import { useEffect, useRef } from 'react'
import type { KeyboardEvent, ReactElement } from 'react'
import type { Conversation } from '@/types/conversation'
import type { User } from '@/types/user'
import ConversationItem from '@/components/ConversationItem/ConversationItem'
import styles from './ConversationList.module.scss'

type Props = {
  conversations: Conversation[]
  userId: User['id']
  selectedConversationId: Conversation['id'] | null
  isDeleting: boolean
  onSelect: (conversationId: Conversation['id']) => void
  onDelete: (conversationId: Conversation['id']) => void
}

export default function ConversationList({
  conversations,
  userId,
  selectedConversationId,
  isDeleting,
  onSelect,
  onDelete,
}: Props): ReactElement {
  const selectButtonRefs = useRef<(HTMLButtonElement | null)[]>([])
  const previousSelectedConversationId = useRef(selectedConversationId)

  useEffect(() => {
    const closedConversationId = previousSelectedConversationId.current
    previousSelectedConversationId.current = selectedConversationId
    if (closedConversationId === null || selectedConversationId !== null) return

    const index = conversations.findIndex(({ id }) => id === closedConversationId)
    selectButtonRefs.current[index]?.focus()
  }, [selectedConversationId, conversations])

  function handleKeyDown(event: KeyboardEvent<HTMLLIElement>, index: number) {
    const offset = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (!offset) return

    const target = selectButtonRefs.current[index + offset]
    if (!target) return

    event.preventDefault()
    target.focus()
  }

  if (conversations.length === 0) {
    return <p className={`${styles.list} ${styles.empty}`}>Aucune conversation.</p>
  }

  return (
    <ul className={styles.list}>
      {conversations.map((conversation, index) => (
        <li key={conversation.id} onKeyDown={(event) => handleKeyDown(event, index)}>
          <ConversationItem
            conversation={conversation}
            userId={userId}
            isSelected={conversation.id === selectedConversationId}
            isDeleting={isDeleting}
            selectButtonRef={(element) => {
              selectButtonRefs.current[index] = element
            }}
            onSelect={onSelect}
            onDelete={onDelete}
          />
        </li>
      ))}
    </ul>
  )
}
