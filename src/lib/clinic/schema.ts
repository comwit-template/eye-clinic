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

/** 잘 안 보이는 거리 세 곳. 책, 모니터, 길 건너 간판. 가까운 쪽부터 둔다. */
export const SPOTS = ['near', 'middle', 'far'] as const
export const spotSchema = z.enum(SPOTS)

/** 검사 하나. minutes 는 걸리는 시간이다. */
export const examSchema = z.object({
  id: itemId,
  name: text(20, '검사 이름'),
  minutes: z.number().int().min(1, '걸리는 시간은 1분부터 정할 수 있어요.').max(120, '걸리는 시간은 120분까지 정할 수 있어요.'),
  text: text(120, '검사 설명'),
  /** 동공을 넓히는 검사. 순서에 들어 있으면 운전하기 어렵다는 안내가 함께 나온다. */
  dilates: z.boolean(),
  /** 이 거리를 골랐을 때만 하는 검사. 비우면 늘 한다. */
  spots: z.array(spotSchema).max(3),
  /** 검사 장비 1:1 */
  image: imageSchema.nullable(),
})

/** 진료 하나. minutes 는 예약표에서 차지하는 시간이고, 검사를 마치고 남는 시간이 의료진과 이야기하는 시간이다. */
export const treatmentSchema = z.object({
  id: itemId,
  name: text(20, '진료 이름'),
  summary: text(60, '한 줄 설명'),
  minutes: length(10, 240, '걸리는 시간'),
  /** 어떤 때 보는지 */
  when: text(200, '어떤 때'),
  /** 받는 검사. 순서는 `exams` 를 따른다. */
  examIds: z.array(itemId).max(12),
  /** 부작용과 주의할 점. 의료광고에서 빠지면 안 되는 내용이라 비워 둘 수 없다. */
  caution: text(300, '주의할 점'),
})

/** 검사판의 줄이 진료 말고 열 수 있는 곳 */
export const CHART_PLACES = { focus: '흐린 거리 고르기', today: '가장 가까운 예약 시간', exams: '검사 순서' } as const

/** 초점 장면 한 벌. 같은 크기의 사진 세 장을 겹치고, 책과 모니터와 간판의 빈 면에 글자를 얹는다. */
const labelSchema = z.object({ x: percent, y: percent, size: z.number().min(1).max(12) })
const layers = <T extends z.ZodType>(item: T) => z.object({ near: item, middle: item, far: item })
const sceneSchema = z.object({
  /** far 는 꽉 찬 사진, middle 과 near 는 바탕이 투명한 사진 */
  images: layers(imageSchema),
  /** 글자의 가운데가 놓이는 자리(%)와 크기(장면 폭의 %) */
  labels: layers(labelSchema),
})
const words = (name: string) => z.array(text(16, name)).min(2, `${name}은 둘 넘게 적어 주세요.`).max(6, `${name}은 여섯 개까지 넣을 수 있어요.`)

const weekHour = z
  .object({ open: z.boolean(), opensAt: minute, closesAt: minute, lunch: z.boolean() })
  .refine((hour) => !hour.open || hour.opensAt < hour.closesAt, '닫는 시각은 여는 시각보다 뒤여야 해요.')

