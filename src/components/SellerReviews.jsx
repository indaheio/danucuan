'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { replyToReviewAction } from '@/app/(frontend)/penjual/actions'
import { RatingStars } from '@/components/RatingStars'
import { Button, StatusMessage, TextareaField } from '@/components/ui'

const dateFormat = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  timeZone: 'Asia/Jakarta',
  year: 'numeric',
})

function ReviewCard({ review }) {
  const router = useRouter()
  const [reply, setReply] = useState(review.sellerReply)
  const [feedback, setFeedback] = useState(null)
  const [pending, startTransition] = useTransition()

  const save = () => {
    startTransition(async () => {
      const result = await replyToReviewAction(review.id, reply)
      setFeedback({ ok: result.ok, text: result.ok ? result.message : result.error })
      if (result.ok) router.refresh()
    })
  }

  return (
    <article className="grid gap-4 rounded-3xl border-2 border-danu-orange bg-white p-5 shadow-danu">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-danu-yellow px-3 py-1">{review.productName}</span>
        <span
          className={`rounded-full px-3 py-1 ${review.sellerReply ? 'bg-danu-light-green' : 'bg-danu-cream'}`}
        >
          {review.sellerReply ? 'Sudah dibalas' : 'Belum dibalas'}
        </span>
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold">{review.buyerName}</p>
          <time className="text-xs text-danu-muted" dateTime={review.createdAt}>
            {dateFormat.format(new Date(review.createdAt))}
          </time>
        </div>
        <RatingStars className="mt-1" value={review.rating} />
        {review.comment && (
          <p className="mt-2 text-sm leading-6 text-danu-muted">{review.comment}</p>
        )}
      </div>

      <TextareaField
        className="min-h-24"
        label="Balasan untuk pembeli"
        maxLength={400}
        onChange={(event) => setReply(event.target.value)}
        placeholder="Terima kasih sudah memesan! ..."
        value={reply}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button disabled={pending} onClick={save} type="button">
          {pending ? 'Menyimpan...' : review.sellerReply ? 'Perbarui Balasan' : 'Kirim Balasan'}
        </Button>
        {feedback && (
          <StatusMessage tone={feedback.ok ? 'success' : 'error'}>{feedback.text}</StatusMessage>
        )}
      </div>
    </article>
  )
}

export function SellerReviews({ reviews }) {
  if (!reviews.length) {
    return <StatusMessage>Belum ada ulasan untuk produkmu.</StatusMessage>
  }
  return (
    <div className="grid gap-5">
      {reviews.map((review) => (
        <ReviewCard key={review.id} review={review} />
      ))}
    </div>
  )
}