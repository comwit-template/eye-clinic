'use client'

export * from './types'

import { create } from '@comwit/state'
import { pickActions } from './actions/pick'
import { sight } from './model'
import type { SightActions, SightState } from './types'

export const useSight = create<SightState, SightActions>(sight, { actions: [pickActions] })
