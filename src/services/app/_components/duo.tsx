import { cn } from '@/lib/utils'

/** 적록 검사의 두 색. 고른 시각을 알릴 때만 작게 찍는다. 색으로만 알리지 않도록 늘 글자 옆에 둔다. */
export function Duo({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn('inline-flex shrink-0 align-middle', className)}>
      <span className="size-1.5 bg-duo-red" />
      <span className="size-1.5 bg-duo-green" />
    </span>
  )
}
