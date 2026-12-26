'use client'

import Link from 'next/link'
import { clock, WEEKDAYS, weekday, workSpans, type Day } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { weekRates, type Clinic, type Doctor } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { ChartHead, container, DoctorPhoto, hasDoctorPhotoSlot, sectionTitle } from '@/services/app/_components'
import { useClinic } from '@/services/app/state/clinic'

export default function Doctors() {
  const clinic = useClinic((state) => ({ view: state.view.suspend() }))
  if (!clinic.view.data) return null
  const { clinic: info, doctors } = clinic.view.data
  return (
    <div className="pb-24 md:pb-40">
      <ChartHead title="의료진" lines={['진료 항목과 요일별 시간을 확인하세요. 담당 지정은 선택 사항입니다.']} />
      <div className="border-t border-border">
        {doctors.map((doctor, index) => (
          <section key={doctor.id} id={doctor.slug} className="scroll-mt-13 border-b border-border md:scroll-mt-26 lg:scroll-mt-18">
            <div className={cn('mx-auto grid max-w-[1440px]', hasDoctorPhotoSlot(doctor) && 'max-md:grid-cols-[clamp(112px,32vw,160px)_minmax(0,1fr)] max-md:gap-4 max-md:p-5 md:grid-cols-2')}>
              <DoctorPhoto doctor={doctor} eager={index === 0} sizes="(min-width: 768px) 50vw, clamp(112px, 32vw, 160px)" className="md:border-r md:border-border" />
              <div className={cn('flex flex-col px-5 py-8 sm:px-10 lg:px-16', hasDoctorPhotoSlot(doctor) && 'max-md:p-0 md:py-14 lg:py-20', !doctor.photo && 'md:self-center')}>
                {doctor.role ? <p className="text-label text-muted-foreground">{doctor.role}</p> : null}
                <h2 className="mt-1 text-[1.625rem] leading-tight font-extrabold tracking-[0.08em] md:text-[2.5rem] lg:text-[4rem]">{doctor.name}</h2>
                {doctor.line ? <p className="mt-5 text-title-lg font-bold text-pretty md:text-[1.5rem]">{doctor.line}</p> : null}
                {doctor.intro ? <p className="mt-3 max-w-md text-body text-pretty text-soft-foreground">{doctor.intro}</p> : null}
                {doctor.career.length ? (
                  <ul className="mt-8 border-t border-border text-label text-soft-foreground">
                    {doctor.career.map((line) => <li key={line} className="border-b border-border py-3">{line}</li>)}
                  </ul>
                ) : null}
                <ul aria-label="진료 항목" className="mt-3 flex flex-wrap gap-1.5 md:mt-auto md:gap-2.5 md:pt-10">
                  {info.treatments.filter(({ id }) => doctor.treatmentIds.includes(id)).map(({ id, name }) => <li key={id} className="border border-input px-2 py-1 text-label font-medium md:px-3.5 md:py-2.5">{name}</li>)}
                </ul>
                <Button asChild className="mt-4 self-start px-3 text-body font-medium max-md:min-h-12 max-md:max-w-full max-md:py-2 max-md:whitespace-normal md:mt-8 md:h-13 md:px-8"><Link href={`/reserve?doctor=${doctor.slug}`}>{doctor.name} 진료 선택</Link></Button>
              </div>
            </div>
          </section>
        ))}
      </div>
      <Timetable clinic={info} doctors={doctors} />
    </div>
  )
}

/** 의료진마다의 한 주. 점심시간과 안과가 쉬는 요일은 이미 뺀 시간이다. */
function Timetable({ clinic, doctors }: { clinic: Clinic; doctors: Doctor[] }) {
  // 2028-01-03 은 월요일이다. 공휴일을 빼고 요일의 시간만 보려고 정해 둔 한 주를 쓴다.
  const week: Day[] = Array.from({ length: 6 }, (_, index) => `2028-01-0${index + 3}`)
  const hours = { ...clinic.hours, closures: [] }
  return (
    <section className={cn(container, 'pt-20 md:pt-32')}>
      <h2 className={sectionTitle}>진료 시간표</h2>
      <div className="-mx-5 mt-6 no-scrollbar overflow-x-auto px-5 sm:-mx-10 sm:px-10 md:mt-8 lg:mx-0 lg:px-0">
        <table className="w-full min-w-[47rem] border-t-2 border-foreground text-body tabular-nums">
          <thead>
            <tr className="border-b border-border text-label text-muted-foreground">
              <th scope="col" className="sticky left-0 z-raised w-24 bg-background py-3 text-left font-normal">담당</th>
              {week.map((day) => <th key={day} scope="col" className="py-3 text-left font-normal">{WEEKDAYS[weekday(day)]}</th>)}
            </tr>
          </thead>
          <tbody>
            {doctors.map((doctor) => (
              <tr key={doctor.id} className="border-b border-border align-top">
                <th scope="row" className="sticky left-0 z-raised bg-background py-4 text-left text-title-md font-bold">{doctor.name}</th>
                {week.map((day) => {
                  const spans = workSpans(hours, weekRates(doctor.week), day)
                  return (
                    <td key={day} className="py-4 text-label leading-6 text-soft-foreground">
                      {spans.length ? spans.map(([from, to]) => <span key={from} className="block whitespace-nowrap">{clock(from)}–{clock(to)}</span>) : <span className="text-subtle-foreground">–</span>}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
