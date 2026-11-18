'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { logoutAction } from '@/app/(frontend)/actions'
import { Button } from '@/components/ui'

export function AccountActions() {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  return (
    <Button
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await logoutAction()
          router.push('/')
          router.refresh()
        })
      }
      tone="secondary"
    >
      {pending ? 'Keluar...' : 'Keluar'}
    </Button>
  )
}
