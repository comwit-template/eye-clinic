import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { sampleFiles } from '../scripts/seed/clinic'
import { addDays, dayOf, momentOf } from '@/lib/booking'
import { clinicSchema, DAY_NOTE, doctorSchema, emptySight, examsFor, groupTimes, nearestTimes, nextVisits, questionSchema, sightLines, toggleSpot, visitDays, visitParts, visitTimes, type VisitPick } from '@/lib/clinic'
import { keptBookings, sampleBooking, sampleCalendar, sampleClinicApi, sampleData } from '@/lib/sample-clinic'
import { SETUP_PROMPT } from '@/lib/setup-prompt'

const { clinic, doctors, questions } = sampleData
/** 한 해 동안 며칠 간격으로 여러 시각에 열어 본다. */
const openings = Array.from({ length: 53 }, (_, index) => new Date(Date.parse('2026-12-24T00:30:00Z') + index * 7.13 * 86_400_000))

describe('견본', () => {
  it('관리자 입력 한도 안에 있다', () => {
    expect(clinicSchema.safeParse(clinic).error).toBeUndefined()
    for (const { slug, ...doctor } of doctors) expect(doctorSchema.safeParse(doctor).error, slug).toBeUndefined()
    for (const { id, ...question } of questions) expect(questionSchema.safeParse(question).error, id).toBeUndefined()
  })
  it('견본에는 인물 소개가 없고, 등록한 사진과 약력은 유지한다', () => {
    for (const doctor of doctors) expect(doctor).toMatchObject({ role: '', line: '', intro: '', photo: null, career: [] })
    const profile = { photo: { url: '/portrait.webp', width: 800, height: 1000 }, career: ['등록한 약력'] }
    expect(doctorSchema.parse({ ...doctors[0], ...profile })).toMatchObject(profile)
  })
  it('쓰는 사진이 모두 있다', () => {
    expect(sampleFiles().filter((file) => !existsSync(`public${file}`))).toEqual([])
  })
  it('진료마다 맡는 의사가 있고, 의사는 있는 진료만 맡는다', () => {
    const ids = clinic.treatments.map(({ id }) => id)
    for (const id of ids) expect(doctors.some(({ treatmentIds }) => treatmentIds.includes(id)), id).toBe(true)
    for (const { slug, treatmentIds } of doctors) expect(treatmentIds.filter((id) => !ids.includes(id)), slug).toEqual([])
  })
  it('의료광고에서 쓰면 안 되는 말이 없고, 진료마다 주의할 점이 있다', () => {
    const words = JSON.stringify([clinic, doctors])
    // 치료 후기, 전후 사진, 할인, 효과 보장, 최고·유일, 확인하지 않은 전문의 표시(의료법 제56조)
    expect(words.match(/후기|전후|할인|이벤트|무료|최고|최초|유일|1위|완치|특효|만족|보장|확실|부작용 없|통증 없|안전한|전문의|라식|라섹/g)).toBeNull()
    for (const { name, caution } of clinic.treatments) expect(caution.length, name).toBeGreaterThan(20)
  })
  it('세팅 프롬프트가 어디서나 같은 글이고, 채울 빈칸이 줄마다 하나씩 있다', () => {
    // 인용 표시와 들여쓰기만 떼고 줄까지 비교한다.
    for (const file of ['README.md', 'AGENTS.md'])
      expect(readFileSync(file, 'utf8').replaceAll(/^ *> ?/gm, ''), file).toContain(SETUP_PROMPT)
    expect(SETUP_PROMPT.length).toBeLessThanOrEqual(1000)
    const blanks = SETUP_PROMPT.split('\n').filter((line) => line.endsWith(':')).length
    expect(blanks).toBeGreaterThanOrEqual(5)
    expect(blanks).toBeLessThanOrEqual(8)
  })
})

describe('견본 예약 현황', () => {
  it('언제 열어도 두 주 안에 가능한 날과 마감인 날이 함께 있다', async () => {
    const { doctors: views } = await sampleClinicApi.find()
    for (const now of openings) {
      const states = visitDays(clinic, views, sampleCalendar(now)).slice(0, 14).map(({ state }) => state)
      expect(states.filter((state) => state === 'open').length, now.toISOString()).toBeGreaterThan(5)
      expect(states, now.toISOString()).toContain('full')
      expect(states, now.toISOString()).toContain('closed')
    }
  })
  it('같은 날은 언제 봐도 같은 모습이다', () => {
    const [early, late] = [sampleCalendar(new Date('2026-12-24T00:00:00Z')), sampleCalendar(new Date('2026-12-30T00:00:00Z'))]
    for (const [id, sheets] of Object.entries(late.doctors))
      for (const sheet of sheets.slice(0, 40)) expect(sheet).toEqual(early.doctors[id].find(({ day }) => day === sheet.day))
  })
})

