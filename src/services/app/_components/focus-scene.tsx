'use client'

import type { CSSProperties } from 'react'
import { SPOTS, type Focus, type Spot } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { useClear } from './use-clear'
import css from './focus-scene.module.css'

const WIDE = '(min-width: 768px), (max-height: 620px)'
/** 먼 것부터 쌓는다. */
const STACK = [...SPOTS].reverse()

/**
 * 책, 모니터, 길 건너 간판이 한 장면에 있다. aim 이 있으면 그 거리에 초점이 맞고 나머지가 풀린다.
 * aim 이 없으면 고른 거리만 흐리다. 고르는 단추는 따로 있으므로 화면 읽기에서는 건너뛴다.
 */
export function FocusScene({ focus, spots, aim, onPick }: { focus: Focus; spots: Spot[]; aim: Spot | null; onPick(spot: Spot): void }) {
  const clear = useClear()
  const out = (spot: Spot) => (aim ? Math.abs(SPOTS.indexOf(aim) - SPOTS.indexOf(spot)) * 0.8 : spots.includes(spot) ? 1 : 0)
  return (
    <div aria-hidden="true" className={cn(css.scene, clear && css.clear)}>
      {STACK.map((spot) => {
        const [wide, tall] = [focus.wide.images[spot], focus.tall.images[spot]]
        const [w, t] = [focus.wide.labels[spot], focus.tall.labels[spot]]
        const { name, distance } = focus.spots[spot]
        return (
          <div key={spot} className={css.layer} style={{ '--out': out(spot) } as CSSProperties} data-spot={spot}>
            <picture>
              <source media={WIDE} srcSet={wide.url} width={wide.width} height={wide.height} />
              <img src={tall.url} width={tall.width} height={tall.height} alt="" loading="lazy" />
            </picture>
            <div role="presentation" className={css.label} style={{ '--wx': w.x, '--wy': w.y, '--ws': w.size, '--tx': t.x, '--ty': t.y, '--ts': t.size } as CSSProperties} onClick={() => onPick(spot)}>
              {name}
              <small>{distance}</small>
            </div>
          </div>
        )
      })}
    </div>
  )
}
