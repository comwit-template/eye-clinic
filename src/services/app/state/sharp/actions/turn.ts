import { action } from '@comwit/state'
import { sharp } from '../model'
import type { SharpActions } from '../types'

const KEY = 'nearfar:sharp'

export const turnActions = action<SharpActions>(({ state }) => {
  class TurnActions {
    private model = state(sharp)

    restore() {
      try {
        this.model.on = localStorage.getItem(KEY) === 'on'
      } catch {
        // 저장이 막혀 있으면 이 창에서만 기억한다.
      }
    }
    turn(on: boolean) {
      this.model.on = on
      try {
        localStorage.setItem(KEY, on ? 'on' : 'off')
      } catch {
        // 위와 같다.
      }
    }
  }
  return new TurnActions()
})
