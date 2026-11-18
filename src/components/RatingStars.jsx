import { StarIcon } from '@/components/Icons'
import { formatRating } from '@/lib/marketplace-shared'

export function RatingStars({ className = '', value }) {
  return (
    <span
      aria-label={`Rating ${formatRating(value)} dari 5`}
      className={`inline-flex items-center gap-0.5 ${className}`}
      role="img"
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <StarIcon
          className={`size-4 ${value >= star - 0.25 ? 'text-danu-orange' : 'text-danu-light-green'}`}
          key={star}
        />
      ))}
    </span>
  )
}

export function RatingSummary({ average, count }) {
  if (!count) return <span className="text-xs text-danu-muted">Belum ada ulasan</span>
  return (
    <span className="inline-flex items-center gap-2 text-xs text-danu-muted">
      <RatingStars value={average} />
      <span>
        <strong className="text-danu-ink">{formatRating(average)}</strong> ({count} ulasan)
      </span>
    </span>
  )
}
