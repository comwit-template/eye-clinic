'use client'

import { useEffect, useRef, useState } from 'react'
import { Button } from '@/lib/components/ui/button'
import { SPOTS, type Clinic, type Spot, type Treatment } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { useSight } from '@/services/app/state/sight'
import { ExamRuler } from './exam-ruler'
import { FocusScene } from './focus-scene'
import { Ring } from './ring'

/** 초점이 맞은 채로 머무는 시간. 그 뒤에 풀린다. */
const HOLD = 1100
const NAMES = ['text-title-lg md:text-[1.75rem]', 'text-title-md md:text-[1.5rem]', 'text-title-sm md:text-[1.25rem]']

/**
 * 어디가 흐린지 고르기. 고른 거리에 초점이 맞았다가 풀리고, 받게 될 검사가 눈금자에 나온다.
 * 시력을 재거나 병 이름을 짐작하지 않는다. 고른 것은 이 창에만 있다가 예약에 담긴다.
 */
export function SightPicker({ clinic, treatment: selected, children }: { clinic: Clinic; treatment?: Treatment; /** 고르는 자리 아래에 두는 것 */ children?: React.ReactNode }) {
  const { focus } = clinic
  const { sight, actions } = useSight((state) => ({ sight: state.sight, actions: state.actions }))
  const [aim, setAim] = useState<Spot | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const treatment = selected ?? clinic.treatments.find(({ id }) => id === focus.treatmentId)!
  useEffect(() => () => clearTimeout(timer.current), [])

  function pick(spot: Spot) {
    clearTimeout(timer.current)
    // 뺄 때는 바로 또렷해지면 되므로 고를 때만 초점을 옮긴다.
    const adding = !sight.spots.includes(spot)
    setAim(adding ? spot : null)
    if (adding) timer.current = setTimeout(() => setAim(null), HOLD)
    actions.toggle(spot)
  }

  return (
    <div>
      {/* 넓은 화면에서는 장면과 고르는 단추가 한 화면에 함께 들어온다. */}
      <div className="mx-auto lg:max-w-[max(40rem,calc((100svh-12.5rem)*16/9))]">
        <FocusScene focus={focus} spots={sight.spots} aim={aim} onPick={pick} />
        <div role="group" aria-label="잘 안 보이는 거리" className="grid grid-cols-3 divide-x divide-white/25 border-2 border-case bg-case text-white">
          {SPOTS.map((spot, index) => {
            const on = sight.spots.includes(spot)
            const { name, distance } = focus.spots[spot]
            return (
              <Button key={spot} type="button" variant="plain" size="none" aria-pressed={on} onClick={() => pick(spot)} className={cn('min-h-20 flex-col items-start justify-center gap-1 px-4 py-3 text-left whitespace-normal focus-visible:z-raised md:min-h-28 md:flex-row md:items-center md:justify-start md:gap-4 md:px-6 lg:gap-5 lg:px-10', on ? 'bg-white text-black' : 'hover:bg-white/10')}>
                <Ring on={on} className="max-md:size-4" />
                <span className={cn('leading-tight font-bold tracking-[0.08em]', NAMES[index])}>{name} <span className="block text-label font-medium tracking-normal md:inline md:pl-1">{distance}</span></span>
              </Button>
            )
          })}
        </div>
      </div>
      <div className="grid gap-x-20 gap-y-14 pt-10 md:pt-16 lg:grid-cols-2">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="space-y-9">
            <Words title="언제 더 그런가요?" words={focus.when} value={sight.when} disabled={!sight.spots.length} onPick={(word) => actions.say('when', word)} />
            <Words title="무엇을 쓰세요?" words={focus.wears} value={sight.wears} disabled={!sight.spots.length} onPick={(word) => actions.say('wears', word)} />
          </div>
          {children}
        </div>
        <section>
          <h3 className="mb-5 text-title-lg font-bold">{treatment.name} 예상 검사 순서</h3>
          <ExamRuler clinic={clinic} treatment={treatment} spots={sight.spots} />
        </section>
      </div>
    </div>
  )
}

function Words({ title, words, value, disabled, onPick }: { title: string; words: string[]; value: string; disabled: boolean; onPick(word: string): void }) {
  return (
    <div role="group" aria-label={title}>
      <p className="text-title-lg font-bold">{title}</p>
      <div className="mt-4 grid grid-cols-2 gap-2 xl:grid-cols-4">
        {words.map((word) => {
          const on = word === value
          return (
            <Button key={word} type="button" variant="outline" aria-pressed={on} disabled={disabled} onClick={() => onPick(word)} className={cn('h-12 justify-start gap-3 px-4 text-body font-medium', on && 'border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground')}>
              <Ring on={on} className="size-3.5" /> {word}
            </Button>
          )
        })}
      </div>
    </div>
  )
}
