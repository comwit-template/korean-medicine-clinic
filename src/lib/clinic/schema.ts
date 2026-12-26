import { z } from 'zod'
import { isDay } from '@/lib/booking/day'
import { formatPhone, isPhone } from '@/lib/booking/phone'

/**
 * 화면, 관리자 입력, DB, 견본이 함께 쓰는 내용의 모양과 입력 한도.
 * 새 칸은 여기에 먼저 더하고 관리자 입력 화면과 견본(`src/lib/sample-clinic`)을 함께 고친다.
 */
const text = (max: number, name: string) =>
  z.string().trim().min(1, `${name} 칸을 채워 주세요.`).max(max, `${name} 칸은 ${max}자까지 쓸 수 있어요.`)
const optional = (max: number) => z.string().trim().max(max, `${max}자까지 쓸 수 있어요.`)
const link = z
  .string()
  .trim()
  .max(500)
  .refine((value) => !value || value.startsWith('https://'), 'https:// 로 시작하는 주소를 넣어 주세요.')
const percent = z.number().min(0).max(100)
/** 하루 안의 시각. 0시부터 센 분이고 10분 단위다. DB 의 한 칸이 10분이라 그보다 잘게 쓰지 않는다. */
const minute = z.number().int().min(0).max(1440).multipleOf(10, '시각은 10분 단위로 정해 주세요.')
const length = (min: number, max: number, name: string) =>
  z.number().int().min(min, `${name}은 ${min}분부터 정할 수 있어요.`).max(max, `${name}은 ${max}분까지 정할 수 있어요.`).multipleOf(10, `${name}은 10분 단위로 정해 주세요.`)
const itemId = z.string().min(1).max(40)

/** 사진 한 장. 자리마다 비율이 정해져 있으므로 새 사진도 견본과 같은 비율로 준비한다. */
export const imageSchema = z.object({
  url: z.string().min(1).max(500),
  width: z.number().int().positive().max(10000),
  height: z.number().int().positive().max(10000),
  thumb: z.string().max(500).optional(),
})
const guides = (max: number) => z.array(z.object({ title: text(30, '제목'), text: text(300, '내용') })).max(max)

/** 진료 하나이자 약장의 서랍 하나. minutes 는 예약표에서 차지하는 시간이다. */
export const treatmentSchema = z.object({
  id: itemId,
  name: text(20, '진료 이름'),
  summary: text(60, '한 줄 설명'),
  minutes: length(10, 240, '걸리는 시간'),
  /** 서랍에 든 약재. 진료의 효과와 잇지 않고 무엇인지만 적는다. */
  herb: text(20, '약재 이름'),
  inside: text(80, '약재 설명'),
  /** 약재가 담긴 서랍을 바로 위에서 본 1:1 */
  image: imageSchema,
  /** 어떤 때 보는지 */
  when: text(200, '어떤 때'),
  steps: z.array(text(60, '순서')).max(6, '순서는 여섯 줄까지 적을 수 있어요.'),
  /** 부작용과 주의할 점. 의료광고에서 빠지면 안 되는 내용이라 비워 둘 수 없다. */
  caution: text(300, '주의할 점'),
})

/**
 * 약장 한 짝. xs 와 ys 는 서랍 사이 금이 사진의 몇 % 자리에 있는지다. 사진을 바꾸면 금의 자리도 함께 바꾼다.
 * 사진이 없으면 화면이 금과 손잡이만 그린다.
 */
const lines = z
  .array(percent)
  .min(3, '금은 세 줄보다 많아야 해요.')
  .max(20)
  .refine((all) => all.every((at, index) => !index || at > all[index - 1]), '금의 자리는 작은 수부터 차례로 적어 주세요.')
const sideSchema = z.object({ image: imageSchema.nullable(), xs: lines, ys: lines })
/** 왼쪽 위부터 몇 번째 칸인지. 0부터 센다. */
const spotSchema = z.object({ col: z.number().int().min(0).max(19), row: z.number().int().min(0).max(19) })
const placeSchema = z.object({ wide: spotSchema, tall: spotSchema })
/** 진료가 아니라 가장 가까운 빈 시각을 보여 주는 서랍 */
export const TODAY = 'today'

const weekHour = z
  .object({ open: z.boolean(), opensAt: minute, closesAt: minute, lunch: z.boolean() })
  .refine((hour) => !hour.open || hour.opensAt < hour.closesAt, '닫는 시각은 여는 시각보다 뒤여야 해요.')

