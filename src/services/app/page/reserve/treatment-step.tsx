'use client'

import { Button } from '@/lib/components/ui/button'
import type { Clinic } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { figure, pageTitle } from '@/services/app/_components'
import { useSight } from '@/services/app/state/sight'
import type { Draft } from './use-draft'

/** 줄을 누르면 바로 다음으로 간다. 앞에서 고른 거리가 있으면 함께 가고 있다고 알린다. */
export function TreatmentStep({ clinic, draft: { treatment: picked, go } }: { clinic: Clinic; draft: Draft }) {
  const count = useSight((state) => ({ count: state.sight.spots.length })).count
  return (
    <>
      <h1 className={pageTitle}>진료 선택</h1>
      <p className="mt-3 text-body text-pretty text-soft-foreground">처음 방문하거나 어떤 진료가 맞을지 모르겠다면 첫 번째 진료 항목을 선택하세요.</p>
      {count ? <p className="mt-2 text-label text-muted-foreground">선택한 거리 {count}곳은 예약 전에 변경할 수 있습니다.</p> : null}
      <ul className="mt-8 border-t-2 border-foreground md:mt-12">
        {clinic.treatments.map(({ id, name, summary, minutes }) => (
          <li key={id} className="border-b border-border">
            <Button
              type="button"
              variant="plain"
              size="none"
              aria-pressed={picked?.id === id}
              onClick={() => go({ treatment: id, at: null, step: 'time' }, 'push')}
              className="grid min-h-20 w-full grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 px-1 py-4 text-left whitespace-normal hover:bg-primary hover:text-primary-foreground md:min-h-26 md:grid-cols-[1.1fr_1fr_auto] md:px-6"
            >
              <span className="text-[1.5rem] leading-tight font-bold tracking-[0.05em] md:text-[2.25rem]">{name}</span>
              <span className="text-label leading-normal opacity-75 max-md:order-last max-md:col-span-2 md:text-body">{summary}</span>
              <span className={cn('text-body', figure)}>{minutes}분</span>
            </Button>
          </li>
        ))}
      </ul>
    </>
  )
}
