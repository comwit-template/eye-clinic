import type { ImageAsset } from '@/lib/image'
import type { Clinic, DoctorInput, Focus, QuestionInput } from '@/lib/clinic'
import labels from './focus.json'

/** 견본 사진. 만든 방법은 docs/images.md 에 있다. */
const photo = (name: string, width: number, height: number): ImageAsset => ({ url: `/clinic/${name}.webp`, width, height, thumb: `/clinic/${name}-s.webp` })
/** 방은 가로 3:2 */
const wide = (name: string) => photo(name, 1536, 1024)
/** 휴대폰용 방은 세로 4:5 */
const card = (name: string) => photo(name, 1024, 1280)
/** 검사 장비는 1:1 */
const square = (name: string) => photo(name, 1024, 1024)
/** 초점 장면. 같은 크기의 세 장을 겹친다. 글자의 자리는 focus.json 에 있다. */
const scene = (tail: string, width: number, height: number): Focus['wide']['images'] => ({ near: photo(`near${tail}`, width, height), middle: photo(`middle${tail}`, width, height), far: photo(`far${tail}`, width, height) })
const at = (hour: number, minute = 0) => hour * 60 + minute

const day = (opensAt: number, closesAt: number, lunch = true) => ({ open: true, opensAt, closesAt, lunch })

