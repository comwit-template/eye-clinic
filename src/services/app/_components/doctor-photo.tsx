import type { Doctor } from '@/lib/clinic'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { Photo } from './photo'

export function hasDoctorPhotoSlot(doctor: Doctor) {
  return sampleSite || !!doctor.photo
}

export function DoctorPhoto({
  doctor,
  sizes,
  eager,
  compact,
  className,
}: {
  doctor: Doctor
  sizes: string
  eager?: boolean
  compact?: boolean
  className?: string
}) {
  const frame = cn(compact ? 'h-full w-13 shrink-0' : 'aspect-[4/5] w-full self-start', className)
  if (doctor.photo) {
    return (
      <Photo
        image={doctor.photo}
        alt={compact ? '' : [doctor.name, doctor.role].filter(Boolean).join(' ')}
        sizes={sizes}
        eager={eager}
        className={cn(frame, compact && 'object-[50%_20%]')}
      />
    )
  }
  if (!sampleSite) return null

  return (
    <span
      aria-hidden="true"
      className={cn(frame, 'block border border-border bg-secondary')}
      style={{
        backgroundImage: 'linear-gradient(to bottom right, transparent calc(50% - 1px), var(--border) 50%, transparent calc(50% + 1px))',
      }}
    />
  )
}
