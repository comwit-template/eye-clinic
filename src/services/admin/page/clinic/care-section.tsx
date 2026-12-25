'use client'

import { Chip } from '@/lib/components/ui/chip'
import type { Clinic } from '@/lib/clinic'
import { AdminSection, NumberInput, RowsEditor, TextInput } from '@/services/admin/_components'

const newId = () => crypto.randomUUID().slice(0, 8)

/** 진료와 비용. 검사판, 진료 안내, 검사 순서, 예약이 모두 이 목록을 쓴다. */
export function CareSection({ clinic, onChange }: { clinic: Clinic; onChange(change: Partial<Clinic>): void }) {
  const { treatments, exams, fees, feeText, chart } = clinic
  return (
    <>
      <AdminSection title="진료" description="걸리는 시간만큼 예약표를 비워요. 맨 앞은 처음 오시는 분의 진료로 두세요. 검사를 마치고 남는 시간이 의료진과 이야기하는 시간이에요. 효과를 약속하는 말, 후기, 할인은 의료법에 걸려요.">
        <RowsEditor
          rows={treatments}
          noun="진료"
          blank={() => ({ id: newId(), name: '', summary: '', minutes: 30, when: '', examIds: [], caution: '' })}
          onChange={(rows) => {
            // 없앤 진료를 여는 줄도 검사판에서 뺀다.
            const ids = new Set(rows.map(({ id }) => id))
            onChange({ treatments: rows, chart: { rows: chart.rows.filter(({ opens }) => ids.has(opens) || !treatments.some(({ id }) => id === opens)) } })
          }}
        >
          {(row, change) => (
            <>
              <TextInput label="진료 이름" value={row.name} onChange={(name) => change({ name })} />
              <NumberInput label="걸리는 시간" unit="분, 10분 단위" value={row.minutes} onChange={(minutes) => change({ minutes })} />
              <TextInput label="한 줄 설명" value={row.summary} onChange={(summary) => change({ summary })} />
              <TextInput label="어떤 때" multiline value={row.when} onChange={(when) => change({ when })} />
              <div role="group" aria-label="받는 검사" className="space-y-2">
                <p className="text-label font-semibold">받는 검사 ({exams.reduce((sum, exam) => sum + (row.examIds.includes(exam.id) ? exam.minutes : 0), 0)}분)</p>
                <div className="flex flex-wrap gap-2">
                  {exams.map(({ id, name }) => {
                    const on = row.examIds.includes(id)
                    return <Chip key={id} variant="outline" selected={on} aria-pressed={on} onClick={() => change({ examIds: on ? row.examIds.filter((item) => item !== id) : [...row.examIds, id] })} className="h-10 px-4">{name || '이름 없는 검사'}</Chip>
                  })}
                </div>
              </div>
              <div className="sm:col-span-2"><TextInput label="부작용과 주의할 점" multiline value={row.caution} onChange={(caution) => change({ caution })} /></div>
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="비용 안내" description="건강보험이 되지 않는 진료의 비용은 홈페이지에 알려야 해요.">
        <TextInput label="건강보험이 되는 진료" multiline value={feeText} onChange={(value) => onChange({ feeText: value })} />
        <RowsEditor rows={fees} noun="비용" blank={() => ({ name: '', price: '', note: '' })} onChange={(rows) => onChange({ fees: rows })}>
          {(row, change) => (
            <>
              <TextInput label="항목" value={row.name} onChange={(name) => change({ name })} />
              <TextInput label="비용" value={row.price} placeholder="50,000원" onChange={(price) => change({ price })} />
              <div className="sm:col-span-2"><TextInput label="덧붙일 말" value={row.note} onChange={(note) => change({ note })} /></div>
            </>
          )}
        </RowsEditor>
      </AdminSection>
    </>
  )
}
