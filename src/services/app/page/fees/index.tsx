'use client'

import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { bleed, container, pageTitle, Photo } from '@/services/app/_components'
import { useClinic } from '@/services/app/state/clinic'

export default function Fees() {
  const clinic = useClinic((state) => ({ view: state.view.suspend() }))
  if (!clinic.view.data) return null
  const { fees, feeText, contact, tools } = clinic.view.data.clinic
  const photo = tools.items.at(-1)?.image
  return (
    <div className={cn(container, 'pt-10 pb-24 md:pt-20 md:pb-40')}>
      <h1 className={pageTitle}>비용 안내</h1>
      <div className="mt-10 grid gap-x-16 gap-y-12 md:mt-16 lg:grid-cols-[3fr_2fr]">
        <div>
          {feeText ? (
            <div className="mb-14">
              <h2 className="font-serif text-title-lg">건강보험 적용 진료</h2>
              <p className="mt-3 max-w-lg text-body text-pretty text-soft-foreground">{feeText}</p>
            </div>
          ) : null}
          <h2 className="font-serif text-title-lg">비급여 진료 및 제증명 수수료</h2>
          {fees.length ? (
            <dl className="mt-5 border-t border-input">
              {fees.map(({ name, price, note }) => (
                <div key={name} className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 border-b border-border py-5">
                  <dt className="text-title-md font-normal">{name}</dt>
                  <dd className="text-right font-serif text-title-md tabular-nums">{price}</dd>
                  {note ? <dd className="col-span-2 mt-1 text-label text-pretty text-muted-foreground">{note}</dd> : null}
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-3 text-body text-soft-foreground">비용은 전화로 문의해 주세요.</p>
          )}
          <p className="mt-6 text-label text-pretty text-muted-foreground">진료비는 진료 당일 한의원에서 결제합니다. 비용 문의 <a href={`tel:${contact.phone}`} className="tabular-nums underline underline-offset-4">{contact.phone}</a></p>
          <Button asChild className="mt-10 h-13 px-8 text-body font-medium"><Link href="/reserve">진료 선택</Link></Button>
        </div>
        {photo ? <Photo image={photo} alt="" sizes="(min-width: 1024px) 36vw, 100vw" className={cn(bleed, 'aspect-square lg:sticky lg:top-28')} /> : null}
      </div>
    </div>
  )
}
