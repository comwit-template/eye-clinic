import { model } from '@comwit/state'
import type { SharpState } from './types'

/** 또렷하게 보기. 켜면 검사판과 초점 장면의 흐림이 모두 사라진다. */
export const sharp = model<SharpState>({ on: false })
