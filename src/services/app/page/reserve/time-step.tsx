'use client'

import { clock, dayLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { DAY_NOTE, groupTimes, type VisitTime } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { DoctorPhoto, Duo, hasDoctorPhotoSlot, pageTitle, VisitCalendar } from '@/services/app/_components'
import type { Draft } from './use-draft'

export function TimeStep({ draft }: { draft: Draft }) {
  const { treatment, doctor, able, days, askedDay, day, times, time, go } = draft
  const groups = groupTimes(times)
  return (
    <>
      <h1 className={pageTitle}>예약 시간 선택</h1>
      {able.length > 1 ? (
        <div role="radiogroup" aria-label="의료진" className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 md:mx-0 md:mt-8 md:px-0">
          {[null, ...able].map((item) => {
            const on = item?.id === doctor?.id
            return (
              <Button
                key={item?.id ?? 'any'}
                type="button"
                variant="plain"
                size="none"
                role="radio"
                aria-checked={on}
                onClick={() => go({ doctor: item?.slug ?? null, at: null })}
                className={cn('flex h-16 shrink-0 items-center gap-3 rounded-control border pr-5 text-left', on ? 'border-foreground bg-primary text-primary-foreground' : 'border-input hover:border-input', (!item || !hasDoctorPhotoSlot(item)) && 'pl-5')}
              >
                {item ? <DoctorPhoto doctor={item} compact sizes="64px" /> : null}
                <span>
                  <span className="block text-body font-medium">{item?.name ?? '담당 지정 안 함'}</span>
                  <span className="block text-caption font-normal opacity-80">{item?.role ?? '전체 예약 시간'}</span>
                </span>
              </Button>
            )
          })}
        </div>
      ) : null}
      <div className="mt-9 grid gap-10 xl:grid-cols-[1.25fr_1fr] xl:gap-12">
        {days ? <VisitCalendar key={treatment?.id} days={days} value={day} onChange={(next) => go({ day: next, at: null })} /> : <Skeleton className="h-[26rem] w-full" />}
        <div aria-live="polite" id="times" className="scroll-mt-24">
          {day ? (
            <>
              <h2 className="flex h-11 items-center text-title-lg font-bold">{dayLabel(day)}</h2>
              {groups.map((group) => <Times key={group.name} {...group} picked={time} onPick={(start) => go({ at: start })} />)}
            </>
          ) : (
            <p className="text-body text-muted-foreground xl:pt-3">
              {askedDay ? `${dayLabel(askedDay.day)} · ${askedDay.state === 'away' ? '선택한 진료의 예약 시간이 없습니다' : `${DAY_NOTE[askedDay.state]}입니다`}. 다른 날을 골라 주세요.` : '날짜를 선택하면 예약 가능한 시간을 확인할 수 있습니다.'}
            </p>
          )}
        </div>
      </div>
    </>
  )
}

function Times({ name, times, picked, onPick }: { name: string; times: VisitTime[]; picked: VisitTime | null; onPick(start: number): void }) {
  if (!times.length) return null
  return (
    <section className="mt-3">
      <h3 className="text-label text-muted-foreground">{name}</h3>
      <ul className="mt-2 mb-6 grid grid-cols-4 gap-2 xl:grid-cols-3">
        {times.map(({ start }) => {
          const on = picked?.start === start
          return (
            <li key={start}>
              <Button type="button" variant="outline" aria-pressed={on} onClick={() => onPick(start)} className={cn('relative h-13 w-full px-0 font-name text-body font-medium tabular-nums', on ? 'border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground' : 'border-input bg-transparent')}>
                {clock(start)}
                {on ? <Duo className="absolute bottom-1.5" /> : null}
              </Button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
