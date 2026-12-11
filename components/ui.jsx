import Link from 'next/link'
import { PRODI_GROUPS, PRODI_OPTIONS } from '@/lib/prodi'

const buttonTone = {
  dark: 'bg-danu-ink text-white hover:bg-black',
  ghost: 'bg-transparent text-danu-ink hover:bg-danu-light-green',
  primary: 'bg-danu-orange text-white hover:bg-danu-orange-dark',
  secondary: 'border-2 border-danu-orange bg-white text-danu-orange hover:bg-danu-cream',
}

export function Button({ children, className = '', href, tone = 'primary', ...props }) {
  const classes = `inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 font-semibold text-sm transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-danu-yellow disabled:cursor-not-allowed disabled:opacity-50 ${buttonTone[tone]} ${className}`
  if (href)
    return (
      <Link className={classes} href={href}>
        {children}
      </Link>
    )
  return (
    <button className={classes} {...props}>
      {children}
    </button>
  )
}

export function Field({ className = '', label, ...props }) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-danu-ink">
      <span>{label}</span>
      <input
        className={`min-h-12 w-full rounded-2xl border-2 border-danu-light-green bg-white px-4 text-sm outline-none transition placeholder:text-danu-muted focus:border-danu-green ${className}`}
        {...props}
      />
    </label>
  )
}

export function SelectField({ children, className = '', label, ...props }) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-danu-ink">
      <span>{label}</span>
      <select
        className={`min-h-12 w-full rounded-2xl border-2 border-danu-light-green bg-white px-4 text-sm outline-none transition focus:border-danu-green ${className}`}
        {...props}
      >
        {children}
      </select>
    </label>
  )
}

export function TextareaField({ className = '', label, ...props }) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-danu-ink">
      <span>{label}</span>
      <textarea
        className={`min-h-32 w-full resize-y rounded-2xl border-2 border-danu-light-green bg-white px-4 py-3 text-sm outline-none transition placeholder:text-danu-muted focus:border-danu-green ${className}`}
        {...props}
      />
    </label>
  )
}

export function SectionHeading({ eyebrow, title, description, align = 'center' }) {
  return (
    <div className={`max-w-3xl ${align === 'center' ? 'mx-auto text-center' : ''}`}>
      {eyebrow && (
        <p className="mb-3 font-semibold text-xs uppercase tracking-danu text-danu-orange">
          {eyebrow}
        </p>
      )}
      <h2 className="font-bold text-3xl leading-tight text-danu-ink md:text-5xl">{title}</h2>
      {description && (
        <p className="mt-4 text-sm leading-7 text-danu-muted md:text-base">{description}</p>
      )}
    </div>
  )
}

export function StatusMessage({ children, tone = 'info' }) {
  const tones = {
    error: 'border-danu-red bg-danu-red-soft text-danu-red-dark',
    info: 'border-danu-green bg-danu-light-green text-danu-ink',
    success: 'border-danu-green bg-danu-light-green text-danu-ink',
  }
  return <div className={`rounded-2xl border-2 px-4 py-3 text-sm ${tones[tone]}`}>{children}</div>
}

export function ProdiSelect({ defaultValue = '', label = 'Program studi', ...props }) {
  const known = PRODI_OPTIONS.includes(defaultValue)
  return (
    <SelectField defaultValue={defaultValue} label={label} name="prodi" required {...props}>
      <option disabled value="">
        Pilih program studi
      </option>
      {defaultValue && !known && <option value={defaultValue}>{defaultValue}</option>}
      {PRODI_GROUPS.map((group) => (
        <optgroup key={group.faculty} label={group.faculty}>
          {group.options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </optgroup>
      ))}
    </SelectField>
  )
}
