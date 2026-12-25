import { SPOTS } from './schema'
import type { Booking, Clinic, Exam, Sight, Spot, Treatment } from './types'

/** 고르는 중인 거리. 아무것도 고르지 않았으면 spots 가 비어 있다. */
export const emptySight: Sight = { spots: [], when: '', wears: '' }

/** 누르면 넣고 다시 누르면 뺀다. 늘 가까운 쪽부터 놓고, 다 빼면 덧붙인 말도 비운다. */
export function toggleSpot(sight: Sight, spot: Spot): Sight {
  const spots = SPOTS.filter((item) => (item === spot) !== sight.spots.includes(item))
  return spots.length ? { ...sight, spots } : emptySight
}
/** 예약에 넣을 값. 고른 거리가 없으면 null */
export const pickedSight = (sight: Sight): Sight | null => (sight.spots.length ? sight : null)

export const spotLabel = ({ focus }: Clinic, spot: Spot): string => `${focus.spots[spot].name} ${focus.spots[spot].distance}`
/** 고른 거리를 한 줄씩. 병 이름이나 진단으로 바꾸지 않고 고른 말 그대로 둔다. */
export const sightLines = (clinic: Clinic, { spots, when, wears }: Sight): string[] =>
  [spots.map((spot) => spotLabel(clinic, spot)).join(', '), when, wears].filter(Boolean)

/** 받은 값에 우리가 고르라고 준 말만 있는지 본다. 화면이 보낸 글을 그대로 저장하지 않으려고 서버와 견본이 함께 쓴다. */
export function readSight({ focus }: Clinic, sight: Sight | null): { error: string } | { sight: Sight | null } {
  if (!sight) return { sight: null }
  if ((sight.when && !focus.when.includes(sight.when)) || (sight.wears && !focus.wears.includes(sight.wears)))
    return { error: '고를 수 있는 말이 바뀌었어요. 흐린 거리를 다시 골라 주세요.' }
  return { sight: { ...sight, spots: SPOTS.filter((spot) => sight.spots.includes(spot)) } }
}

/**
 * 손님 화면으로 나가거나 브라우저에 남는 예약에서 고른 거리를 비운다. 골랐다는 것만 알린다.
 * 예약번호를 아는 다른 사람이 열어도 내용이 보이지 않는다. 읽는 곳은 관리자뿐이다.
 */
export const sealSight = (booking: Booking): Booking => ({ ...booking, sight: null, sighted: booking.sighted || booking.sight !== null })

/** 받게 될 검사. 거리를 골랐으면 그 거리에 필요한 것만 남긴다. */
export const examsFor = ({ exams }: Clinic, { examIds }: Treatment, spots: Spot[] = []): Exam[] =>
  exams.filter((exam) => examIds.includes(exam.id) && (!exam.spots.length || !spots.length || exam.spots.some((spot) => spots.includes(spot))))

export type VisitPart = { from: number; minutes: number; exam: Exam | null }
/** 문을 열고 나갈 때까지. 검사를 차례로 놓고 남는 시간은 의료진과 이야기한다(exam 이 null). */
export function visitParts(clinic: Clinic, treatment: Treatment, spots: Spot[] = []): VisitPart[] {
  const parts: VisitPart[] = []
  let from = 0
  for (const exam of examsFor(clinic, treatment, spots)) {
    parts.push({ from, minutes: exam.minutes, exam })
    from += exam.minutes
  }
  // 거리에 따라 빠진 검사만큼 일찍 끝난다. 이야기하는 시간은 그대로다.
  const talk = treatment.minutes - examsFor(clinic, treatment).reduce((sum, { minutes }) => sum + minutes, 0)
  return talk > 0 ? [...parts, { from, minutes: talk, exam: null }] : parts
}
