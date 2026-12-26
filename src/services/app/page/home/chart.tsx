'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { clock, dayLabel } from '@/lib/booking'
import { BrandMark } from '@/lib/components/brand-mark'
import { nextVisits, type Clinic, type Doctor } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { SharpSwitch, useClear, useVisits } from '@/services/app/_components'
import { sampleSite } from '@/lib/site-mode'
import { NearDays } from './near-days'
import { BigEye } from './big-eye'
import css from './chart.module.css'

type Row = { id: string; href: string; label: React.ReactNode; note: string; length: number }

/**
 * 불 켜진 시력검사판. 줄이 곧 메뉴고, 짚은 줄로 초점이 옮겨 간다. 처음에는 예약 줄에 초점을 둔다.
 * 흐림은 꾸밈일 뿐이라 글자는 늘 실제 글자고, 흐려도 읽을 수 있는 만큼만 흐리다.
 */
export function Chart({ clinic, doctors }: { clinic: Clinic; doctors: Doctor[] }) {
  const { calendar, failed } = useVisits()
  const clear = useClear()
  const [first] = clinic.treatments
  const next = calendar ? nextVisits(clinic, doctors, calendar, first) : null
  const near = next?.[0]
  const phone = sampleSite ? '119' : clinic.contact.phone
  const places: Record<string, { href: string; note: string }> = {
    focus: { href: '#focus', note: '흐린 거리 고르기' },
    today: near
      ? { href: `/reserve?treatment=${first.id}&day=${near.day}`, note: `${near.day === calendar?.now.day ? '오늘' : dayLabel(near.day)} ${clock(near.time.start)} · 약 ${first.minutes}분` }
      : { href: `/reserve?treatment=${first.id}`, note: '예약 시간 보기' },
    exams: { href: '/exams', note: '검사별 소요 시간' },
  }
  const rows: Row[] = [
    { id: 'eye', href: '/treatments', label: <BigEye />, note: '진료 모두 보기', length: 1 },
    ...clinic.chart.rows.map(({ label, opens }) => ({
      id: opens, label, length: label.length,
      ...(places[opens] ?? { href: `/treatments#${opens}`, note: clinic.treatments.find(({ id }) => id === opens)?.summary ?? '' }),
    })),
  ]
  const reservation = rows.findIndex(({ id }) => id === 'today')
  const { focus, point, rest } = useFocus(reservation < 0 ? Math.floor(rows.length / 2) : reservation)
  return (
    <section className={css.case}>
      <div className={cn(css.board, clear && css.clear)} onPointerLeave={rest}>
        <nav aria-label="검사판 메뉴" className={css.nav}>
          <ol className={css.rows}>
            {rows.map(({ id, href, label, note, length }, index) => (
              <li key={id} className={css.row} data-row={index} data-sharp={index === focus} style={{ '--off': Math.abs(index - focus), '--length': length } as CSSProperties}>
                <Link href={href} title={note} className={css.link} onPointerEnter={() => point(index)} onPointerDown={() => point(index)} onFocus={() => point(index)} onBlur={rest}>
                  <span className={css.word}>{label}</span>
                  <span className={cn(css.note, id === 'today' && css.always)}>{note}</span>
                  <span aria-hidden="true" className={css.number}>{index + 1}</span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>
        <p className={css.print} style={{ '--off': Math.abs(rows.length - focus) } as CSSProperties}><BrandMark name={clinic.name} className="tracking-[0.02em]" /></p>
        <p aria-hidden="true" className={css.hint}>{rows[focus].note}</p>
      </div>
      <div className={css.foot}>
        <SharpSwitch className="max-md:hidden" />
        <p>{clinic.urgent} <a href={`tel:${phone}`} className="font-name font-semibold whitespace-nowrap underline underline-offset-4">{phone}</a></p>
      </div>
      <NearDays first={first} next={next} failed={failed} />
    </section>
  )
}

/** 초점이 놓인 줄. 처음에는 맨 윗줄에서 기본 줄까지 한 번 내려온다. */
function useFocus(middle: number) {
  const [focus, setFocus] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setFocus(middle)
      return
    }
    const step = (row: number) => {
      setFocus(row)
      if (row < middle) timer.current = setTimeout(() => step(row + 1), 320)
    }
    timer.current = setTimeout(() => step(Math.min(1, middle)), 900)
    return () => clearTimeout(timer.current)
  }, [middle])
  const move = (row: number) => {
    clearTimeout(timer.current)
    setFocus(row)
  }
  return { focus, point: move, rest: () => move(middle) }
}
