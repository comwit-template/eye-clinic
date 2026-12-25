'use client'

import { useHydrated } from '@/lib/use-hydrated'
import { useSharp } from '@/services/app/state/sharp'

/** 또렷하게 보기를 켰는지. 켜 둔 것은 이 브라우저에만 있으므로 서버가 그린 화면을 이어받은 뒤에 반영한다. */
export function useClear(): boolean {
  const on = useSharp((state) => ({ on: state.on })).on
  return useHydrated() && on
}
