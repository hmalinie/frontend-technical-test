import type { ReactElement } from 'react'
import Image from 'next/image'
import Logo from '@/assets/lbc-logo.webp'
import { useUsers } from '@/hooks/useUsers'
import type { User } from '@/types/user'
import styles from './Header.module.scss'

type Props = {
  loggedUserId: User['id'] | null
  onUserChange: (userId: User['id']) => void
}

export default function Header({ loggedUserId, onUserChange }: Props): ReactElement {
  const { data: users } = useUsers()

  return (
    <header className={styles.header}>
      <div className={styles.content}>
        <Image src={Logo} alt="Leboncoin Frontend Team" width={128} height={40} priority />
        {loggedUserId !== null && users.length > 0 && (
          <select
            className={styles.userSelect}
            aria-label="Utilisateur connecté"
            value={loggedUserId}
            onChange={(event) => onUserChange(Number(event.target.value))}
          >
            {users.map(({ id, nickname }) => (
              <option key={id} value={id}>
                {nickname}
              </option>
            ))}
          </select>
        )}
      </div>
    </header>
  )
}
