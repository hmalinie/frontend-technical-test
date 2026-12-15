import { useEffect, useState } from 'react'
import type { ReactElement } from 'react'
import { useRouter } from 'next/router'
import { MessagesSquare, SquarePen } from 'lucide-react'
import type { ParsedUrlQuery } from 'querystring'
import type { User } from '@/types/user'
import styles from './Messaging.module.scss'
import { useConversations } from '@/hooks/useConversations'
import type { Conversation } from '@/types/conversation'
import ConversationList from '@/components/ConversationList/ConversationList'
import ConversationDetail from '@/components/ConversationDetail/ConversationDetail'
import OpenConversationModal from '@/components/OpenConversationModal/OpenConversationModal'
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
  const [isOpenModalVisible, setIsOpenModalVisible] = useState(false)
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

  async function openConversation(conversationId: Conversation['id']) {
    const isListed = conversations.some(({ id }) => id === conversationId)
    if (!isListed) await refetch()
    setIsOpenModalVisible(false)
    selectConversation(conversationId)
  }

  function closeConversation() {
    router.push({ query: omitConversation(router.query) }, undefined, { shallow: true })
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
            <div className={styles.toolbar}>
              <button
                type="button"
                className={styles.openButton}
                onClick={() => setIsOpenModalVisible(true)}
              >
                <SquarePen size={20} aria-hidden />
                Nouvelle conversation
              </button>
            </div>
            <ConversationList
              conversations={conversations}
              userId={userId}
              selectedConversationId={selectedConversationId}
              onSelect={selectConversation}
              onDeleted={refetch}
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
      {isOpenModalVisible && (
        <OpenConversationModal
          userId={userId}
          conversations={conversations}
          onOpen={openConversation}
          onClose={() => setIsOpenModalVisible(false)}
        />
      )}
    </div>
  )
}
