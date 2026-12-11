'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { sellerLogoutAction } from '@/app/(frontend)/penjual/actions'
import { Button } from '@/components/ui'

export function SellerPortalAccount({ name }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  return (
    <div className="bg-danu-cream px-5 py-2 md:px-8">
      <div className="mx-auto flex max-w-danu items-center justify-between gap-4">
        <p className="text-sm text-danu-muted">
          Masuk sebagai <span className="font-bold text-danu-ink">{name}</span>
        </p>

        <div className="flex items-center gap-1">
          <Button href="/penjual/profil" tone="ghost">
            Profil Toko
          </Button>
          <Button
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                await sellerLogoutAction()
                router.replace('/penjual')
                router.refresh()
              })
            }
            tone="ghost"
          >
            {pending ? 'Keluar...' : 'Keluar'}
          </Button>
        </div>
      </div>
    </div>
  )
}