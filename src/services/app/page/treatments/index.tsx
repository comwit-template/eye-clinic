'use client'

import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import { examsFor, type Clinic, type Doctor, type Treatment } from '@/lib/clinic'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { ChartHead, container, figure } from '@/services/app/_components'
import { useClinic } from '@/services/app/state/clinic'

export default function Treatments() {
  const clinic = useClinic((state) => ({ view: state.view.suspend() }))
  if (!clinic.view.data) return null
  const { clinic: info, doctors } = clinic.view.data
  return (
    <div className="pb-24 md:pb-40">
      <ChartHead title="진료" lines={['증상별 검사와 주의사항을 확인하세요.', '진료 항목마다 검사와 상담을 포함한 예상 시간을 안내합니다.']} />
      <nav aria-label="진료 고르기" className="sticky top-14 z-raised bg-case text-white md:top-26 lg:top-18">
        <ul className="no-scrollbar mx-auto flex max-w-[1440px] overflow-x-auto md:px-6 lg:px-12">
          {info.treatments.map(({ id, name }) => (
            <li key={id} className="shrink-0"><Link href={`#${id}`} className={cn('flex h-13 items-center px-4 text-body font-medium hover:bg-white hover:text-black', focusRing)}>{name}</Link></li>
          ))}
        </ul>
      </nav>
      {info.treatments.map((treatment) => (
        <Line key={treatment.id} clinic={info} treatment={treatment} doctors={doctors.filter(({ treatmentIds }) => treatmentIds.includes(treatment.id))} />
      ))}
      <div className={cn(container, 'pt-12')}>
        <Button asChild variant="outline" className="h-13 px-7 text-body"><Link href="/fees">비용 안내 보기</Link></Button>
      </div>
    </div>
  )
}

/** 진료 하나. 왼쪽은 검사표처럼 큰 줄에서 작은 줄로, 오른쪽은 예상 검사 항목와 주의할 점. */
function Line({ clinic, treatment, doctors }: { clinic: Clinic; treatment: Treatment; doctors: Doctor[] }) {
  const { id, name, summary, minutes, when, caution } = treatment
  const exams = examsFor(clinic, treatment)
  return (
    <section id={id} className="scroll-mt-27 border-b border-border md:scroll-mt-39 lg:scroll-mt-31">
      <div className={cn(container, 'grid gap-x-16 gap-y-10 py-14 md:py-24 lg:grid-cols-[1fr_1fr]')}>
        <div>
          <h2 className="text-[2.5rem] leading-[1.12] font-extrabold tracking-[0.06em] md:text-[4.25rem]">{name}</h2>
          <p className="mt-4 text-[1.25rem] leading-snug font-bold tracking-[0.02em] text-pretty md:mt-6 md:text-[1.625rem]">{summary}</p>
          <p className="mt-4 max-w-lg text-body text-pretty text-soft-foreground">{when}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 md:mt-12">
            <Button asChild className="h-14 px-8 text-title-md"><Link href={`/reserve?treatment=${id}`}>예약 시간 보기</Link></Button>
            <p className="text-body text-soft-foreground"><span className={figure}>약 {minutes}분</span>{doctors.length ? `, ${doctors.map((doctor) => doctor.name).join(' · ')}` : ''}</p>
          </div>
        </div>
        <div>
          <h3 className="text-label font-bold">예상 검사 항목</h3>
          <ul className="mt-3 border-t-2 border-foreground">
            {exams.map((exam) => (
              <li key={exam.id} className="flex items-baseline justify-between gap-6 border-b border-border py-3.5 text-title-md font-medium">{exam.name}<span className={cn('text-body text-soft-foreground', figure)}>{exam.minutes}분</span></li>
            ))}
          </ul>
          {exams.some(({ dilates }) => dilates) ? <p className="mt-5 border-l-[3px] border-foreground pl-4 text-body font-semibold text-pretty">{clinic.dilation}</p> : null}
          <h3 className="mt-8 text-label font-bold">주의사항</h3>
          <p className="mt-2 text-body text-pretty text-soft-foreground">{caution}</p>
        </div>
      </div>
    </section>
  )
}
