import { cn } from '@/lib/utils'
import { container } from './styles'

/** 안쪽 화면의 첫머리. 검사표처럼 가운데에 놓고 아래로 갈수록 작아진다. */
export function ChartHead({ title, lines, children }: { title: string; lines: string[]; children?: React.ReactNode }) {
  return (
    <header className={cn(container, 'pt-12 pb-10 text-center md:pt-24 md:pb-16')}>
      <h1 className="-mr-[0.1em] text-[clamp(2.75rem,13vw,4rem)] leading-[1.1] font-extrabold tracking-[0.1em] text-balance md:text-[clamp(5rem,9vw,8.5rem)]">{title}</h1>
      {lines.map((line, index) => (
        <p key={line} className={cn('mx-auto text-pretty', index ? 'mt-3 max-w-xl text-body text-soft-foreground' : 'mt-5 max-w-3xl text-[1.25rem] leading-snug font-bold tracking-[0.04em] md:mt-8 md:text-[2rem]')}>{line}</p>
      ))}
      {children}
    </header>
  )
}
