import type { Doctor } from '@/lib/clinic'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { Photo } from './photo'

type Props = {
  doctor: Doctor
  className: string
  sizes: string
  eager?: boolean
}

/** 이름은 옆에 표시한다. 견본에서만 빈 사진의 자리를 남긴다. */
export function DoctorPhoto({ doctor, className, sizes, eager }: Props) {
  if (doctor.photo) return <Photo image={doctor.photo} alt="" sizes={sizes} eager={eager} className={className} />
  if (!sampleSite) return null
  return (
    <span
      aria-hidden="true"
      className={cn(
        'block border border-border bg-secondary/50 bg-[linear-gradient(to_top_right,transparent_calc(50%-0.5px),var(--line)_50%,transparent_calc(50%+0.5px))]',
        className,
      )}
    />
  )
}
