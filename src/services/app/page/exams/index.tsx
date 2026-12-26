'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import type { Clinic, Exam } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { bleed, ChartHead, container, ExamRuler, figure, Photo, Picture, sectionTitle } from '@/services/app/_components'
import { useClinic } from '@/services/app/state/clinic'

/** 검사 순서와 걸리는 시간. 진료를 고르면 눈금자가 바뀐다. */
export default function Exams() {
  const clinic = useClinic((state) => ({ view: state.view.suspend() }))
  if (!clinic.view.data) return null
  const { exams, rooms, guides } = clinic.view.data.clinic
  return (
    <div className="pb-24 md:pb-40">
      <ChartHead title="검사" lines={['진료별 검사 순서와 예상 소요 시간입니다.', '진료에 따라 검사 항목이 달라질 수 있습니다. 추가 검사 전에는 먼저 동의를 구합니다.']} />
      <Order clinic={clinic.view.data.clinic as Clinic} />
      <Machines exams={exams.filter(({ image }) => image) as Exam[]} />
      <section className={cn(container, 'space-y-14 pt-24 md:space-y-28 md:pt-40')}>
        {rooms.map(({ name, text, image, mobileImage }, index) => (
          <div key={name} className={cn('grid items-end gap-x-12 gap-y-5', index % 2 ? 'lg:grid-cols-[1fr_2fr]' : 'lg:grid-cols-[2fr_1fr]')}>
            {mobileImage ? (
              <Picture image={image} mobileImage={mobileImage} alt={name} className={cn(bleed, 'aspect-[4/5] md:aspect-[3/2]')} />
            ) : (
              <Photo image={image} alt={name} sizes="(min-width: 1024px) 60vw, 100vw" className={cn(bleed, 'aspect-[3/2]')} />
            )}
            <div className={cn(index % 2 && 'lg:order-first')}>
              <h2 className={sectionTitle}>{name}</h2>
              <p className="mt-3 max-w-md text-body text-pretty text-soft-foreground">{text}</p>
            </div>
          </div>
        ))}
      </section>
      {guides.length ? (
        <section className={cn(container, 'pt-24 md:pt-40')}>
          <h2 className={sectionTitle}>오시기 전에</h2>
          <dl className="mt-6 border-t-2 border-foreground md:mt-10">
            {guides.map(({ title, text }) => (
              <div key={title} className="grid gap-x-12 gap-y-2 border-b border-border py-5 md:grid-cols-2 md:py-7">
                <dt className="text-title-lg font-bold">{title}</dt>
                <dd className="text-body text-pretty text-soft-foreground">{text}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
    </div>
  )
}

function Order({ clinic }: { clinic: Clinic }) {
  const [id, setId] = useState(clinic.treatments[0].id)
  const treatment = clinic.treatments.find((item) => item.id === id) ?? clinic.treatments[0]
  return (
    <section className={cn(container, 'grid gap-x-20 gap-y-10 lg:grid-cols-[1fr_1.4fr]')}>
      <div className="lg:sticky lg:top-28 lg:self-start">
        <ul aria-label="진료" className="grid grid-cols-2 gap-2 lg:block lg:space-y-1">
          {clinic.treatments.map(({ id: other, name, minutes }) => {
            const on = other === treatment.id
            return (
              <li key={other}>
                <Button type="button" variant="plain" size="none" aria-pressed={on} onClick={() => setId(other)} className={cn('min-h-13 w-full justify-between gap-3 px-4 text-left whitespace-normal max-lg:border max-lg:border-input lg:min-h-15 lg:px-5', on ? 'bg-primary text-primary-foreground' : 'hover:bg-accent')}>
                  <span className="text-body font-bold lg:text-[1.375rem] lg:tracking-[0.04em]">{name}</span>
                  <span className={cn('text-label', figure)}>{minutes}분</span>
                </Button>
              </li>
            )
          })}
        </ul>
        <Button asChild className="mt-8 h-14 w-full px-8 text-title-md max-lg:hidden"><Link href={`/reserve?treatment=${treatment.id}`}>{treatment.name} 예약 시간 보기</Link></Button>
      </div>
      <div aria-live="polite">
        <ExamRuler clinic={clinic} treatment={treatment} />
        <Button asChild className="mt-8 h-14 w-full px-8 text-title-md lg:hidden"><Link href={`/reserve?treatment=${treatment.id}`}>{treatment.name} 예약 시간 보기</Link></Button>
      </div>
    </section>
  )
}

/** 검사 장비와 방법. 휴대폰에서는 두 칸, 넓은 화면에서는 네 칸 */
function Machines({ exams }: { exams: Exam[] }) {
  if (!exams.length) return null
  return (
    <section className={cn(container, 'pt-24 md:pt-40')}>
      <h2 className={sectionTitle}>검사 장비와 방법</h2>
      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 md:mt-10 md:gap-x-6 lg:grid-cols-4">
        {exams.map(({ id, name, text, image }) => (
          <li key={id}>
            {image ? <Photo image={image} alt={name} sizes="(min-width: 1024px) 22vw, 45vw" className="aspect-square w-full" /> : null}
            <h3 className="mt-4 text-title-md font-bold">{name}</h3>
            <p className="mt-1 text-label leading-normal text-pretty text-soft-foreground">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
