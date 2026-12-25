import { cn } from '@/lib/utils'

/** 시력검사의 끊어진 고리. 고르면 틈이 닫히고 가운데가 찬다. */
export function Ring({ on, className }: { on: boolean; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className={cn('size-5 shrink-0', className)}>
      <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="4" pathLength="100" strokeDasharray={on ? '100 0' : '92 8'} strokeDashoffset={on ? 0 : -4} className="transition-[stroke-dasharray] duration-300" />
      <circle cx="10" cy="10" r="4" fill="currentColor" className={cn('origin-center transition-transform duration-300', on ? 'scale-100' : 'scale-0')} />
    </svg>
  )
}
