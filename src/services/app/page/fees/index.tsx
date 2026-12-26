'use client'

import { sampleSite } from '@/lib/site-mode'
import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { ChartHead, container, figure } from '@/services/app/_components'
import { useClinic } from '@/services/app/state/clinic'

export default function Fees() {
  const clinic = useClinic((state) => ({ view: state.view.suspend() }))
  if (!clinic.view.data) return null
  const { fees, feeText, contact } = clinic.view.data.clinic
  return (
    <div className="pb-24 md:pb-40">
      <ChartHead title="비용" lines={['진료비는 진료 당일 안과에서 결제합니다.']} />
      <div className={container}>
        <div className="mx-auto max-w-4xl">
          {feeText ? (
            <div className="mb-14">
              <h2 className="text-title-lg font-bold md:text-[1.75rem]">건강보험 적용 진료</h2>
              <p className="mt-3 max-w-lg text-body text-pretty text-soft-foreground">{feeText}</p>
            </div>
          ) : null}
          <h2 className="text-title-lg font-bold md:text-[1.75rem]">비급여 항목</h2>
          {fees.length ? (
            <dl className="mt-5 border-t-2 border-foreground">
              {fees.map(({ name, price, note }) => (
                <div key={name} className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 border-b border-border py-5">
                  <dt className="text-title-md font-bold md:text-title-lg">{name}</dt>
                  <dd className={cn('text-right text-title-md md:text-title-lg', figure)}>{price}</dd>
                  {note ? <dd className="col-span-2 mt-1 text-label text-pretty text-muted-foreground">{note}</dd> : null}
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-3 text-body text-soft-foreground">비급여 항목은 안과에 문의해 주세요.</p>
          )}
          {sampleSite ? null : <p className="mt-6 text-label text-pretty text-muted-foreground">비용 문의는 <a href={`tel:${contact.phone}`} className="tabular-nums underline underline-offset-4">{contact.phone}</a>로 전화해 주세요.</p>}
          <Button asChild className="mt-10 h-13 px-8 text-body font-medium"><Link href="/reserve">진료 선택</Link></Button>
        </div>
      </div>
    </div>
  )
}
