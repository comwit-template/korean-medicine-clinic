import { model } from '@comwit/state'
import type { MarksState } from './types'

/** 예약하기 전에 표시한 하루. 민감정보라 이 창에만 두고 주소, 브라우저 저장소, 기록에 남기지 않는다. */
export const marks = model<MarksState>({ marks: [], hour: null })
