import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, ReactElement } from 'react'
import type { Conversation } from '@/types/conversation'
import type { User } from '@/types/user'
import ConversationItem from '@/components/ConversationItem/ConversationItem'
import DeleteConversationModal from '@/components/DeleteConversationModal/DeleteConversationModal'
import styles from './ConversationList.module.scss'

type Props = {
  conversations: Conversation[]
  userId: User['id']
  selectedConversationId: Conversation['id'] | null
  onSelect: (conversationId: Conversation['id']) => void
  onDeleted: () => void
}

export default function ConversationList({
  conversations,
  userId,
  selectedConversationId,
  onSelect,
  onDeleted,
}: Props): ReactElement {
  const [conversationIdToDelete, setConversationIdToDelete] = useState<Conversation['id'] | null>(
    null,
  )
  const selectButtonRefs = useRef<(HTMLButtonElement | null)[]>([])
  const previousSelectedConversationId = useRef(selectedConversationId)
  const deletedIndex = useRef<number | null>(null)

  const conversationToDelete = conversations.find(({ id }) => id === conversationIdToDelete)

  useEffect(() => {
    const closedConversationId = previousSelectedConversationId.current
    previousSelectedConversationId.current = selectedConversationId
    if (closedConversationId === null || selectedConversationId !== null) return

    const index = conversations.findIndex(({ id }) => id === closedConversationId)
    selectButtonRefs.current[index]?.focus()
  }, [selectedConversationId, conversations])

  useEffect(() => {
    if (deletedIndex.current === null) return

    const index = Math.min(deletedIndex.current, conversations.length - 1)
    deletedIndex.current = null
    selectButtonRefs.current[index]?.focus()
  }, [conversations])

  function handleDeleted() {
    deletedIndex.current = conversations.findIndex(({ id }) => id === conversationIdToDelete)
    onDeleted()
  }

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
    <>
      <ul className={styles.list}>
        {conversations.map((conversation, index) => (
          <li key={conversation.id} onKeyDown={(event) => handleKeyDown(event, index)}>
            <ConversationItem
              conversation={conversation}
              userId={userId}
              isSelected={conversation.id === selectedConversationId}
              selectButtonRef={(element) => {
                selectButtonRefs.current[index] = element
              }}
              onSelect={onSelect}
              onDeleteClick={setConversationIdToDelete}
            />
          </li>
        ))}
      </ul>
      {conversationToDelete && (
        <DeleteConversationModal
          conversation={conversationToDelete}
          userId={userId}
          onClose={() => setConversationIdToDelete(null)}
          onDeleted={handleDeleted}
        />
      )}
    </>
  )
}
