'use client'

import { Button } from '@/lib/components/ui/button'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Label } from '@/lib/components/ui/label'
import type { Clinic } from '@/lib/clinic'
import { DayMarker, pageTitle } from '@/services/app/_components'

/** 하루 위에 표시하기. 비워 두어도 다음으로 간다. 표시한 것이 있을 때만 민감정보 동의를 묻는다. */
export function MarksStep({ day, marked, agreed, error, onAgree, onSkip }: { day: Clinic['day']; marked: boolean; agreed: boolean; error?: string; onAgree(on: boolean): void; onSkip(): void }) {
  return (
    <>
      <h1 className={pageTitle}>{day.title}</h1>
      <p className="mt-3 max-w-lg text-body text-pretty text-soft-foreground">{day.text} 비워 두셔도 괜찮아요.</p>
      <div className="mt-9 md:mt-12"><DayMarker day={day} /></div>
      {marked ? (
        <div id="marks-agreed" className="mt-8 max-w-2xl border-t border-border pt-6">
          <Label className="flex min-h-11 items-center gap-3 text-body font-medium">
            <Checkbox checked={agreed} onCheckedChange={(on) => onAgree(on === true)} className="size-5" />
            표시한 하루를 의료진이 보는 데 동의해요
          </Label>
          <p className="pl-8 text-label text-pretty text-muted-foreground">건강에 관한 민감정보예요. 진료를 준비하는 데만 쓰고, 진료를 마치거나 예약을 취소하면 지워요. 동의하지 않으면 표시를 비우고 예약할 수 있어요.</p>
          {error ? <p role="alert" className="mt-1.5 pl-8 text-label text-destructive">{error}</p> : null}
        </div>
      ) : null}
      <Button type="button" variant="link" className="mt-5 h-11 px-0 text-body font-medium underline decoration-1 underline-offset-[7px]" onClick={onSkip}>
        {marked ? '비우고 건너뛰기' : '건너뛰기'}
      </Button>
    </>
  )
}
