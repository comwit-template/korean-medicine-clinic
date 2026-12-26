'use client'

import { Button } from '@/lib/components/ui/button'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Label } from '@/lib/components/ui/label'
import type { Clinic } from '@/lib/clinic'
import { sampleSite } from '@/lib/site-mode'
import { DayMarker, pageTitle } from '@/services/app/_components'

/** 하루 위에 표시하기. 비워 두어도 다음으로 간다. 표시한 것이 있을 때만 민감정보 동의를 묻는다. */
export function MarksStep({ day, marked, agreed, error, onAgree, onSkip }: { day: Clinic['day']; marked: boolean; agreed: boolean; error?: string; onAgree(on: boolean): void; onSkip(): void }) {
  return (
    <>
      <h1 className={pageTitle}>{day.title}</h1>
      <p className="mt-3 max-w-lg text-body text-pretty text-soft-foreground">{day.text}</p>
      <div className="mt-9 md:mt-12"><DayMarker day={day} /></div>
      {marked ? (
        <div id="marks-agreed" className="mt-8 max-w-2xl border-t border-border pt-6">
          <Label className="flex min-h-11 items-center gap-3 text-body font-medium">
            <Checkbox checked={agreed} onCheckedChange={(on) => onAgree(on === true)} className="size-5" />
            민감정보 수집·이용 및 의료진 열람에 동의합니다
          </Label>
          <p className="pl-8 text-label text-pretty text-muted-foreground">{sampleSite ? '선택한 증상과 시간대는 한의원에 전송하거나 예약 내역에 저장하지 않습니다.' : '증상과 시간대는 진료 준비에만 사용하고, 진료 완료 또는 예약 취소 시 삭제합니다.'} 동의하지 않으시면 표시를 지우고 건너뛸 수 있습니다.</p>
          {error ? <p role="alert" className="mt-1.5 pl-8 text-label text-destructive">{error}</p> : null}
        </div>
      ) : null}
      <Button type="button" variant="link" className="mt-5 h-11 px-0 text-body font-medium underline decoration-1 underline-offset-[7px]" onClick={onSkip}>
        {marked ? '표시 지우고 건너뛰기' : '건너뛰기'}
      </Button>
    </>
  )
}