export const clinic: Clinic = {
  name: 'Near & Far',
  koreanName: '니어앤파안과',
  chart: {
    rows: [
      { label: '가까이 멀리', opens: 'focus' },
      { label: '초진 예약 시간', opens: 'today' },
      { label: '눈이 침침할 때', opens: 'blur' },
      { label: '눈이 건조할 때', opens: 'dry' },
      { label: '검사 순서', opens: 'exams' },
    ],
  },
  focus: {
    title: '어디가 흐린가요?',
    text: '잘 안 보이는 거리를 고르면 예상 검사 순서와 시간을 볼 수 있습니다.',
    treatmentId: 'blur',
    spots: {
      near: { name: '책', distance: '30cm' },
      middle: { name: '모니터', distance: '60cm' },
      far: { name: '간판', distance: '길 건너' },
    },
    when: ['어두울 때', '오래 볼 때', '아침에', '늘 그래요'],
    wears: ['안경', '돋보기', '콘택트렌즈', '안 써요'],
    wide: { images: scene('', 1920, 1080), labels: labels.wide },
    tall: { images: scene('-m', 1120, 1400), labels: labels.tall },
  },
  exams: [
    { id: 'auto', name: '굴절 검사', minutes: 5, text: '검사기 안의 풍선 그림을 바라보는 동안 눈의 굴절 상태를 측정합니다.', dilates: false, spots: [], image: square('auto') },
    { id: 'pressure', name: '안압 검사', minutes: 5, text: '눈에 짧게 바람을 불어 안압을 측정합니다.', dilates: false, spots: [], image: null },
    { id: 'read', name: '시력 검사', minutes: 10, text: '한쪽 눈씩 가리고 멀리 있는 글자와 숫자를 읽습니다.', dilates: false, spots: [], image: null },
    { id: 'lens', name: '교정 렌즈 검사', minutes: 10, text: '시험용 안경테에 렌즈를 바꿔 끼우며 책과 모니터를 봅니다.', dilates: false, spots: ['near', 'middle'], image: square('lens') },
    { id: 'tear', name: '눈물 분비량 검사', minutes: 10, text: '아래 눈꺼풀에 가는 종이를 걸치고 약 5분간 눈을 감습니다.', dilates: false, spots: [], image: null },
    { id: 'length', name: '안구 길이 측정', minutes: 10, text: '턱을 받침대에 대고 불빛을 바라봅니다. 기구가 눈에 닿지 않습니다.', dilates: false, spots: [], image: null },
    { id: 'lamp', name: '눈꺼풀과 눈 앞쪽 검사', minutes: 5, text: '턱을 받침대에 대면 의료진이 가느다란 빛을 비춰 살펴봅니다.', dilates: false, spots: [], image: square('lamp') },
    { id: 'wide', name: '산동 검사', minutes: 30, text: '동공을 넓히는 안약을 넣고 20분 넘게 기다린 뒤 눈 안쪽을 검사합니다.', dilates: true, spots: [], image: square('drop') },
  ],
  dilation: '산동 검사 당일에는 운전하지 마세요. 동공을 넓히면 4~5시간 동안 눈이 부시고 가까운 글씨가 흐려 보일 수 있습니다. 어린이는 하루 정도 지속되기도 합니다.',
  urgent: '갑자기 안 보이거나 심하게 아프면 예약을 기다리지 말고 바로 전화하거나 응급실로 가세요.',
  treatments: [
    {
      id: 'first', name: '초진', summary: '시력과 안압을 검사하고 불편한 증상을 상담합니다.', minutes: 40,
      when: '처음 방문하거나 어떤 진료를 선택할지 모를 때, 눈이 자주 충혈되거나 안경을 새로 맞출 때 선택하세요.',
      examIds: ['auto', 'pressure', 'read', 'lamp'],
      caution: '검사 중 동공을 넓히는 안약이 필요하면 먼저 동의를 구합니다. 복용 중인 약과 사용 중인 안약, 알레르기를 알려 주세요.',
    },
    {
      id: 'blur', name: '시야 흐림', summary: '노안과 백내장을 함께 살펴봅니다.', minutes: 80,
      when: '책을 자꾸 멀리 들게 되거나 안경을 써도 시야가 뿌옇거나 밤에 불빛이 번져 보일 때 선택하세요.',
      examIds: ['auto', 'pressure', 'read', 'lens', 'lamp', 'wide'],
      caution: '안약을 넣을 때 잠깐 따가울 수 있습니다. 드물게 안압이 올라 눈 통증과 두통이 나타날 수 있습니다. 귀가 후 이런 증상이 있으면 즉시 전화해 주세요.',
    },
    {
      id: 'dry', name: '눈 건조감', summary: '눈물 분비량과 눈꺼풀 상태를 확인합니다.', minutes: 40,
      when: '눈에 모래가 든 듯 뻑뻑하거나 바람이 불면 눈물이 날 때, 렌즈를 끼고 금방 불편함을 느낄 때 선택하세요.',
      examIds: ['read', 'tear', 'lamp'],
      caution: '방문 2시간 전부터는 인공눈물을 넣지 마세요. 사용 중인 안약은 가져와 주세요. 눈물 분비량 검사 후 잠시 이물감을 느낄 수 있습니다.',
    },
    {
      id: 'child', name: '소아 진료', summary: '아이의 시력과 굴절 상태를 검사합니다.', minutes: 70,
      when: '아이가 TV에 자꾸 다가가거나 칠판을 볼 때 눈을 찡그리는 경우, 학교 검사에서 재검을 권한 경우에 선택하세요.',
      examIds: ['auto', 'read', 'lamp', 'wide'],
      caution: '안약을 넣으면 아이가 졸려 하거나 얼굴이 붉어질 수 있습니다. 하루 정도 가까운 글씨가 흐려 보일 수 있으니 시험이나 숙제가 많은 날은 피해 주세요.',
    },
    {
      id: 'surgery', name: '백내장 수술 상담', summary: '수술이 필요한지, 언제 받으면 좋을지 상담합니다.', minutes: 90,
      when: '다른 병원에서 수술을 권했거나 안경을 바꿔도 일상생활이 불편하다면 검사 후 수술을 미뤄도 괜찮을지 함께 결정합니다.',
      examIds: ['auto', 'pressure', 'read', 'length', 'lamp', 'wide'],
      caution: '수술 후 염증, 감염, 안압 상승, 눈부심, 건조함이 나타날 수 있으며 드물게 재수술이 필요합니다. 전립선 약이나 피를 묽게 하는 약을 드시면 꼭 알려 주세요.',
    },
    {
      id: 'again', name: '재진', summary: '지난 진료 이후 경과를 확인합니다.', minutes: 20,
      when: '처방받은 안약을 사용 중이거나 경과를 확인하러 오실 때 선택하세요.',
      examIds: ['pressure', 'lamp'],
      caution: '안약을 넣고 눈이 더 붉어지거나 가려우면 다음 예약을 기다리지 말고 전화해 주세요.',
    },
  ],
  feeText: '진찰과 대부분의 검사에는 건강보험 수가를 적용합니다. 본인부담금은 나이와 검사 항목에 따라 다릅니다.',
  fees: [
    { name: '안경 처방전', price: '비용 문의', note: '진료 없이 안경만 맞추는 경우입니다.' },
    { name: '콘택트렌즈 검사', price: '비용 문의', note: '' },
    { name: '다초점 인공수정체', price: '비용 문의', note: '한쪽 눈 기준이며 렌즈 종류에 따라 비용이 달라집니다.' },
    { name: '진단서', price: '비용 문의', note: '' },
    { name: '진료 확인서', price: '비용 문의', note: '' },
  ],
  rooms: [
    { name: '접수대', text: '3층 승강기 바로 앞 접수대에서 이름을 말씀해 주세요.', image: wide('door') },
    { name: '검사실', text: '검사 중에만 조명을 낮춥니다. 이동할 때 도움이 필요하면 말씀해 주세요.', image: wide('room'), mobileImage: card('room-m') },
  ],
  hours: {
    week: [
      { open: false, opensAt: at(9), closesAt: at(14), lunch: false },
      day(at(9), at(18, 30)),
      day(at(9), at(18, 30)),
      day(at(9), at(20)),
      day(at(9), at(18, 30)),
      day(at(9), at(18, 30)),
      day(at(9), at(14), false),
    ],
    lunch: { from: at(13), to: at(14) },
    closures: [
      { day: '01-01', name: '새해 첫날' },
      { day: '03-01', name: '삼일절' },
      { day: '05-05', name: '어린이날' },
      { day: '08-15', name: '광복절' },
      { day: '10-03', name: '개천절' },
      { day: '10-09', name: '한글날' },
      { day: '12-25', name: '성탄절' },
    ],
  },
  booking: { step: 30, buffer: 10, lead: 60, months: 2 },
  guides: [
    { title: '쓰던 안경을 가져와 주세요', text: '현재 안경 도수와 검사 결과를 비교합니다. 돋보기와 안경 처방전이 있으면 함께 가져오세요.' },
    { title: '렌즈를 끼고 가도 되나요?', text: '검사 전에는 렌즈를 빼야 하니 렌즈 통과 안경을 챙겨 주세요. 하드렌즈는 며칠 전부터 빼야 할 수 있으니 미리 전화로 문의해 주세요.' },
    { title: '차를 가져가도 되나요?', text: '동공을 넓히는 검사가 있다면 당일 운전은 피하고 대중교통이나 동행인의 차를 이용해 주세요.' },
    { title: '예약을 취소하려면 어떻게 하나요?', text: '방문이 어렵다면 진료 전날까지 전화나 문자로 알려 주세요.' },
  ],
  location: {
    address: '○○시 ○○구 등대로 30, 3층',
    mapUrl: '',
    steps: [
      { place: '○○역 2번 출구', left: '300m' },
      { place: '빵집 앞 횡단보도', left: '120m' },
      { place: '1층에 약국이 있는 건물', left: '30m' },
      { place: '승강기로 3층', left: '0m' },
    ],
    guides: [
      { title: '버스', text: '○○시장 정류장에서 역 방향으로 도보 약 2분입니다.' },
      { title: '주차', text: '건물 지하에 주차한 뒤 귀가 전 접수대에서 차량을 등록해 주세요.' },
      { title: '휠체어와 유아차', text: '문턱이 없고 승강기가 넓습니다. 이동이 불편하면 1층에서 전화해 주세요. 직원이 내려갑니다.' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '', businessNumber: '', licenseNumber: '', reviewNumber: '' },
}

/** 일하는 요일과 시각. 하루를 빼먹으면 쉬는 날이다. 점심과 쉬는 날은 위의 hours 에서 저절로 뺀다. */
const week = (days: Record<number, [from: number, to: number]>): DoctorInput['week'] =>
  Array.from({ length: 7 }, (_, index) => ({ open: index in days, opensAt: days[index]?.[0] ?? at(9), closesAt: days[index]?.[1] ?? at(18, 30) }))

const DAY: [number, number] = [at(9), at(18, 30)]

export const doctors: (DoctorInput & { slug: string })[] = [
  {
    slug: 'jung',
    name: '1진료실',
    role: '',
    line: '',
    intro: '',
    photo: null,
    career: [],
    treatmentIds: ['first', 'blur', 'surgery', 'again'],
    week: week({ 1: DAY, 2: DAY, 3: [at(9), at(20)], 5: DAY, 6: [at(9), at(14)] }),
    active: true,
  },
  {
    slug: 'ryu',
    name: '2진료실',
    role: '',
    line: '',
    intro: '',
    photo: null,
    career: [],
    treatmentIds: ['first', 'blur', 'dry', 'again'],
    week: week({ 1: DAY, 3: DAY, 4: DAY, 5: DAY, 6: [at(9), at(14)] }),
    active: true,
  },
  {
    slug: 'moon',
    name: '3진료실',
    role: '',
    line: '',
    intro: '',
    photo: null,
    career: [],
    treatmentIds: ['first', 'dry', 'child', 'again'],
    week: week({ 2: DAY, 3: [at(14), at(20)], 4: DAY, 5: [at(14), at(18, 30)], 6: [at(9), at(14)] }),
    active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'before', label: '방문 이력', kind: 'choice', options: ['첫 방문', '방문한 적 있음'], required: false },
  { id: 'contact', label: '선호하는 연락 방법', kind: 'choice', options: ['문자', '전화도 가능'], required: false },
]
