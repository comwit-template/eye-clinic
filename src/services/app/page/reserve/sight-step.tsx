'use client'

import { sampleSite } from '@/lib/site-mode'
import { Button } from '@/lib/components/ui/button'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Label } from '@/lib/components/ui/label'
import type { Clinic, Treatment } from '@/lib/clinic'
import { pageTitle, SightPicker } from '@/services/app/_components'

/** 어디가 흐린지 고르기. 비워 두어도 다음으로 간다. 고른 것이 있을 때만 민감정보 동의를 묻는다. */
export function SightStep({ clinic, treatment, picked, agreed, error, onAgree, onSkip }: { clinic: Clinic; treatment: Treatment | null; picked: boolean; agreed: boolean; error?: string; onAgree(on: boolean): void; onSkip(): void }) {
  return (
    <>
      <h1 className={pageTitle}>{clinic.focus.title}</h1>
      <p className="mt-3 max-w-lg text-body text-pretty text-soft-foreground">{clinic.focus.text} 거리 선택은 건너뛸 수 있습니다.</p>
      <div className="mt-8 md:mt-10">
        <SightPicker clinic={clinic} treatment={treatment ?? undefined}>
          {picked ? (
            <div id="sight-agreed" className="mt-9 border-t-2 border-foreground pt-5">
              <Label className="flex min-h-11 items-center gap-3 text-body font-bold">
                <Checkbox checked={agreed} onCheckedChange={(on) => onAgree(on === true)} className="size-5" />
                {sampleSite ? '문진 체험을 위한 민감정보 이용에 동의합니다' : '의료진의 문진 정보 이용에 동의합니다'}
              </Label>
              <p className="pl-8 text-label leading-normal text-pretty text-muted-foreground">{sampleSite ? '선택한 거리와 답변은 이 창에서만 사용하며 안과로 보내거나 예약 내역에 저장하지 않습니다.' : '선택한 거리와 답변은 건강에 관한 민감정보입니다. 의료진은 진료 준비에만 사용하고 진료 완료 또는 예약 취소 시 삭제합니다.'} 동의하지 않아도 선택을 지우고 예약할 수 있습니다.</p>
              {error ? <p role="alert" className="mt-1.5 pl-8 text-label text-destructive">{error}</p> : null}
            </div>
          ) : null}
          <Button type="button" variant="link" className="mt-6 h-11 px-0 text-body font-semibold underline decoration-1 underline-offset-[7px]" onClick={onSkip}>
            {picked ? '선택 지우고 건너뛰기' : '건너뛰기'}
          </Button>
        </SightPicker>
      </div>
    </>
  )
}
