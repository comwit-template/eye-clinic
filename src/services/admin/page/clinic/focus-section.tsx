'use client'

import { useState } from 'react'
import { SPOTS, type Clinic, type Focus, type Spot } from '@/lib/clinic'
import { AdminSection, ImageField, NumberInput, PickChips, TextInput } from '@/services/admin/_components'

const SIDES = { wide: '넓은 화면', tall: '휴대폰' } as const
const PLACE: Record<Spot, string> = { near: '가까운 곳', middle: '가운데', far: '먼 곳' }

/** 어디가 흐린지 고르기. 세 거리의 이름과 고를 말, 겹쳐 놓는 사진 세 장과 그 위에 얹는 글자의 자리 */
export function FocusSection({ clinic, onChange }: { clinic: Clinic; onChange(change: Partial<Focus>): void }) {
  const { focus, treatments } = clinic
  const [side, setSide] = useState<keyof typeof SIDES>('wide')
  const { images, labels } = focus[side]
  const scene = (change: Partial<Focus['wide']>) => onChange({ [side]: { ...focus[side], ...change } })
  return (
    <AdminSection title="어디가 흐린지 고르기" description="병 이름 대신 거리와 평소에 쓰는 말을 적어 주세요. 손님이 고른 것은 의료진만 볼 수 있어요.">
      <TextInput label="제목" value={focus.title} onChange={(title) => onChange({ title })} />
      <TextInput label="글" multiline value={focus.text} onChange={(text) => onChange({ text })} />
      <div className="grid gap-4 sm:grid-cols-2">
        {SPOTS.flatMap((spot) => [
          <TextInput key={spot} label={`${PLACE[spot]}의 이름`} value={focus.spots[spot].name} onChange={(name) => onChange({ spots: { ...focus.spots, [spot]: { ...focus.spots[spot], name } } })} />,
          <TextInput key={`${spot}-distance`} label="거리" value={focus.spots[spot].distance} onChange={(distance) => onChange({ spots: { ...focus.spots, [spot]: { ...focus.spots[spot], distance } } })} />,
        ])}
        <TextInput label="언제 더 그런지 고를 말" multiline helperText="한 줄에 하나씩, 여섯 줄까지 적어 주세요." value={focus.when.join('\n')} onChange={(value) => onChange({ when: value.split('\n') })} />
        <TextInput label="무엇을 쓰는지 고를 말" multiline helperText="한 줄에 하나씩, 여섯 줄까지 적어 주세요." value={focus.wears.join('\n')} onChange={(value) => onChange({ wears: value.split('\n') })} />
      </div>
      <PickChips label="거리를 고르고 예약하면 이어질 진료" options={treatments.map(({ name }) => name)} value={treatments.find(({ id }) => id === focus.treatmentId)?.name ?? ''} onChange={(name) => onChange({ treatmentId: treatments.find((item) => item.name === name)?.id ?? '' })} />
      <PickChips label="초점 장면" options={Object.values(SIDES)} value={SIDES[side]} onChange={(label) => setSide(label === SIDES.wide ? 'wide' : 'tall')} />
      <p className="text-body-sm text-muted-foreground">세 장의 크기가 같아야 해요. 가운데와 가까운 곳은 바탕이 투명한 PNG나 WebP로 올려 주세요. 자리는 왼쪽 위에서 잰 %예요.</p>
      {SPOTS.map((spot) => {
        const move = (change: Partial<(typeof labels)[Spot]>) => scene({ labels: { ...labels, [spot]: { ...labels[spot], ...change } } })
        return (
          <div key={`${side}-${spot}`} className="flex flex-wrap items-end gap-6 border-t border-border pt-5">
            <ImageField label={`${PLACE[spot]} 사진 (${side === 'wide' ? '가로 16:9' : '세로 4:5'})`} image={images[spot]} onChange={(image) => image && scene({ images: { ...images, [spot]: image } })} />
            <div className="grid min-w-64 flex-1 grid-cols-3 gap-3">
              <NumberInput label="글자 가로" unit="%" value={Math.round(labels[spot].x)} onChange={(x) => move({ x })} />
              <NumberInput label="글자 세로" unit="%" value={Math.round(labels[spot].y)} onChange={(y) => move({ y })} />
              <NumberInput label="글자 크기" unit="1–12" value={Math.round(labels[spot].size)} onChange={(size) => move({ size })} />
            </div>
          </div>
        )
      })}
    </AdminSection>
  )
}
