'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Clinic } from '@/lib/clinic'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { wordmark } from '@/services/app/_components'
import { menu } from './menu'

/** 약장의 윗널 같은 막대. 홈에는 이름표에 영어 이름이 있으므로 한글 이름만 적는다. */
export function Header({ clinic }: { clinic: Clinic }) {
  const pathname = usePathname()
  const link = (href: string) => cn('flex h-full items-center text-label underline-offset-8 hover:underline', focusRing, pathname === href && 'font-semibold')
  return (
    <header className="sticky top-0 z-sticky border-b border-border bg-background">
      <div className="flex h-13 items-stretch justify-between pl-5 sm:pl-10 lg:h-18 lg:pl-14">
        <Link href="/" aria-label={`${clinic.koreanName} 첫 화면`} className={cn('flex items-center', focusRing)}>
          {pathname === '/' ? <span className="font-serif text-[1.125rem] lg:text-[1.25rem]">{clinic.koreanName}</span> : <span className={cn(wordmark, 'text-[1.5rem] lg:text-[1.75rem]')}>{clinic.name}</span>}
        </Link>
        <nav aria-label="주요 메뉴" className="flex">
          <ul className="flex items-stretch gap-7 pr-5 sm:pr-10 md:pr-8 lg:gap-9">
            {menu.map(({ href, label }) => <li key={href} className="max-lg:hidden"><Link href={href} aria-current={pathname === href ? 'page' : undefined} className={link(href)}>{label}</Link></li>)}
            <li><Link href="/booking" aria-current={pathname === '/booking' ? 'page' : undefined} className={link('/booking')}>예약 확인</Link></li>
          </ul>
          <Link href="/reserve" className={cn('flex items-center bg-primary px-8 text-label font-medium text-primary-foreground hover:bg-primary-strong max-md:hidden lg:px-10', focusRing)}>예약</Link>
        </nav>
      </div>
      {/* 태블릿에는 아래 막대가 없으므로 메뉴를 한 줄 더 둔다. */}
      <nav aria-label="둘러보기" className="border-t border-border max-md:hidden lg:hidden">
        <ul className="flex h-12 items-stretch gap-8 px-10">
          {menu.map(({ href, label }) => <li key={href}><Link href={href} aria-current={pathname === href ? 'page' : undefined} className={link(href)}>{label}</Link></li>)}
        </ul>
      </nav>
    </header>
  )
}
