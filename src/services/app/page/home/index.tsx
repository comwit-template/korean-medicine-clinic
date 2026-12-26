'use client'

import { sampleSite } from '@/lib/site-mode'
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
    <div className="pb-20 md:pb-32">
      <Hero clinic={info} doctors={doctors} />
      <NearDays clinic={info} doctors={doctors} />
      <DaySection day={info.day} />
      <VisitPreview visit={info.visit} />
      <ToolGrid tools={info.tools} />
      <DoctorRow doctors={sampleSite ? doctors : doctors.filter((doctor) => doctor.photo)} />
    </div>
  )
}
