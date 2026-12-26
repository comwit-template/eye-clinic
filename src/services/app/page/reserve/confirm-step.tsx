'use client'

import { clockLabel, dayLabel, type Day } from '@/lib/booking'
import { examsFor, sightLines, type Clinic, type Doctor, type Question, type Sight, type Treatment } from '@/lib/clinic'
import { sampleSite } from '@/lib/site-mode'
import { pageTitle } from '@/services/app/_components'
import type { Person } from './person-step'

export function ConfirmStep({ clinic, visit, person, sight, questions }: { clinic: Clinic; visit: { treatment: Treatment; doctor: Doctor; day: Day; start: number }; person: Person; sight: Sight | null; questions: Question[] }) {
  const { treatment, doctor, day, start } = visit
  const rows = [
    ['진료', `${treatment.name} · 약 ${treatment.minutes}분`],
    ['담당', `${doctor.name} ${doctor.role}`],
    ['예약 시간', `${dayLabel(day)} ${clockLabel(start)}`],
    ['예약자', [person.name, person.phone].filter(Boolean).join(' · ')],
    ...questions.flatMap(({ id, label }) => (person.answers[id] ? [[label, person.answers[id]]] : [])),
    ['잘 안 보이는 거리', sight ? sightLines(clinic, sight).join('\n') : '선택 안 함'],
  ]
  return (
    <>
      <h1 className={pageTitle}>{sampleSite ? '체험 내역 확인' : '예약 신청 내용 확인'}</h1>
      <dl className="mt-8 border-t-2 border-foreground">
        {rows.map(([name, value]) => (
          <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
            <dt className="text-label text-muted-foreground">{name}</dt>
            <dd className="text-body whitespace-pre-line">{value}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-10 text-title-lg font-bold">{sampleSite ? '체험 내역 저장' : '예약 확정과 결제'}</h2>
      <p className="mt-2 text-body text-pretty text-soft-foreground">{sampleSite ? '이 브라우저에만 저장합니다. 안과에 예약을 신청하거나 비용을 결제하지 않습니다. 별도 연락도 없습니다.' : '안과에서 신청 내용을 확인한 뒤 전화나 문자로 확정 여부를 안내합니다. 연락할 때는 선택한 거리를 언급하지 않습니다. 진료비는 진료 당일 안과에서 결제합니다.'}</p>
      <h2 className="mt-8 text-title-lg font-bold">검사 전 주의사항</h2>
      <p className="mt-2 text-body text-pretty text-soft-foreground">{treatment.caution}</p>
      {examsFor(clinic, treatment, sight?.spots).some(({ dilates }) => dilates) ? <p className="mt-4 border-l-[3px] border-foreground pl-4 text-body font-semibold text-pretty">{clinic.dilation}</p> : null}
    </>
  )
}
