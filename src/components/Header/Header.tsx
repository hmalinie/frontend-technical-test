import type { ReactElement } from 'react'
import Image from 'next/image'
import Logo from '@/assets/lbc-logo.webp'
import styles from './Header.module.scss'

export default function Header(): ReactElement {
  return (
    <header className={styles.header}>
      <Image src={Logo} alt="Leboncoin Frontend Team" width={128} height={40} priority />
    </header>
  )
}
