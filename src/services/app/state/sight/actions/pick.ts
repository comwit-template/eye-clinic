import { action } from '@comwit/state'
import { emptySight, toggleSpot, type Spot } from '@/lib/clinic'
import { sight } from '../model'
import type { SightActions } from '../types'

export const pickActions = action<SightActions>(({ state }) => {
  class PickActions {
    private model = state(sight)

    toggle(spot: Spot) {
      this.model.sight = toggleSpot(this.model.sight, spot)
    }
    say(key: 'when' | 'wears', word: string) {
      const now = this.model.sight
      this.model.sight = { ...now, [key]: now[key] === word ? '' : word }
    }
    clear() {
      this.model.sight = emptySight
    }
  }
  return new PickActions()
})
