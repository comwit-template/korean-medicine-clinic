'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CheckIcon, CopyIcon, ExternalLinkIcon, PhoneIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { toast } from '@/lib/components/ui/toast'
import { cn } from '@/lib/utils'
import { bleed, container, HoursTable, nameplate, pageTitle, Photo, sectionTitle, wordmark } from '@/services/app/_components'
import { useClinic } from '@/services/app/state/clinic'

export default function Location() {
  const clinic = useClinic((state) => ({ view: state.view.suspend() }))
  if (!clinic.view.data) return null
  const { location, contact, name, koreanName, hours, guides } = clinic.view.data.clinic
  return (
    <div className="pt-10 pb-24 md:pt-20 md:pb-40">
      <h1 className={cn(container, pageTitle)}>오시는 길</h1>
      <div className="mt-8 border-y border-border md:mt-14">
        <div className="mx-auto grid max-w-[1440px] lg:grid-cols-[2fr_1fr]">
          <div className="relative self-start">
            <Photo image={location.map} alt="약도" eager sizes="(min-width: 1024px) 66vw, 100vw" className="aspect-[3/2] w-full" />
            <span style={{ left: `${location.x}%`, top: `${location.y}%` }} className="absolute flex -translate-x-1/2 -translate-y-full flex-col items-center">
              <span className={cn(nameplate, wordmark, 'px-5 pt-3.5 pb-3 text-title-lg')}>{name}</span>
              <span aria-hidden="true" className="h-8 w-px bg-foreground" />
              <span aria-hidden="true" className="size-2.5 rounded-full bg-peel" />
            </span>
          </div>
          <div className="px-5 py-8 sm:px-10 lg:border-l lg:border-border lg:py-12">
            <p className="font-serif text-title-lg text-pretty">{location.address}</p>
            <p className="mt-5 flex flex-wrap gap-2">
              <CopyButton text={location.address} />
              {location.mapUrl ? (
                <Button asChild variant="outline" className="h-12 px-5"><Link href={location.mapUrl} prefetch={false} target="_blank" rel="noreferrer"><ExternalLinkIcon /> 지도에서 열기</Link></Button>
              ) : null}
              <Button asChild variant="outline" className="h-12 px-5"><a href={`tel:${contact.phone}`}><PhoneIcon /> {contact.phone}</a></Button>
            </p>
            <Guides rows={location.guides} className="mt-8" />
          </div>
        </div>
      </div>
      <div className={cn(container, 'grid gap-14 pt-20 md:grid-cols-2 md:gap-16 md:pt-32')}>
        <section>
          <h2 className={sectionTitle}>진료 시간</h2>
          <HoursTable hours={hours} className="mt-5" />
        </section>
        <section>
          <h2 className={sectionTitle}>오시기 전에</h2>
          <Guides rows={guides} className="mt-5" />
        </section>
      </div>
      <div className={cn(container, 'mt-20 md:mt-32')}><Photo image={location.image} alt={`${koreanName} 입구`} sizes="100vw" className={cn(bleed, 'aspect-[3/2]')} /></div>
    </div>
  )
}

function Guides({ rows, className }: { rows: { title: string; text: string }[]; className?: string }) {
  return (
    <dl className={cn('border-t border-border', className)}>
      {rows.map(({ title, text }) => (
        <div key={title} className="border-b border-border py-4">
          <dt className="text-body font-medium">{title}</dt>
          <dd className="mt-1 text-body text-pretty text-soft-foreground">{text}</dd>
        </div>
      ))}
    </dl>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      type="button"
      className="h-12 px-5"
      onClick={() =>
        navigator.clipboard.writeText(text).then(
          () => setCopied(true),
          () => toast.error('주소를 복사하지 못했습니다. 주소를 길게 눌러 주세요.'),
        )
      }
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
      {copied ? '복사 완료' : '주소 복사'}
    </Button>
  )
}
