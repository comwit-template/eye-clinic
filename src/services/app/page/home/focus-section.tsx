'use client'

import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import type { Clinic } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { container, SightPicker } from '@/services/app/_components'
import { useSight } from '@/services/app/state/sight'

/** 고른 거리는 예약의 거리 단계에 그대로 있다. */
export function FocusSection({ clinic }: { clinic: Clinic }) {
  const count = useSight((state) => ({ count: state.sight.spots.length })).count
  const { title, text, treatmentId } = clinic.focus
  return (
    <section id="focus" className="scroll-mt-14 pt-20 md:pt-32 lg:scroll-mt-18">
      <div className={cn(container, 'text-center')}>
        <h2 className="-mr-[0.06em] text-[clamp(2rem,9.5vw,3rem)] leading-[1.2] font-extrabold tracking-[0.06em] md:text-[clamp(3.5rem,6.6vw,6rem)]">{title}</h2>
        {text ? <p className="mx-auto mt-4 max-w-md text-body text-pretty text-soft-foreground md:mt-6 md:max-w-none md:text-title-lg md:font-medium">{text}</p> : null}
      </div>
      <div className="mx-auto mt-9 max-w-[1440px] px-5 sm:px-10 md:mt-14 lg:px-16">
        <SightPicker clinic={clinic}>
          <Button asChild variant={count ? 'default' : 'outline'} className="mt-10 h-14 w-full px-8 text-title-md sm:w-auto">
            <Link href={count ? `/reserve?treatment=${treatmentId}` : '/reserve'}>{count ? '이 거리를 담아 예약하기' : '고르지 않고 예약하기'}</Link>
          </Button>
          <p className="mt-4 text-label leading-normal text-pretty text-muted-foreground">고른 거리는 의료진만 봐요. 검사는 오셔서 해요.</p>
        </SightPicker>
      </div>
    </section>
  )
}
