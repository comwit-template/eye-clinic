'use client'

import { clockLabel, dayLabel } from '@/lib/booking'
import { useSight } from '@/services/app/state/sight'
import { Duo } from '@/services/app/_components'
import { NextButton, type BarProps } from './next-bar'

/** 넓은 화면의 옆칸. 고른 진료, 담당, 시각을 차례로 채운다. */
export function Summary(props: BarProps) {
  const { treatment, doctor, day, time } = props.draft
  const count = useSight((state) => ({ count: state.sight.spots.length })).count
  const who = time?.doctor ?? doctor
  if (!treatment) return null
  return (
    <aside aria-label="고른 예약" className="hidden self-start lg:sticky lg:top-28 lg:block">
      <div className="border-t-2 border-foreground pt-5">
        <p className="text-[2rem] leading-tight font-extrabold tracking-[0.05em]">{treatment.name}</p>
        <p className="mt-1 text-body text-soft-foreground">예상 소요 시간 약 {treatment.minutes}분</p>
        <dl className="mt-5 border-t border-border text-body">
          {[
            ['담당', who ? `${who.name} ${who.role}` : '지정 안 함'],
            ['날짜', day ? dayLabel(day) : '–'],
            ['시간', time ? clockLabel(time.start) : '–'],
            ['거리', count ? `${count}곳 고름` : '–'],
          ].map(([name, value]) => (
            <div key={name} className="flex justify-between border-b border-border py-3"><dt className="text-muted-foreground">{name}</dt><dd className="flex items-center gap-2 font-medium tabular-nums">{name === '시간' && time ? <Duo /> : null}{value}</dd></div>
          ))}
        </dl>
        <div className="mt-6"><NextButton {...props} /></div>
      </div>
    </aside>
  )
}
