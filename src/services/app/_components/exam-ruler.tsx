import type { CSSProperties } from 'react'
import { visitParts, type Clinic, type Spot, type Treatment } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { figure } from './styles'

/** 문을 열고 나갈 때까지를 세운 눈금자. 한 눈금이 5분이고, 오래 걸리는 검사일수록 길다. */
export function ExamRuler({ clinic, treatment, spots, className }: { clinic: Clinic; treatment: Treatment; spots?: Spot[]; className?: string }) {
  const parts = visitParts(clinic, treatment, spots)
  const last = parts.at(-1)
  const total = last ? last.from + last.minutes : treatment.minutes
  const dilates = parts.some(({ exam }) => exam?.dilates)
  return (
    <div className={className}>
      <ol className="border-t-2 border-foreground">
        {parts.map(({ from, minutes, exam }) => (
          <li key={exam?.id ?? 'talk'} style={{ '--minutes': minutes } as CSSProperties} className="grid min-h-[max(4.25rem,calc(var(--minutes)*0.3rem))] grid-cols-[4.25rem_1fr_auto] gap-x-4 border-b border-border">
            <span className={cn('relative pt-3.5 pl-6 text-label text-muted-foreground', figure)}>
              <span aria-hidden="true" style={{ backgroundSize: `100% calc(100% / ${Math.max(1, Math.round(minutes / 5))})` }} className={cn('absolute inset-y-0 left-0 w-3.5 border-l-2 border-foreground', exam?.dilates ? 'bg-foreground' : 'bg-[linear-gradient(var(--ink)_1px,transparent_1px)]')} />
              {from}분
            </span>
            <span className="py-3.5">
              <span className="block text-title-md font-bold">{exam?.name ?? '진료 상담'}</span>
              <span className="mt-0.5 block text-label leading-normal text-pretty text-soft-foreground">{exam?.text ?? '검사 결과를 확인하고 다음 진료 계획을 상의합니다.'}</span>
            </span>
            <span className={cn('pt-3.5 text-body', figure)}>{minutes}분</span>
          </li>
        ))}
        <li className={cn('flex justify-between pt-3 text-title-md font-bold', figure)}><span className="font-sans">예상 소요 시간</span><span>약 {total}분</span></li>
      </ol>
      {dilates ? <p className="mt-5 border-l-[3px] border-foreground pl-4 text-body font-semibold text-pretty">{clinic.dilation}</p> : null}
    </div>
  )
}
