'use client'

import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { useSharp } from '@/services/app/state/sharp'
import { useClear } from './use-clear'

/** 검은 테두리에 붙은 스위치. 켜면 흐림이 모두 사라지고 다음에 와도 그대로다. */
export function SharpSwitch({ className }: { className?: string }) {
  const on = useClear()
  const { turn } = useSharp((state) => ({ turn: state.actions.turn }))
  return (
    <Button type="button" variant="plain" size="none" role="switch" aria-checked={on} onClick={() => turn(!on)} className={cn('h-11 gap-2.5 text-label font-medium whitespace-nowrap text-white', className)}>
      <span aria-hidden="true" className="flex h-4 w-7 items-center border border-white p-0.5">
        <span className={cn('h-full w-1/2 bg-white transition-transform duration-200', on ? 'translate-x-full' : 'opacity-60')} />
      </span>
      또렷하게 보기
    </Button>
  )
}
