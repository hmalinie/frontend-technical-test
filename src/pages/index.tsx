import { useEffect } from 'react'
import type { ReactElement } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import Header from '@/components/Header/Header'
import Messaging from '@/components/Messaging/Messaging'
import type { User } from '@/types/user'
import { parseId } from '@/utils/parseId'

const defaultUserId: User['id'] = 1

export default function Home(): ReactElement {
  const router = useRouter()
  const loggedUserId = parseId(router.query.user)

  useEffect(() => {
    if (!router.isReady || loggedUserId !== null) return
    router.replace({ query: { ...router.query, user: defaultUserId } }, undefined, {
      shallow: true,
    })
  }, [router, loggedUserId])

  function changeUser(userId: User['id']) {
    router.push({ query: { user: userId } }, undefined, { shallow: true })
  }

  return (
    <>
      <Head>
        <title>Frontend Technical test - Leboncoin</title>
        <meta
          name="description"
          content="Frontend exercise for developpers who want to join us on leboncoin.fr"
        />
      </Head>

      <Header loggedUserId={loggedUserId} onUserChange={changeUser} />

      <main>{loggedUserId !== null && <Messaging key={loggedUserId} userId={loggedUserId} />}</main>
    </>
  )
}
