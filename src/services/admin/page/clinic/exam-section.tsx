'use client'

import { Checkbox } from '@/lib/components/ui/checkbox'
import { Chip } from '@/lib/components/ui/chip'
import { Label } from '@/lib/components/ui/label'
import { SPOTS, type Clinic, type Exam } from '@/lib/clinic'
import { AdminSection, ImageField, NumberInput, RowsEditor, TextInput } from '@/services/admin/_components'

const newId = () => crypto.randomUUID().slice(0, 8)

/** 검사 목록. 진료마다 여기에서 받는 검사를 고르고, 이 차례대로 눈금자에 놓인다. */
export function ExamSection({ clinic, onChange }: { clinic: Clinic; onChange(change: Partial<Clinic>): void }) {
  const { exams, treatments, focus } = clinic
  return (
    <AdminSection title="검사" description="하는 차례대로 놓아 주세요. 진료마다 받는 검사는 아래 진료에서 골라요.">
      <RowsEditor
        rows={exams}
        noun="검사"
        blank={(): Exam => ({ id: newId(), name: '', minutes: 5, text: '', dilates: false, spots: [], image: null })}
        onChange={(rows) => {
          // 없앤 검사는 진료에서도 뺀다.
          const ids = new Set(rows.map(({ id }) => id))
          onChange({ exams: rows, treatments: treatments.map((item) => ({ ...item, examIds: item.examIds.filter((id) => ids.has(id)) })) })
        }}
      >
        {(row, change) => (
          <>
            <TextInput label="검사 이름" value={row.name} onChange={(name) => change({ name })} />
            <NumberInput label="걸리는 시간" unit="분" value={row.minutes} onChange={(minutes) => change({ minutes })} />
            <div className="sm:col-span-2"><TextInput label="설명" value={row.text} helperText="무엇을 하게 되는지 적어 주세요. 효과를 약속하는 말은 넣지 않아요." onChange={(value) => change({ text: value })} /></div>
            <div role="group" aria-label="이 거리를 골랐을 때만" className="space-y-2">
              <p className="text-label font-semibold">이 거리를 골랐을 때만 (비우면 늘 해요)</p>
              <div className="flex flex-wrap gap-2">
                {SPOTS.map((spot) => {
                  const on = row.spots.includes(spot)
                  return <Chip key={spot} variant="outline" selected={on} aria-pressed={on} onClick={() => change({ spots: SPOTS.filter((item) => (item === spot) !== row.spots.includes(item)) })} className="h-10 px-4">{focus.spots[spot].name}</Chip>
                })}
              </div>
            </div>
            <Label className="flex min-h-11 items-center gap-2.5 self-end text-label"><Checkbox checked={row.dilates} onCheckedChange={(dilates) => change({ dilates: dilates === true })} /> 동공을 넓혀요</Label>
            <ImageField label="장비 사진 (정사각형 1:1, 없어도 돼요)" image={row.image} removable onChange={(image) => change({ image })} />
          </>
        )}
      </RowsEditor>
      <TextInput label="동공을 넓히는 검사 안내" multiline value={clinic.dilation} helperText="동공을 넓히는 검사가 들어 있으면 저절로 함께 나와요." onChange={(dilation) => onChange({ dilation })} />
    </AdminSection>
  )
}