/** 안과 정보와 첫 화면. 한 벌만 있어서 JSON 하나로 저장한다. */
export const clinicSchema = z
  .object({
    /** 검사판 맨 아래에 인쇄 글씨처럼 들어가는 영어 이름 */
    name: text(16, '영어 이름'),
    koreanName: text(20, '한글 이름'),
    /** 맨 윗줄의 눈 아래로 놓이는 줄. 위에서 아래로 갈수록 작아진다. opens 는 진료 id 거나 `CHART_PLACES` 의 하나다. */
    chart: z.object({ rows: z.array(z.object({ label: text(9, '줄 글자'), opens: itemId })).min(3, '줄은 세 줄부터 놓을 수 있어요.').max(6, '줄은 여섯 줄까지 놓을 수 있어요.') }),
    /** 어디가 흐린지 고르기. 병명이 아니라 거리와 평소에 쓰는 말만 받는다. */
    focus: z.object({
      title: text(30, '제목'),
      text: optional(120),
      /** 거리를 고르고 예약하면 이어지는 진료 */
      treatmentId: itemId,
      spots: layers(z.object({ name: text(8, '이름'), distance: text(10, '거리') })),
      when: words('언제 그런지'),
      wears: words('쓰는 것'),
      /** 넓은 화면용 가로 16:9 */
      wide: sceneSchema,
      /** 휴대폰용 세로 4:5 */
      tall: sceneSchema,
    }),
    exams: z.array(examSchema).min(1, '검사를 하나 넘게 적어 주세요.').max(20, '검사는 스무 개까지 넣을 수 있어요.'),
    /** 동공을 넓히는 검사를 받는 분께 하는 안내 */
    dilation: text(160, '동공을 넓히는 검사 안내'),
    /** 예약을 기다리면 안 되는 때 */
    urgent: text(100, '급할 때 안내'),
    treatments: z.array(treatmentSchema).min(1, '진료를 하나 넘게 적어 주세요.').max(20, '진료는 스무 개까지 넣을 수 있어요.'),
    /** 건강보험이 되는 진료의 비용을 알리는 글 */
    feeText: optional(200),
    /** 비급여 진료비용. 의료기관 홈페이지에 알려야 하는 내용이다. */
    fees: z.array(z.object({ name: text(40, '항목'), price: text(40, '비용'), note: optional(80) })).max(60),
    /** 지나게 되는 방 */
    rooms: z
      .array(
        z.object({
          name: text(20, '이름'),
          text: text(160, '글'),
          /** 가로 3:2 */
          image: imageSchema,
          /** 휴대폰에서 크게 보일 세로 4:5. 없으면 가로 사진을 그대로 쓴다. */
          mobileImage: imageSchema.optional(),
        }),
      )
      .max(6, '방은 여섯 곳까지 넣을 수 있어요.'),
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
      mapUrl: link,
      /** 먼 곳에서 가까운 곳으로 오는 차례. 가까울수록 크게 보인다. */
      steps: z.array(z.object({ place: text(24, '지나는 곳'), left: text(10, '남은 거리') })).min(1, '오는 길을 한 곳 넘게 적어 주세요.').max(6, '오는 길은 여섯 곳까지 적을 수 있어요.'),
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
  .superRefine(({ treatments, exams, chart, focus }, context) => {
    const issue = (path: string, message: string) => context.addIssue({ code: 'custom', path: [path], message })
    const twice = (ids: string[]) => new Set(ids).size !== ids.length
    if (twice(treatments.map(({ id }) => id))) issue('treatments', '같은 진료가 두 번 들어 있어요.')
    if (twice(exams.map(({ id }) => id))) issue('exams', '같은 검사가 두 번 들어 있어요.')
    if (twice(chart.rows.map(({ opens }) => opens))) issue('chart', '두 줄이 같은 곳을 열어요.')
    const known = new Set([...Object.keys(CHART_PLACES), ...treatments.map(({ id }) => id)])
    if (chart.rows.some(({ opens }) => !known.has(opens))) issue('chart', '줄마다 열 곳을 골라 주세요.')
    if (!treatments.some(({ id }) => id === focus.treatmentId)) issue('focus', '거리를 고른 뒤 이어질 진료를 골라 주세요.')
    for (const { name, minutes, examIds } of treatments) {
      if (examIds.some((id) => !exams.some((exam) => exam.id === id))) issue('treatments', `‘${name}’에 없는 검사가 들어 있어요.`)
      const total = exams.reduce((sum, exam) => sum + (examIds.includes(exam.id) ? exam.minutes : 0), 0)
      if (total > minutes) issue('treatments', `‘${name}’은 검사만 ${total}분이에요. 걸리는 시간을 늘려 주세요.`)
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
  /** 일요일부터 토요일까지 일하는 시간. 점심시간과 안과가 쉬는 날은 안과 정보에서 저절로 뺀다. */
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

/** 잘 안 보이는 거리와 그때의 말. 거리를 하나 넘게 골라야 하고 나머지는 비워도 된다. */
export const sightSchema = z.object({
  spots: z.array(spotSchema).min(1, '잘 안 보이는 거리를 골라 주세요.').max(3),
  when: z.string().max(16),
  wears: z.string().max(16),
})

export const bookingSchema = z
  .object({
    doctorId: z.string().min(1).max(60),
    treatmentId: itemId,
    day: z.string().refine(isDay, '날짜를 골라 주세요.'),
    /** 시작하는 시각(0시부터 분) */
    start: minute,
    name: text(20, '이름'),
    phone: phoneSchema,
    /** 고른 거리. 건너뛰면 null 이다. 의료진만 본다. */
    sight: sightSchema.nullable(),
    answers: z.record(z.string().max(60), z.string().trim().max(200)),
    /** 고객이 본 시간. 그 사이 진료 시간이 바뀌었으면 받지 않고 다시 보여 준다. */
    minutes: z.number().int(),
    agreed: z.literal(true, '개인정보 수집과 이용에 동의해 주세요.'),
    /** 고른 거리는 민감정보라 따로 동의를 받는다. 고르지 않았으면 묻지 않는다. */
    sensitiveAgreed: z.boolean(),
  })
  .refine(({ sight, sensitiveAgreed }) => !sight || sensitiveAgreed, { path: ['sensitiveAgreed'], error: '고른 거리를 의료진이 보는 데 동의해 주세요.' })
/** 관리자가 바꿀 수 있는 상태. 첫 번째가 다음에 할 일이다. */
export const STATUS_MOVES: Record<keyof typeof BOOKING_STATUS, (keyof typeof BOOKING_STATUS)[]> = {
  requested: ['confirmed', 'cancelled'],
  confirmed: ['done', 'cancelled'],
  done: ['confirmed'],
  cancelled: ['requested'],
}
