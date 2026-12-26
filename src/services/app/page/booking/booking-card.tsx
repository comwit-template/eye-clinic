'use client'

import { sampleSite } from '@/lib/site-mode'
import Link from 'next/link'
import { clockLabel, dayLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import type { Booking, Clinic, Doctor } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { container, Duo, pageTitle, Photo } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'

const HEADS: Record<Booking['status'], { title: string; text: string }> = {
  requested: { title: '예약 신청 접수', text: '아직 예약 확정 전입니다. 안과에서 확인한 뒤 입력하신 번호로 확정 여부를 안내합니다.' },
  confirmed: { title: '예약 확정', text: '예약 시간에 맞춰 사용 중인 안경을 가져와 주세요.' },
  cancelled: { title: '예약 취소 완료', text: '다른 날이 필요하면 다시 골라 주세요.' },
  done: { title: '진료 완료', text: '선택한 거리 정보는 삭제했습니다. 불편한 곳이 있으면 전화로 알려 주세요.' },
}

export function BookingCard({ booking: item, clinic, doctor }: { booking: Booking; clinic: Clinic; doctor?: Doctor }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const head = sampleSite
    ? {
        title: item.status === 'cancelled' ? '체험 신청 취소 완료' : '체험 내역 저장 완료',
        text: '이 브라우저에만 남는 체험 내역입니다. 안과에 접수되지 않으며 예약 확정이나 연락은 없습니다.',
      }
    : HEADS[item.status]
  const live = item.status === 'requested' || item.status === 'confirmed'
  const rows = [
    ['예약번호', item.code],
    ['진료', `${item.treatment} · 약 ${item.minutes}분`],
    ['담당', item.doctorName],
    ['예약자', `${item.name} · ${item.phone}`],
    ...item.answers.map(({ label, value }) => [label, value]),
    ...(item.sighted && live ? [['잘 안 보이는 거리', sampleSite ? '저장하지 않음' : '의료진만 확인 가능']] : []),
    ['오시는 곳', clinic.location.address],
  ]
  return (
    <div className={cn(container, 'grid gap-14 pt-10 pb-24 md:pt-20 md:pb-40 lg:grid-cols-[1fr_24rem] lg:gap-20')}>
      <div>
        <h1 className={pageTitle}>{head.title}</h1>
        <p className="mt-2 text-body text-soft-foreground">{head.text}</p>
        <p className={cn('mt-9 text-[2.25rem] leading-[1.25] font-extrabold tracking-[0.02em] tabular-nums md:text-[4rem]', item.status === 'cancelled' && 'text-muted-foreground line-through decoration-1')}>{dayLabel(item.day)}<br />{clockLabel(item.start)}{live ? <Duo className="ml-4" /> : null}</p>
        <dl className="mt-7 border-t-2 border-foreground">
          {rows.map(([name, value]) => (
            <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
              <dt className="text-label text-muted-foreground">{name}</dt>
              <dd className={cn('text-body whitespace-pre-line', name === '예약번호' && 'font-medium tracking-wider')}>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-7 flex flex-wrap gap-2">
          <Button type="button" variant="outline" className="h-12 px-5" onClick={() => booking.actions.show(null)}>다른 예약 찾기</Button>
          {item.status === 'requested' ? (
            <Button type="button" variant="ghost" className="h-12 px-5 text-destructive" disabled={booking.busy} onClick={() => booking.actions.cancel(item).then(() => window.scrollTo({ top: 0, behavior: 'smooth' }))}>신청 취소</Button>
          ) : null}
          {live ? null : <Button asChild className="h-12 px-5"><Link href="/reserve">다시 예약하기</Link></Button>}
        </div>
        {item.status === 'confirmed' ? <p className="mt-4 text-label text-muted-foreground">예약 시간을 바꾸거나 취소하려면 <a href={`tel:${clinic.contact.phone}`} className="tabular-nums underline underline-offset-4">{clinic.contact.phone}</a>로 전화해 주세요.</p> : null}
      </div>
      <aside className="self-start">
        {doctor?.photo ? <Photo image={doctor.photo} alt={`${doctor.name} ${doctor.role}`} sizes="(min-width: 1024px) 384px, 100vw" className="aspect-[4/5] w-full" /> : null}
        <h2 className="mt-7 text-title-lg font-bold">오시기 전에</h2>
        <dl className="mt-3 border-t-2 border-foreground">
          {clinic.guides.map(({ title, text }) => (
            <div key={title} className="border-b border-border py-4"><dt className="text-body font-medium">{title}</dt><dd className="mt-1 text-body-sm text-pretty text-soft-foreground">{text}</dd></div>
          ))}
        </dl>
      </aside>
    </div>
  )
}
