'use client'

import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, pageTitle } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'
import { useClinic } from '@/services/app/state/clinic'
import { BookingCard } from './booking-card'
import { FindForm } from './find-form'
import { RecentList } from './recent-list'

export default function BookingPage() {
  const clinic = useClinic((state) => ({ view: state.view.suspend() }))
  const booking = useBooking((state) => ({ shown: state.shown }))
  if (!clinic.view.data) return null
  const { clinic: info, doctors } = clinic.view.data
  if (booking.shown) return <BookingCard booking={booking.shown} clinic={info} doctor={doctors.find(({ id }) => id === booking.shown!.doctorId)} />
  return (
    <div className={cn(container, 'grid gap-12 pt-10 pb-24 md:grid-cols-2 md:gap-16 md:pt-20 md:pb-40')}>
      <div>
        <h1 className={pageTitle}>예약 확인</h1>
        <p className="mt-3 text-body text-pretty text-soft-foreground">{sampleSite ? '이 브라우저에서 저장한 체험 내역만 조회합니다. 예약번호와 체험에 사용한 전화번호를 입력하세요.' : '예약번호와 신청할 때 입력한 전화번호로 조회하세요.'}</p>
        <FindForm />
      </div>
      <div className="space-y-12">
        <RecentList />
      </div>
    </div>
  )
}
