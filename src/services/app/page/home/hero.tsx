'use client'

import { useState } from 'react'
import type { Clinic, Doctor } from '@/lib/clinic'
import { Cabinet } from './cabinet'
import { DrawerNote } from './drawer-note'

/** 약장이 화면을 채우고, 열린 서랍 하나의 이야기만 아래 줄에 적는다. */
export function Hero({ clinic, doctors }: { clinic: Clinic; doctors: Doctor[] }) {
  const [open, setOpen] = useState(clinic.cabinet.open)
  return (
    <section>
      <Cabinet
        clinic={clinic}
        open={open}
        onOpen={(id) => {
          setOpen(id)
          // 휴대폰에서는 글이 화면 아래에 있으므로 보이는 데까지만 내린다.
          setTimeout(() => document.getElementById('drawer-note')?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }), 350)
        }}
      />
      <DrawerNote clinic={clinic} doctors={doctors} open={open} />
    </section>
  )
}
