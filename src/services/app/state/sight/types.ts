import type { Sight, Spot } from '@/lib/clinic'

export type SightState = {
  /** 고르는 중인 거리와 덧붙인 말 */
  sight: Sight
}

export type SightActions = {
  /** 거리를 넣거나 뺀다. */
  toggle(spot: Spot): void
  /** 언제 그런지와 쓰는 것. 같은 말을 다시 누르면 비운다. */
  say(key: 'when' | 'wears', word: string): void
  clear(): void
}
