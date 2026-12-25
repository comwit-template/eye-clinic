'use client'

import { useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { CheckIcon, CopyIcon, ExternalLinkIcon, PhoneIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { toast } from '@/lib/components/ui/toast'
import type { Clinic } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { bleed, container, figure, HoursTable, Photo, sectionTitle } from '@/services/app/_components'
import { useClinic } from '@/services/app/state/clinic'

export default function Location() {
  const clinic = useClinic((state) => ({ view: state.view.suspend() }))
  if (!clinic.view.data) return null
  const { location, contact, hours, rooms } = clinic.view.data.clinic
  return (
    <div className="pb-24 md:pb-40">
      <h1 className="sr-only">오시는 길</h1>
      <Approach steps={location.steps} />
      <div className={cn(container, 'grid gap-14 pt-14 md:pt-24 lg:grid-cols-2 lg:gap-20')}>
        <section>
          <h2 className={sectionTitle}>{location.address}</h2>
          <p className="mt-6 flex flex-wrap gap-2">
            <CopyButton text={location.address} />
            {location.mapUrl ? (
              <Button asChild variant="outline" className="h-12 px-5"><Link href={location.mapUrl} prefetch={false} target="_blank" rel="noreferrer"><ExternalLinkIcon /> 지도에서 열기</Link></Button>
            ) : null}
            <Button asChild variant="outline" className="h-12 px-5"><a href={`tel:${contact.phone}`}><PhoneIcon /> <span className={figure}>{contact.phone}</span></a></Button>
          </p>
          <dl className="mt-10 border-t-2 border-foreground">
            {location.guides.map(({ title, text }) => (
              <div key={title} className="border-b border-border py-4">
                <dt className="text-title-md font-bold">{title}</dt>
                <dd className="mt-1 text-body text-pretty text-soft-foreground">{text}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <h2 className={sectionTitle}>진료 시간</h2>
          <HoursTable hours={hours} className="mt-6" />
        </section>
      </div>
      {rooms[0] ? <div className={cn(container, 'pt-20 md:pt-32')}><Photo image={rooms[0].image} alt={rooms[0].name} sizes="100vw" className={cn(bleed, 'aspect-[3/2]')} /></div> : null}
    </div>
  )
}

/** 먼 곳은 작게, 가까울수록 크게. 거꾸로 놓은 검사표처럼 아래로 내려오면 문 앞이다. */
function Approach({ steps }: { steps: Clinic['location']['steps'] }) {
  return (
    <ol className={cn(container, 'pt-12 md:pt-20')}>
      {steps.map(({ place, left }, index) => (
        <li key={place} style={{ '--near': (index + 1) / steps.length, '--length': place.length } as CSSProperties} className="flex items-baseline justify-between gap-4 border-b border-border py-[calc(0.7rem+var(--near)*0.9rem)]">
          <span className="text-[max(1.0625rem,min(calc(var(--near)*2.25rem),calc(70vw/var(--length))))] leading-[1.2] font-bold tracking-[0.04em] text-balance md:text-[max(1.375rem,min(calc(var(--near)*6.5rem),calc(72vw/var(--length))))]">{place}</span>
          <span className={cn('text-label text-soft-foreground md:text-title-lg', figure)}>{left}</span>
        </li>
      ))}
    </ol>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      type="button"
      className="h-12 px-5"
      onClick={() =>
        navigator.clipboard.writeText(text).then(
          () => setCopied(true),
          () => toast.error('복사하지 못했어요. 주소를 길게 눌러 주세요.'),
        )
      }
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
      {copied ? '복사했어요' : '주소 복사'}
    </Button>
  )
}