describe('첫 화면과 예약 달력은 같은 날을 같은 말로 보여 준다', () => {
  it('무엇을 고르든 마감과 휴진은 첫 화면과 같고, 가능한 날에는 고를 시각이 반드시 있다', async () => {
    const { doctors: views } = await sampleClinicApi.find()
    const picks: VisitPick[] = [null, ...clinic.treatments].flatMap((treatment) => [null, ...views].map((doctor) => ({ treatment, doctor })))
    for (const now of openings.slice(0, 12)) {
      const calendar = sampleCalendar(now)
      const home = visitDays(clinic, views, calendar)
      for (const pick of picks) {
        const page = visitDays(clinic, views, calendar, pick)
        expect(page.map(({ day }) => day)).toEqual(home.map(({ day }) => day))
        page.forEach(({ day, state }, index) => {
          const seen = home[index].state
          if (seen !== 'open' || state !== 'away') expect(DAY_NOTE[state], day).toBe(DAY_NOTE[seen])
          expect(visitTimes(clinic, views, calendar, pick, day).length > 0, `${day} ${state}`).toBe(state === 'open')
        })
      }
    }
  })
  it('하루의 상태를 visitDays 로만 정한다', () => {
    const read = (file: string) => readFileSync(`src/services/app/${file}`, 'utf8')
    expect(read('page/reserve/use-draft.ts')).toContain('visitDays(clinic, doctors, calendar')
    expect(read('page/home/chart.tsx')).toContain('nextVisits(clinic, doctors, calendar')
    for (const file of ['page/home/chart.tsx', 'page/home/near-days.tsx', 'page/reserve/use-draft.ts', '_components/visit-calendar.tsx', 'page/reserve/time-step.tsx'])
      expect(read(file), file).not.toMatch(/dayState|startsOn|'마감'|'휴진'/)
  })
})

describe('가장 가까운 날', () => {
  it('언제 열어도 처음 오시는 분의 세 날이 차례로 나오고, 예약에서 그대로 고를 수 있다', async () => {
    const { doctors: views } = await sampleClinicApi.find()
    const [first] = clinic.treatments
    for (const now of openings.flatMap((at) => [0, 6, 12].map((hours) => new Date(at.getTime() + hours * 3_600_000)))) {
      const calendar = sampleCalendar(now)
      const next = nextVisits(clinic, views, calendar, first)
      expect(next, now.toISOString()).toHaveLength(3)
      expect(next.map(({ day }) => day)).toEqual(next.map(({ day }) => day).toSorted())
      for (const { day, time } of next) expect(visitTimes(clinic, views, calendar, { treatment: first, doctor: null }, day)[0]).toEqual(time)
    }
  })
  it('시각을 빠뜨리거나 두 번 넣지 않고 오전, 오후, 저녁으로 묶는다', () => {
    const doctor = { ...doctors[0], id: 'a' }
    const groups = groupTimes([600, 710, 720, 1070, 1080, 1230].map((start) => ({ start, doctor })))
    expect(groups.map(({ name, times }) => [name, times.map(({ start }) => start)])).toEqual([['오전', [600, 710]], ['오후', [720, 1070]], ['저녁', [1080, 1230]]])
    expect(groupTimes([{ start: 1100, doctor }]).map(({ name }) => name)).toEqual(['저녁'])
  })
})

describe('검사판의 오늘 빈 시간', () => {
  it('오늘 빈 시각이 없으면 가장 가까운 날을 주고, 있으면 오늘을 준다', async () => {
    const { doctors: views } = await sampleClinicApi.find()
    const [first] = clinic.treatments
    const seen = new Set<boolean>()
    for (const now of openings.flatMap((at) => [0, 6, 12].map((hours) => new Date(at.getTime() + hours * 3_600_000)))) {
      const calendar = sampleCalendar(now)
      const near = nearestTimes(clinic, views, calendar, first)!
      expect(near.today).toBe(near.todayState === 'open')
      expect(near.times.length).toBeGreaterThan(0)
      expect(near.day).toBe(nextVisits(clinic, views, calendar, first)[0].day)
      seen.add(near.today)
    }
    expect(seen.size).toBe(2)
  })
})

