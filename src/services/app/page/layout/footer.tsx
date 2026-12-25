'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Clinic } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { container, nameplate, wordmark } from '@/services/app/_components'
import { menu } from './menu'

export function Footer({ clinic }: { clinic: Clinic }) {
  const pathname = usePathname()
  if (pathname === '/reserve') return null
  const { contact, location } = clinic
  const facts = [
    contact.owner && `대표 ${contact.owner}`,
    contact.businessNumber && `사업자등록번호 ${contact.businessNumber}`,
    contact.licenseNumber && `의료기관 개설신고 ${contact.licenseNumber}`,
    contact.reviewNumber && `의료광고 심의 ${contact.reviewNumber}`,
  ].filter(Boolean)
  return (
    <footer className="mt-auto border-t border-border">
      <div className={cn(container, 'grid gap-12 py-14 md:grid-cols-[1fr_auto] md:py-20')}>
        <div>
          <p className={cn(nameplate, wordmark, 'inline-block px-7 pt-5 pb-4.5 text-[2rem]')}>{clinic.name}</p>
          <address className="mt-8 space-y-1.5 text-label not-italic">
            <p className="font-medium">{clinic.koreanName}</p>
            <p>{location.address}</p>
            <p><a href={`tel:${contact.phone}`} className="tabular-nums underline-offset-4 hover:underline">{contact.phone}</a></p>
            {contact.email ? <p>{contact.email}</p> : null}
            {facts.length ? <p className="text-muted-foreground">{facts.join(' · ')}</p> : null}
          </address>
          <p className="mt-6 max-w-md text-label text-pretty text-muted-foreground">갑자기 많이 아프면 예약을 기다리지 말고 <a href="tel:119" className="underline underline-offset-4">119</a>에 전화해 주세요.</p>
        </div>
        <nav aria-label="아래 메뉴">
          <ul className="grid grid-cols-2 gap-x-12 text-label md:grid-cols-1">
            {[...menu, { href: '/booking', label: '예약 확인' }].map(({ href, label }) => (
              <li key={href}><Link href={href} className="flex min-h-11 items-center underline-offset-4 hover:underline md:min-h-9">{label}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  )
}
