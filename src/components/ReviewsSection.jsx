'use client'

import Link from 'next/link'
import { useEffect, useState, useTransition } from 'react'
import { loadReviewsAction, submitReviewAction } from '@/app/(frontend)/actions'
import { StarIcon } from '@/components/Icons'
import { RatingStars } from '@/components/RatingStars'
import { Button, StatusMessage, TextareaField } from '@/components/ui'

const dateFormat = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  timeZone: 'Asia/Jakarta',
  year: 'numeric',
})

export function ReviewsSection({ productId }) {
  const [data, setData] = useState(null)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [pending, startTransition] = useTransition()

  useEffect(() => {
    let active = true
    loadReviewsAction(productId)
      .then((result) => active && setData(result))
      .catch(() => active && setData({ canReview: false, loggedIn: false, reviews: [] }))
    return () => {
      active = false
    }
  }, [productId])

  const submit = () => {
    startTransition(async () => {
      const result = await submitReviewAction(productId, rating, comment)
      setFeedback({
        ok: result.ok,
        text: result.ok ? (result.message ?? '') : (result.error ?? ''),
      })
      if (result.ok) setData(await loadReviewsAction(productId))
    })
  }

  return (
    <section aria-labelledby="ulasan-heading" className="mt-8">
      <h3 className="font-bold text-lg" id="ulasan-heading">
        Ulasan pembeli
      </h3>
      {!data && <p className="mt-3 text-sm text-danu-muted">Memuat ulasan…</p>}
      {data && data.reviews.length === 0 && (
        <p className="mt-3 rounded-2xl bg-white p-4 text-sm text-danu-muted">
          Belum ada ulasan. Jadilah yang pertama setelah pesananmu selesai!
        </p>
      )}
      {data && data.reviews.length > 0 && (
        <ul className="mt-3 grid max-h-64 gap-3 overflow-y-auto pr-1">
          {data.reviews.map((review) => (
            <li className="rounded-2xl bg-white p-4" key={review.id}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-sm">{review.buyerName}</p>
                <time className="text-xs text-danu-muted" dateTime={review.createdAt}>
                  {dateFormat.format(new Date(review.createdAt))}
                </time>
              </div>
              <RatingStars className="mt-1" value={review.rating} />
              {review.sellerReply && (
                <div className="mt-3 rounded-xl bg-danu-cream p-3">
                  <p className="font-semibold text-xs text-danu-orange">Balasan penjual</p>
                  <p className="mt-1 text-sm leading-6 text-danu-muted">{review.sellerReply}</p>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {data && !data.loggedIn && (
        <p className="mt-4 text-xs leading-5 text-danu-muted">
          <Link className="font-semibold text-danu-orange underline" href="/masuk">
            Masuk
          </Link>{' '}
          untuk memberi ulasan setelah pesananmu selesai.
        </p>
      )}

      {data?.canReview && (
        <div className="mt-4 grid gap-3 rounded-2xl border-2 border-danu-green bg-white p-4">
          <p className="font-semibold text-sm">Beri ulasan untuk produk ini</p>
          <div aria-label="Pilih rating" className="flex gap-1" role="radiogroup">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                aria-checked={rating === star}
                aria-label={`${star} bintang`}
                className="rounded-full p-1 focus-visible:outline-3 focus-visible:outline-danu-yellow"
                key={star}
                onClick={() => setRating(star)}
                role="radio"
                type="button"
              >
                <StarIcon
                  className={`size-8 transition ${rating >= star ? 'text-danu-orange' : 'text-danu-light-green'}`}
                />
              </button>
            ))}
          </div>
          <TextareaField
            className="min-h-24"
            label="Komentar (opsional)"
            maxLength={400}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Ceritakan rasa, kemasan, atau pelayanan penjual"
            value={comment}
          />
          <Button disabled={pending || rating === 0} onClick={submit} type="button">
            {pending ? 'Mengirim…' : 'Kirim Ulasan'}
          </Button>
        </div>
      )}
      {feedback && (
        <div className="mt-3">
          <StatusMessage tone={feedback.ok ? 'success' : 'error'}>{feedback.text}</StatusMessage>
        </div>
      )}
    </section>
  )
}
