import { useEffect } from 'react'
import type { ReactElement } from 'react'
import { useRouter } from 'next/router'
import { MessagesSquare } from 'lucide-react'
import type { ParsedUrlQuery } from 'querystring'
import type { User } from '@/types/user'
import styles from './Messaging.module.scss'
import { useConversations } from '@/hooks/useConversations'
import { useDeleteConversation } from '@/hooks/useDeleteConversation'
import type { Conversation } from '@/types/conversation'
import ConversationList from '@/components/ConversationList/ConversationList'
import ConversationDetail from '@/components/ConversationDetail/ConversationDetail'
import Loader from '@/components/Loader/Loader'
import ErrorMessage from '@/components/ErrorMessage/ErrorMessage'

type Props = {
  userId: User['id']
}

function parseConversationId(param: string | string[] | undefined): Conversation['id'] | null {
  if (typeof param !== 'string' || !/^\d+$/.test(param)) {
    return null
  }
  return Number(param)
}

function omitConversation(query: ParsedUrlQuery): ParsedUrlQuery {
  const rest = { ...query }
  delete rest.conversation
  return rest
}

export default function Messaging({ userId }: Props): ReactElement {
  const { data: conversations, isLoading, error, refetch } = useConversations(userId)
  const { deleteConversation, isPending: isDeleting } = useDeleteConversation()
  const router = useRouter()
  const selectedConversationId = parseConversationId(router.query.conversation)

  const selectedConversation = conversations.find(
    (conversation) => conversation.id === selectedConversationId,
  )
  const hasUnknownConversation =
    !isLoading && !error && router.query.conversation !== undefined && !selectedConversation

  useEffect(() => {
    if (!hasUnknownConversation) return
    router.replace({ query: omitConversation(router.query) }, undefined, { shallow: true })
  }, [hasUnknownConversation, router])

  function selectConversation(conversationId: Conversation['id']) {
    router.push({ query: { ...router.query, conversation: conversationId } }, undefined, {
      shallow: true,
    })
  }

  function closeConversation() {
    router.push({ query: omitConversation(router.query) }, undefined, { shallow: true })
  }

  async function handleDelete(conversationId: Conversation['id']) {
    const isDeleted = await deleteConversation(conversationId)
    if (isDeleted) refetch()
  }

  return (
    <div className={styles.container}>
      {isLoading && (
        <div className={styles.status}>
          <Loader />
        </div>
      )}
      {!isLoading && error && (
        <div className={styles.status}>
          <ErrorMessage message="Impossible de charger les conversations." onRetry={refetch} />
        </div>
      )}
      {!isLoading && !error && (
        <div
          className={[styles.grid, selectedConversation && styles.hasDetail]
            .filter(Boolean)
            .join(' ')}
        >
          <nav className={styles.list} aria-label="Conversations">
            <ConversationList
              conversations={conversations}
              userId={userId}
              selectedConversationId={selectedConversationId}
              isDeleting={isDeleting}
              onSelect={selectConversation}
              onDelete={handleDelete}
            />
          </nav>
          <div className={styles.detail}>
            {selectedConversation ? (
              <ConversationDetail
                conversation={selectedConversation}
                userId={userId}
                onClose={closeConversation}
              />
            ) : (
              conversations.length > 0 && (
                <div className={styles.placeholder}>
                  <MessagesSquare size={48} aria-hidden />
                  <p>Sélectionnez une conversation.</p>
                </div>
              )
            )}
          </div>
        </div>
      )}
    </div>
  )
}