/** 한의원 정보와 첫 화면. 한 벌만 있어서 JSON 하나로 저장한다. */
export const clinicSchema = z
  .object({
    /** 약장 가운데 이름표에 쓰는 영어 이름 */
    name: text(12, '영어 이름'),
    koreanName: text(20, '한글 이름'),
    cabinet: z.object({
      /** 가로 16:9 */
      wide: sideSchema,
      /** 휴대폰용 세로 4:5. 서랍을 세 칸 폭으로 크게 다시 찍은 것이다. */
      tall: sideSchema,
      /** 이름표가 붙는 자리 */
      name: placeSchema,
      /** 이름표가 붙은 서랍. opens 는 진료 id 거나 'today' 다. */
      drawers: z.array(placeSchema.extend({ label: text(10, '이름표'), opens: itemId })).min(1).max(8, '이름표는 여덟 개까지 붙일 수 있어요.'),
      /** 처음부터 열려 있는 서랍 */
      open: itemId,
      /** 빈 시각 서랍에 든 것 1:1 */
      todayImage: imageSchema,
      /** 빈 서랍 1:1. 찾을 예약이 없는 자리에 쓴다. */
      emptyImage: imageSchema,
    }),
    /** 하루 위에 표시하기. 아침, 낮, 저녁, 새벽 차례로 고를 말을 적는다. 병명이 아니라 평소에 쓰는 말만 적는다. */
    day: z.object({
      title: text(40, '제목'),
      text: optional(120),
      words: z
        .array(z.array(text(16, '고를 말')).min(1, '때마다 고를 말을 하나 넘게 적어 주세요.').max(10, '고를 말은 때마다 열 개까지 넣을 수 있어요.'))
        .length(4),
    }),
    treatments: z.array(treatmentSchema).min(1, '진료를 하나 넘게 적어 주세요.').max(20, '진료는 스무 개까지 넣을 수 있어요.'),
    /** 건강보험이 되는 진료의 비용을 알리는 글 */
    feeText: optional(200),
    /** 비급여 진료비용. 의료기관 홈페이지에 알려야 하는 내용이다. */
    fees: z.array(z.object({ name: text(40, '항목'), price: text(40, '비용'), note: optional(80) })).max(60),
    /** 처음 오시는 날. 문을 열고 나갈 때까지를 차례로 보여 준다. */
    visit: z.object({
      title: text(40, '처음 오시는 날 제목'),
      text: optional(160),
      scenes: z
        .array(
          z.object({
            name: text(20, '이름'),
            when: text(12, '언제'),
            text: text(160, '글'),
            /** 가로 3:2 */
            image: imageSchema,
            /** 휴대폰에서 크게 보일 세로 4:5. 없으면 가로 사진을 그대로 쓴다. */
            mobileImage: imageSchema.optional(),
          }),
        )
        .min(1, '장면을 하나 넘게 적어 주세요.')
        .max(10, '열 장면까지 넣을 수 있어요.'),
    }),
    /** 침, 뜸, 약 포장처럼 손에 닿는 것들. 사진은 1:1 */
    tools: z.object({
      title: text(40, '도구 제목'),
      items: z.array(z.object({ name: text(12, '이름'), text: text(60, '글'), image: imageSchema })).max(12, '열두 개까지 넣을 수 있어요.'),
    }),
    hours: z
      .object({
        week: z.array(weekHour).length(7),
        lunch: z.object({ from: minute, to: minute }),
        closures: z
          .array(
            z.object({
              day: z.string().refine((value) => isDay(value) || isDay(`2028-${value}`), '쉬는 날을 12-25 나 2027-02-08 처럼 적어 주세요.'),
              name: text(20, '쉬는 까닭'),
            }),
          )
          .max(80),
      })
      .refine(({ lunch }) => lunch.from < lunch.to, '점심시간이 끝나는 시각은 시작보다 뒤여야 해요.'),
    booking: z.object({
      step: length(10, 60, '시각 간격'),
      buffer: length(0, 60, '정리 시간'),
      lead: z.number().int().min(0).max(2880, '이틀 전까지 정할 수 있어요.'),
      months: z.number().int().min(1, '한 달부터 정할 수 있어요.').max(6, '여섯 달까지 정할 수 있어요.'),
    }),
    /** 오기 전에 자주 묻는 것 */
    guides: guides(8),
    location: z.object({
      address: text(100, '주소'),
      map: imageSchema,
      mapUrl: link,
      x: percent,
      y: percent,
      image: imageSchema,
      guides: guides(6),
    }),
    contact: z.object({
      phone: text(20, '전화'),
      email: optional(80),
      owner: optional(20),
      businessNumber: optional(20),
      licenseNumber: optional(40),
      /** 의료광고 심의번호. 심의를 받았을 때만 적고, 적으면 하단에 나온다. */
      reviewNumber: optional(40),
    }),
  })
  .superRefine(({ treatments, cabinet, day }, context) => {
    const issue = (path: string, message: string) => context.addIssue({ code: 'custom', path: [path], message })
    if (new Set(treatments.map(({ id }) => id)).size !== treatments.length) issue('treatments', '같은 진료가 두 번 들어 있어요.')
    if (day.words.some((words) => new Set(words).size !== words.length)) issue('day', '한 때에 같은 말이 두 번 들어 있어요.')
    const ids = new Set([TODAY, ...treatments.map(({ id }) => id)])
    const opens = cabinet.drawers.map((drawer) => drawer.opens)
    if (opens.some((id) => !ids.has(id))) issue('cabinet', '이름표마다 열 진료를 골라 주세요.')
    if (new Set(opens).size !== opens.length) issue('cabinet', '한 진료에 이름표를 두 개 붙일 수 없어요.')
    if (!opens.includes(cabinet.open)) issue('cabinet', '처음부터 열어 둘 서랍을 골라 주세요.')
    for (const side of ['wide', 'tall'] as const) {
      const { xs, ys } = cabinet[side]
      const spots = [cabinet.name, ...cabinet.drawers].map((place) => place[side])
      if (spots.some(({ col, row }) => col > xs.length - 2 || row > ys.length - 2)) issue('cabinet', '약장에 없는 칸이에요. 이름표 자리를 다시 정해 주세요.')
      if (new Set(spots.map(({ col, row }) => `${col}:${row}`)).size !== spots.length) issue('cabinet', '한 칸에 이름표가 두 개 있어요.')
    }
  })

