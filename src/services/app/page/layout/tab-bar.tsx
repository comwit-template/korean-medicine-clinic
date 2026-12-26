'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '/', label: '약장' },
  { href: '/treatments', label: '진료' },
  { href: '/reserve', label: '예약' },
  { href: '/doctors', label: '진료표' },
  { href: '/location', label: '오시는 길' },
]

/** 휴대폰의 아래 막대. 서랍 다섯 칸처럼 금으로 나누고 지금 있는 칸에만 주황 점을 찍는다. 예약하는 화면은 아래에 그 화면의 단추를 둔다. */
export function TabBar() {
  const pathname = usePathname()
  if (pathname === '/reserve') return null
  return (
    <>
      <div aria-hidden="true" className="h-[calc(3.5rem+env(safe-area-inset-bottom))] md:hidden" />
      <nav aria-label="바로가기" className="fixed inset-x-0 bottom-0 z-appbar border-t border-input bg-background pb-[env(safe-area-inset-bottom)] md:hidden">
        <ul className="grid h-14 grid-cols-5 items-stretch divide-x divide-border">
          {tabs.map(({ href, label }) => {
            const current = pathname === href
            return (
              <li key={href}>
                <Link href={href} aria-current={current ? 'page' : undefined} className={cn('relative flex h-full items-center justify-center text-caption whitespace-nowrap', current || href === '/reserve' ? 'font-semibold' : 'text-soft-foreground')}>
                  {current ? <span aria-hidden="true" className="absolute top-2 size-1.5 rounded-full bg-peel" /> : null}
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}
