'use client'

import { clockLabel, dayLabel, type Day } from '@/lib/booking'
import { examsFor, sightLines, type Clinic, type Doctor, type Question, type Sight, type Treatment } from '@/lib/clinic'
import { sampleSite } from '@/lib/site-mode'
import { pageTitle } from '@/services/app/_components'
import type { Person } from './person-step'

export function ConfirmStep({ clinic, visit, person, sight, questions }: { clinic: Clinic; visit: { treatment: Treatment; doctor: Doctor; day: Day; start: number }; person: Person; sight: Sight | null; questions: Question[] }) {
  const { treatment, doctor, day, start } = visit
  const rows = [
    ['진료', `${treatment.name}, ${treatment.minutes}분쯤`],
    ['담당', `${doctor.name} ${doctor.role}`],
    ['시각', `${dayLabel(day)} ${clockLabel(start)}`],
    ['예약자', [person.name, person.phone].filter(Boolean).join(' · ')],
    ...questions.flatMap(({ id, label }) => (person.answers[id] ? [[label, person.answers[id]]] : [])),
    ['잘 안 보이는 거리', sight ? sightLines(clinic, sight).join('\n') : '비워 두었어요'],
  ]
  return (
    <>
      <h1 className={pageTitle}>이대로 신청할까요?</h1>
      <dl className="mt-8 border-t-2 border-foreground">
        {rows.map(([name, value]) => (
          <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
            <dt className="text-label text-muted-foreground">{name}</dt>
            <dd className="text-body whitespace-pre-line">{value}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-10 text-title-lg font-bold">신청한 다음에는</h2>
      <p className="mt-2 text-body text-pretty text-soft-foreground">안과에서 확인하고 전화나 문자로 확정을 알려 드려요. 연락에는 고른 거리를 넣지 않아요. 비용은 진료를 본 날 내요.</p>
      <h2 className="mt-8 text-title-lg font-bold">미리 알아 두세요</h2>
      <p className="mt-2 text-body text-pretty text-soft-foreground">{treatment.caution}</p>
      {examsFor(clinic, treatment, sight?.spots).some(({ dilates }) => dilates) ? <p className="mt-4 border-l-[3px] border-foreground pl-4 text-body font-semibold text-pretty">{clinic.dilation}</p> : null}
      {sampleSite ? <p className="mt-8 border-t border-border pt-4 text-label text-muted-foreground">연결하기 전이라 신청해도 안과에 접수되지 않아요.</p> : null}
    </>
  )
}
