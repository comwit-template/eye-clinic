'use client'

import Link from 'next/link'
import { clock, dayLabel } from '@/lib/booking'
import { Skeleton } from '@/lib/components/ui/skeleton'
import type { Clinic, NextVisit, Treatment } from '@/lib/clinic'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container, figure, HoursTable, sectionTitle, textLink } from '@/services/app/_components'

export function NearDays({ first, next, failed }: { first: Treatment; next: NextVisit[] | null; failed: string | null }) {
  return (
    <section className="flex flex-col justify-center bg-background px-5 py-10 sm:px-10 lg:col-start-2 lg:row-start-1 lg:border-l lg:border-border lg:px-[3vw]">
      <h2 className="text-[1.75rem] leading-tight font-bold xl:text-[2.25rem]">{first.name} 예약</h2>
      <p className="mt-3 text-body text-pretty text-soft-foreground">검사와 진료까지 약 {first.minutes}분</p>
      {failed || next?.length === 0 ? (
        <p className="mt-6 text-body">{failed ?? '현재 예약 가능한 날짜가 없습니다.'}</p>
      ) : (
        <ul className="mt-8 border-y-2 border-foreground" aria-label="날짜별 첫 예약 시간">
          {(next ?? [null, null, null]).map((item, index) => (
            <li key={item?.day ?? index} className="border-border not-first:border-t">
              {item ? (
                <Link
                  href={`/reserve?treatment=${first.id}&day=${item.day}`}
                  aria-label={`${dayLabel(item.day)} ${clock(item.time.start)}부터 예약 시간 보기`}
                  className={cn('flex flex-wrap items-baseline justify-between gap-2 py-5 transition-colors hover:bg-primary hover:text-primary-foreground xl:py-7', focusRing)}
                >
                  <span className="text-title-md font-semibold">{dayLabel(item.day)}</span>
                  <span className={cn('text-[1.5rem] leading-none font-semibold xl:text-[2rem]', figure)}>{clock(item.time.start)}<span className="ml-1 font-sans text-label font-normal">부터</span></span>
                </Link>
              ) : <Skeleton className="my-5 h-7 w-full xl:my-7 xl:h-8" />}
            </li>
          ))}
        </ul>
      )}
      <Link href={`/reserve?treatment=${first.id}`} className={cn(textLink, 'mt-5 self-start')}>전체 예약 시간 보기</Link>
      <Link href={`/treatments#${first.id}`} className={cn(textLink, 'self-start')}>{first.name} 검사와 주의사항</Link>
    </section>
  )
}

export function ClinicHours({ clinic }: { clinic: Clinic }) {
  return (
    <section className={cn(container, 'py-24 md:py-40')}>
      <div className="grid gap-10 md:grid-cols-2 md:gap-16">
        <div>
          <h2 className={sectionTitle}>진료 시간</h2>
          <p className="mt-5 text-body text-pretty">{clinic.location.address}</p>
          <Link href="/location" className={textLink}>오시는 길</Link>
        </div>
        <HoursTable hours={clinic.hours} />
      </div>
    </section>
  )
}