/** 의료진 한 명. 일하는 시간은 표의 칸으로, 소개와 사진은 JSON 으로 저장한다. */
export const doctorSchema = z.object({
  name: text(20, '이름'),
  role: optional(20),
  line: optional(60),
  intro: optional(300),
  photo: imageSchema.nullable(),
  /** 자격과 약력. 확인한 것만 적는다. */
  career: z.array(text(60, '약력')).max(12, '약력은 열두 줄까지 적을 수 있어요.'),
  treatmentIds: z.array(itemId).min(1, '맡는 진료를 하나 넘게 골라 주세요.').max(20),
  /** 일요일부터 토요일까지 일하는 시간. 점심시간과 한의원이 쉬는 날은 한의원 정보에서 저절로 뺀다. */
  week: z
    .array(
      z
        .object({ open: z.boolean(), opensAt: minute, closesAt: minute })
        .refine((hour) => !hour.open || hour.opensAt < hour.closesAt, '끝나는 시각은 시작보다 뒤여야 해요.'),
    )
    .length(7),
  active: z.boolean(),
})

/** 예약할 때 더 묻는 것. 업종마다 다르므로 코드가 아니라 표에 둔다. */
export const questionSchema = z
  .object({
    label: text(40, '질문'),
    kind: z.enum(['choice', 'text']),
    options: z.array(text(30, '고를 것')).max(10),
    required: z.boolean(),
  })
  .refine((value) => value.kind === 'text' || value.options.length > 1, {
    path: ['options'],
    error: '고를 것을 둘 넘게 적어 주세요.',
  })
export const questionsSchema = z.array(questionSchema.and(z.object({ id: z.string().max(60).nullable() }))).max(8)

export const BOOKING_STATUS = { requested: '신청', confirmed: '확정', cancelled: '취소', done: '진료 완료' } as const
export const bookingStatus = z.enum(['requested', 'confirmed', 'cancelled', 'done'])

export const phoneSchema = z.string().transform(formatPhone).refine(isPhone, '전화번호를 확인해 주세요.')

/** 하루 위의 표시 하나. 말을 고르지 않고 시각만 남기면 word 가 비어 있다. */
export const markSchema = z.object({ hour: z.number().int().min(0).max(23), word: z.string().max(16) })
export const MARK_MAX = 8

export const bookingSchema = z
  .object({
    doctorId: z.string().min(1).max(60),
    treatmentId: itemId,
    day: z.string().refine(isDay, '날짜를 골라 주세요.'),
    /** 시작하는 시각(0시부터 분) */
    start: minute,
    name: text(20, '이름'),
    phone: phoneSchema,
    /** 하루 위에 표시한 것. 비워도 된다. 의료진만 본다. */
    marks: z.array(markSchema).max(MARK_MAX, `표시는 ${MARK_MAX}개까지 담을 수 있어요.`),
    answers: z.record(z.string().max(60), z.string().trim().max(200)),
    /** 고객이 본 시간. 그 사이 진료 시간이 바뀌었으면 받지 않고 다시 보여 준다. */
    minutes: z.number().int(),
    agreed: z.literal(true, '개인정보 수집과 이용에 동의해 주세요.'),
    /** 표시한 하루는 민감정보라 따로 동의를 받는다. 표시한 것이 없으면 묻지 않는다. */
    sensitiveAgreed: z.boolean(),
  })
  .refine(({ marks, sensitiveAgreed }) => !marks.length || sensitiveAgreed, { path: ['sensitiveAgreed'], error: '표시한 하루를 의료진이 보는 데 동의해 주세요.' })
/** 관리자가 바꿀 수 있는 상태. 첫 번째가 다음에 할 일이다. */
export const STATUS_MOVES: Record<keyof typeof BOOKING_STATUS, (keyof typeof BOOKING_STATUS)[]> = {
  requested: ['confirmed', 'cancelled'],
  confirmed: ['done', 'cancelled'],
  done: ['confirmed'],
  cancelled: ['requested'],
}
