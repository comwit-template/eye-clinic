'use client'

import { CHART_PLACES, type Clinic } from '@/lib/clinic'
import { AdminSection, PickChips, RowsEditor, TextInput } from '@/services/admin/_components'

/** 검사판의 줄. 맨 윗줄의 눈은 늘 진료 화면을 연다. */
export function ChartSection({ clinic, onChange }: { clinic: Clinic; onChange(chart: Clinic['chart']): void }) {
  const { chart, treatments } = clinic
  const places = [...Object.entries(CHART_PLACES), ...treatments.map(({ id, name }) => [id, name || '이름 없는 진료'] as [string, string])]
  const nameOf = (id: string) => places.find(([key]) => key === id)?.[1] ?? ''
  return (
    <AdminSection title="검사판" description="위에서 아래로 갈수록 글자가 작아져요. 맨 윗줄의 눈은 그대로 있고, 그 아래로 세 줄부터 여섯 줄까지 놓을 수 있어요.">
      <RowsEditor rows={chart.rows} noun="줄" blank={() => ({ label: '', opens: '' })} onChange={(rows) => onChange({ rows })}>
        {(row, change) => (
          <>
            <TextInput label="줄 글자" value={row.label} helperText="아홉 글자까지. 윗줄일수록 짧은 말이 어울려요." onChange={(label) => change({ label })} />
            <div className="sm:col-span-2"><PickChips label="누르면 여는 곳" options={places.map(([, name]) => name)} value={nameOf(row.opens)} onChange={(name) => change({ opens: places.find(([, other]) => other === name)?.[0] ?? '' })} /></div>
          </>
        )}
      </RowsEditor>
    </AdminSection>
  )
}
