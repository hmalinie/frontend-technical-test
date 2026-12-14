import type { ReactElement } from 'react'
import Head from 'next/head'
import Header from '@/components/Header/Header'
import Messaging from '@/components/Messaging/Messaging'
import { getLoggedUserId } from '@/utils/getLoggedUserId'

export default function Home(): ReactElement {
  return (
    <>
      <Head>
        <title>Frontend Technical test - Leboncoin</title>
        <meta
          name="description"
          content="Frontend exercise for developpers who want to join us on leboncoin.fr"
        />
      </Head>

      <Header />

      <main>
        <Messaging userId={getLoggedUserId()} />
      </main>
    </>
  )
}
