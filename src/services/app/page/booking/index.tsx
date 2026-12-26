'use client'

import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { bleed, container, pageTitle, Photo } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'
import { useClinic } from '@/services/app/state/clinic'
import { BookingCard } from './booking-card'
import { FindForm } from './find-form'
import { RecentList } from './recent-list'

export default function BookingPage() {
  const clinic = useClinic((state) => ({ view: state.view.suspend() }))
  const booking = useBooking((state) => ({ shown: state.shown }))
  if (!clinic.view.data) return null
  const { clinic: info, doctors } = clinic.view.data
  if (booking.shown) return <BookingCard booking={booking.shown} clinic={info} doctor={doctors.find(({ id }) => id === booking.shown!.doctorId)} />
  return (
    <div className={cn(container, 'grid gap-12 pt-10 pb-24 md:grid-cols-2 md:gap-16 md:pt-20 md:pb-40')}>
      <div>
        <h1 className={pageTitle}>예약 확인</h1>
        <p className="mt-3 text-body text-pretty text-soft-foreground">{sampleSite ? '이 브라우저에서 체험한 내역만 조회할 수 있습니다. 실제 예약은 접수하지 않습니다.' : '예약번호와 신청할 때 입력한 전화번호로 예약 상태를 확인할 수 있습니다.'}</p>
        <FindForm />
      </div>
      <div className="space-y-12">
        <Photo image={info.cabinet.emptyImage} alt="" eager sizes="(min-width: 768px) 45vw, 100vw" className={cn(bleed, 'aspect-square max-md:hidden')} />
        <RecentList />
      </div>
    </div>
  )
}
