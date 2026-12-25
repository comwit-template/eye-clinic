'use client'

export * from './types'

import { create } from '@comwit/state'
import { turnActions } from './actions/turn'
import { sharp } from './model'
import type { SharpActions, SharpState } from './types'

export const useSharp = create<SharpState, SharpActions>(sharp, { actions: [turnActions] })