describe('검사판', () => {
  const save = (rows: typeof clinic.chart.rows) => clinicSchema.safeParse({ ...clinic, chart: { rows } }).success
  it('없는 곳을 열거나 두 줄이 같은 곳을 열거나 줄이 너무 적으면 저장하지 않는다', () => {
    const [one, two, ...rest] = clinic.chart.rows
    expect(save(clinic.chart.rows)).toBe(true)
    expect(save([{ ...one, opens: '없는 진료' }, two, ...rest])).toBe(false)
    expect(save([{ ...one, opens: two.opens }, two, ...rest])).toBe(false)
    expect(save([one, two])).toBe(false)
  })
  it('흐림을 끌 수 있고, 움직임과 대비 설정을 켠 사람에게는 처음부터 또렷하다', () => {
    const read = (file: string) => readFileSync(`src/services/app/${file}`, 'utf8')
    for (const file of ['page/home/chart.module.css', '_components/focus-scene.module.css']) {
      const quiet = read(file).split('@media (prefers-reduced-motion: reduce), (prefers-contrast: more)')[1]
      expect(quiet, file).toContain('filter: none')
      expect(read(file), file).toMatch(/\.clear [^{]*\{\s*filter: none/)
    }
    expect(read('page/layout/header.tsx')).toContain('<SharpSwitch')
    expect(read('page/home/chart.tsx')).toContain('<SharpSwitch')
  })
})

describe('검사 순서', () => {
  const blur = clinic.treatments.find(({ id }) => id === clinic.focus.treatmentId)!
  it('검사와 이야기하는 시간을 더하면 예약 시간과 같고, 이야기하는 시간이 늘 있다', () => {
    for (const treatment of clinic.treatments) {
      const parts = visitParts(clinic, treatment)
      expect(parts.reduce((sum, { minutes }) => sum + minutes, 0), treatment.name).toBe(treatment.minutes)
      expect(parts.at(-1)!.exam, treatment.name).toBeNull()
      parts.forEach(({ from }, index) => expect(from).toBe(index ? parts[index - 1].from + parts[index - 1].minutes : 0))
    }
  })
  it('고른 거리에 필요 없는 검사는 빠지고, 예약 시간을 넘지 않는다', () => {
    const [all, far, near] = [examsFor(clinic, blur), examsFor(clinic, blur, ['far']), examsFor(clinic, blur, ['near', 'far'])].map((list) => list.map(({ id }) => id))
    expect(near).toEqual(all)
    expect(all.filter((id) => !far.includes(id))).toEqual(['lens'])
    expect(visitParts(clinic, blur, ['far']).reduce((sum, { minutes }) => sum + minutes, 0)).toBeLessThan(blur.minutes)
  })
  it('검사가 예약 시간보다 길거나 없는 검사를 넣으면 저장하지 않는다', () => {
    const save = (change: Partial<typeof blur>) => clinicSchema.safeParse({ ...clinic, treatments: clinic.treatments.map((item) => (item === blur ? { ...item, ...change } : item)) }).success
    expect(save({})).toBe(true)
    expect(save({ minutes: 60 })).toBe(false)
    expect(save({ examIds: ['없는 검사'] })).toBe(false)
  })
  it('동공을 넓히는 검사가 있으면 운전하기 어렵다는 안내가 있고, 급할 때는 기다리지 말라고 적는다', () => {
    expect(examsFor(clinic, blur).some(({ dilates }) => dilates)).toBe(true)
    expect(clinic.dilation).toContain('운전')
    expect(clinic.urgent).toMatch(/전화.*응급실/)
  })
})

describe('어디가 흐린지 고르기', () => {
  it('고를 말에 병 이름, 점수, 시력이 없다', () => {
    const { title, text, spots, when, wears } = clinic.focus
    expect(JSON.stringify([title, text, spots, when, wears]).match(/노안|백내장|녹내장|근시|원시|난시|황반|건조증|증후군|진단|점수|시력|0\.\d/g)).toBeNull()
  })
  it('누르면 들어가고 다시 누르면 빠지며, 가까운 쪽부터 놓이고, 다 빼면 덧붙인 말도 비운다', () => {
    const far = toggleSpot(emptySight, 'far')
    const both = { ...toggleSpot(far, 'near'), when: clinic.focus.when[0] }
    expect(both.spots).toEqual(['near', 'far'])
    expect(sightLines(clinic, both)).toEqual(['책 30cm, 간판 길 건너', clinic.focus.when[0]])
    expect(toggleSpot(toggleSpot(both, 'near'), 'far')).toEqual(emptySight)
  })
  it('주소와 브라우저 저장소에 고른 거리를 넣지 않는다', () => {
    const read = (file: string) => readFileSync(`src/services/app/${file}`, 'utf8')
    for (const file of ['state/sight/model.ts', 'state/sight/actions/pick.ts', '_components/sight-picker.tsx', '_components/focus-scene.tsx', 'page/home/focus-section.tsx', 'page/reserve/sight-step.tsx'])
      expect(read(file), file).not.toMatch(/localStorage|sessionStorage|URLSearchParams|console\./)
  })
})

describe('견본 예약', () => {
  it('브라우저 저장이 막혀도 신청, 찾기, 취소가 이어지고 신청한 시각이 찬다', async () => {
    const { clinic: info, doctors: views, questions: asked } = await sampleClinicApi.find()
    const treatment = info.treatments.at(-1)!
    const times = async () => {
      const calendar = await sampleBooking.calendar()
      const { day } = visitDays(info, views, calendar, { treatment, doctor: null }).slice(1).find(({ state }) => state === 'open')!
      return { day, times: visitTimes(info, views, calendar, { treatment, doctor: null }, day) }
    }
    const before = await times()
    const [{ start, doctor }] = before.times
    const input = {
      doctorId: doctor.id, treatmentId: treatment.id, day: before.day, start, minutes: treatment.minutes, name: '김결', phone: '01000000000', sight: null,
      answers: Object.fromEntries(asked.filter(({ required }) => required).map(({ id, options }) => [id, options[0]])), agreed: true as const, sensitiveAgreed: false,
    }
    const made = await sampleBooking.create(input)
    expect(made).toMatchObject({ doctorName: doctor.name, treatment: treatment.name, status: 'requested', phone: '010-0000-0000', minutes: treatment.minutes })
    await expect(sampleBooking.create(input)).rejects.toThrow('방금 마감')
    // 진료와 정리 시간이 끝나는 시각까지 그 의사의 칸이 찬다.
    const sheet = (await sampleBooking.calendar()).doctors[doctor.id].find(({ day }) => day === before.day)!
    const until = start + treatment.minutes + info.booking.buffer
    expect(dayOf(momentOf(before.day, until))).toBe(before.day)
    expect(sheet.busy.some(([from, to]) => from <= start && until <= to)).toBe(true)
    expect(await sampleBooking.find(made.code, '010-0000-0000')).toEqual(made)
    expect(await sampleBooking.cancel(made.code, made.phone)).toMatchObject({ status: 'cancelled' })
    await expect(sampleBooking.create(input)).resolves.toBeTruthy()
  })
  it('맡지 않는 진료, 바뀐 시간, 동의하지 않은 신청과 거리를 받지 않는다', async () => {
    const [doctor] = doctors
    const [treatment] = clinic.treatments
    const other = clinic.treatments.find(({ id }) => !doctor.treatmentIds.includes(id))!
    const input = {
      doctorId: doctor.slug, treatmentId: treatment.id, day: addDays('2026-12-24', 3), start: 600, minutes: treatment.minutes, name: '김결', phone: '01000000000', sight: null,
      answers: {}, agreed: true as const, sensitiveAgreed: false,
    }
    await expect(sampleBooking.create({ ...input, treatmentId: other.id, minutes: other.minutes })).rejects.toThrow('받지 않는 진료')
    await expect(sampleBooking.create({ ...input, minutes: 10 })).rejects.toThrow('시간이 바뀌었습니다')
    await expect(sampleBooking.create({ ...input, agreed: false as true })).rejects.toThrow('개인정보')
    await expect(sampleBooking.create({ ...input, sight: { ...emptySight, spots: ['near'] } })).rejects.toThrow('동의')
  })
  it('고른 거리는 견본 어디에도 남지 않고, 골랐다는 것만 남는다', async () => {
    const { clinic: info, doctors: views } = await sampleClinicApi.find()
    const [treatment] = info.treatments
    const [{ day, time }] = nextVisits(info, views, await sampleBooking.calendar(), treatment)
    const [word] = info.focus.when
    const made = await sampleBooking.create({
      doctorId: time.doctor.id, treatmentId: treatment.id, day, start: time.start, minutes: treatment.minutes, name: '김결', phone: '01000000000',
      sight: { spots: ['near', 'far'], when: word, wears: '' }, answers: {}, agreed: true, sensitiveAgreed: true,
    })
    expect(made).toMatchObject({ sight: null, sighted: true })
    expect(await sampleBooking.find(made.code, made.phone)).toMatchObject({ sight: null, sighted: true })
    expect(JSON.stringify(keptBookings())).not.toContain(word)
  })
  it('아무 데도 요청을 보내지 않는다', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch')
    await sampleClinicApi.find()
    await sampleBooking.calendar()
    expect(fetch).not.toHaveBeenCalled()
  })
})
