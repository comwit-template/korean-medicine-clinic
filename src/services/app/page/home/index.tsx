'use client'

import { useClinic } from '@/services/app/state/clinic'
import { DaySection } from './day-section'
import { DoctorRow } from './doctor-row'
import { Hero } from './hero'
import { NearDays } from './near-days'
import { ToolGrid } from './tool-grid'
import { VisitPreview } from './visit-preview'

export default function Home() {
  const clinic = useClinic((state) => ({ view: state.view.suspend() }))
  if (!clinic.view.data) return null
  const { clinic: info, doctors } = clinic.view.data
  return (
    <>
      <Hero clinic={info} doctors={doctors} />
      <DaySection day={info.day} />
      <VisitPreview visit={info.visit} />
      <ToolGrid tools={info.tools} />
      <DoctorRow doctors={doctors} />
      <NearDays clinic={info} doctors={doctors} />
    </>
  )
}
