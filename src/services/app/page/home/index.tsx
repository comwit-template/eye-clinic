'use client'

import { useClinic } from '@/services/app/state/clinic'
import { Chart } from './chart'
import { DoctorRow } from './doctor-row'
import { FocusSection } from './focus-section'
import { NearDays } from './near-days'
import { RoomRow } from './room-row'

export default function Home() {
  const clinic = useClinic((state) => ({ view: state.view.suspend() }))
  if (!clinic.view.data) return null
  const { clinic: info, doctors } = clinic.view.data
  return (
    <>
      <Chart clinic={info} doctors={doctors} />
      <FocusSection clinic={info} />
      <RoomRow rooms={info.rooms} />
      <DoctorRow doctors={doctors} />
      <NearDays clinic={info} doctors={doctors} />
    </>
  )
}
