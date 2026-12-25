import type { ImageAsset } from '@/lib/image'
import type { Clinic, DoctorInput, Focus, QuestionInput } from '@/lib/clinic'
import labels from './focus.json'

/** 견본 사진. 만든 방법은 docs/images.md 에 있다. */
const photo = (name: string, width: number, height: number): ImageAsset => ({ url: `/clinic/${name}.webp`, width, height, thumb: `/clinic/${name}-s.webp` })
/** 방은 가로 3:2 */
const wide = (name: string) => photo(name, 1536, 1024)
/** 의료진과 휴대폰용 방은 세로 4:5 */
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
      { label: '침침해요', opens: 'blur' },
      { label: '건조해요', opens: 'dry' },
      { label: '오늘 빈 시간', opens: 'today' },
      { label: '처음 오시는 분', opens: 'exams' },
    ],
  },
  focus: {
    title: '어디가 흐린가요?',
    text: '잘 안 보이는 거리를 골라 주세요. 의료진이 먼저 보고 이야기를 시작해요.',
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
    { id: 'auto', name: '굴절 검사', minutes: 5, text: '기계 안의 풍선 그림을 바라봐요. 그림이 또렷해졌다 흐려져요.', dilates: false, spots: [], image: square('auto') },
    { id: 'pressure', name: '안압 재기', minutes: 5, text: '눈에 바람이 한 번 살짝 닿아요.', dilates: false, spots: [], image: null },
    { id: 'read', name: '글자 읽기', minutes: 10, text: '한쪽씩 가리고 먼 곳의 글자와 숫자를 읽어요.', dilates: false, spots: [], image: null },
    { id: 'lens', name: '렌즈 맞춰 보기', minutes: 10, text: '시험 안경테에 렌즈를 바꿔 끼우며 책과 모니터를 봐요.', dilates: false, spots: ['near', 'middle'], image: square('lens') },
    { id: 'tear', name: '눈물 재기', minutes: 10, text: '가는 종이를 아래 눈꺼풀에 걸치고 5분쯤 눈을 감고 있어요.', dilates: false, spots: [], image: null },
    { id: 'length', name: '눈 길이 재기', minutes: 10, text: '턱을 대고 불빛 하나를 바라봐요. 눈에 닿는 것은 없어요.', dilates: false, spots: [], image: null },
    { id: 'lamp', name: '눈 앞쪽 보기', minutes: 5, text: '턱을 대고 앉으면 가는 빛으로 눈꺼풀과 눈 앞쪽을 봐요.', dilates: false, spots: [], image: square('lamp') },
    { id: 'wide', name: '동공 넓혀 안쪽 보기', minutes: 30, text: '안약을 넣고 20분 넘게 기다린 뒤 눈 안쪽을 봐요.', dilates: true, spots: [], image: square('drop') },
  ],
  dilation: '동공을 넓히면 네다섯 시간쯤 눈이 부시고 가까운 글씨가 흐려요. 아이는 하루쯤 가기도 해요. 그날은 운전하지 말고 오세요.',
  urgent: '갑자기 안 보이거나 심하게 아프면 예약을 기다리지 말고 바로 전화하거나 응급실로 가세요.',
  treatments: [
    {
      id: 'first', name: '처음 오시는 분', summary: '어디가 불편한지부터 들어요.', minutes: 40,
      when: '안과가 오랜만이거나 무엇을 골라야 할지 모르겠을 때예요. 눈이 자주 충혈되거나 안경을 새로 맞추고 싶을 때도 여기서 시작하세요.',
      examIds: ['auto', 'pressure', 'read', 'lamp'],
      caution: '검사를 하다가 동공을 넓히는 안약을 넣게 될 수 있어요. 넣기 전에 먼저 여쭤봐요. 드시는 약과 안약, 알레르기를 알려 주세요.',
    },
    {
      id: 'blur', name: '침침해요', summary: '노안과 백내장을 함께 살펴요.', minutes: 80,
      when: '책을 자꾸 멀리 들게 되거나, 안경을 써도 뿌옇거나, 밤에 불빛이 번져 보일 때예요.',
      examIds: ['auto', 'pressure', 'read', 'lens', 'lamp', 'wide'],
      caution: '안약을 넣을 때 잠깐 따가워요. 드물게 안압이 올라 눈이 아프고 머리가 아플 수 있어요. 집에 가신 뒤에 그러면 바로 전화해 주세요.',
    },
    {
      id: 'dry', name: '건조해요', summary: '눈물과 눈꺼풀을 같이 봐요.', minutes: 40,
      when: '모래가 든 것처럼 뻑뻑하거나, 바람이 불면 눈물이 나거나, 렌즈가 금방 불편해질 때예요.',
      examIds: ['read', 'tear', 'lamp'],
      caution: '눈물을 재고 나면 잠깐 이물감이 있을 수 있어요. 오시기 두 시간 앞부터는 인공눈물을 넣지 말아 주세요. 쓰시던 안약은 가져와 주세요.',
    },
    {
      id: 'child', name: '아이 눈', summary: '아이가 편하게 볼 때까지 기다려요.', minutes: 70,
      when: '텔레비전에 자꾸 다가가거나, 칠판을 볼 때 찡그리거나, 학교 검사에서 다시 보라고 했을 때예요.',
      examIds: ['auto', 'read', 'lamp', 'wide'],
      caution: '안약을 넣으면 얼굴이 붉어지거나 졸려 할 수 있어요. 하루쯤 가까운 글씨가 흐리니 시험이나 숙제가 많은 날은 피해 주세요.',
    },
    {
      id: 'surgery', name: '백내장 수술 상담', summary: '할지 말지, 언제 할지 이야기해요.', minutes: 90,
      when: '다른 곳에서 수술 이야기를 들었거나, 안경을 바꿔도 생활이 불편할 때예요. 보고 나서 기다려도 되는지 함께 정해요.',
      examIds: ['auto', 'pressure', 'read', 'length', 'lamp', 'wide'],
      caution: '수술 뒤에는 염증, 감염, 안압 상승, 눈부심, 건조함이 생길 수 있고 드물게 다시 수술하기도 해요. 전립선 약이나 피를 묽게 하는 약을 드시면 꼭 알려 주세요.',
    },
    {
      id: 'again', name: '다시 오시는 분', summary: '그동안 어땠는지 들어요.', minutes: 20,
      when: '안약을 쓰는 중이거나 경과를 보러 오실 때예요.',
      examIds: ['pressure', 'lamp'],
      caution: '안약을 넣고 눈이 더 붉어지거나 가려우면 다음 예약을 기다리지 말고 전화해 주세요.',
    },
  ],
  feeText: '진찰과 여기 적은 검사 대부분은 나라에서 정한 비용을 따라요. 나이와 받은 검사에 따라 내시는 돈이 달라져요.',
  fees: [
    { name: '안경 처방전', price: '00,000원', note: '진료 없이 안경만 맞추러 오신 때예요.' },
    { name: '콘택트렌즈 검사', price: '00,000원', note: '' },
    { name: '다초점 인공수정체', price: '0,000,000원', note: '한쪽 눈에 넣는 렌즈 값이에요. 종류에 따라 달라요.' },
    { name: '진단서', price: '00,000원', note: '' },
    { name: '진료 확인서', price: '0,000원', note: '' },
  ],
  rooms: [
    { name: '들어오는 곳', text: '3층 승강기에서 내리면 바로 앞이에요. 이름만 말씀해 주세요.', image: wide('door') },
    { name: '어두운 방', text: '검사하는 동안만 불을 낮춰요. 옆에서 손을 잡아 드릴 수 있으니 천천히 걸으세요.', image: wide('room'), mobileImage: card('room-m') },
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
    { title: '쓰던 안경을 가져와 주세요', text: '지금 도수와 견주어 봐요. 돋보기와 안경 처방전이 있으면 함께 가져오세요.' },
    { title: '렌즈를 끼고 가도 되나요?', text: '검사 앞에 빼야 해요. 렌즈 통과 안경을 챙겨 주세요. 하드렌즈를 쓰시면 며칠 빼고 와야 할 수 있으니 먼저 전화해 주세요.' },
    { title: '차를 가져가도 되나요?', text: '동공을 넓히는 검사가 있으면 돌아가실 때 운전하기 어려워요. 대중교통이나 함께 오시는 분의 차가 좋아요.' },
    { title: '못 가게 되면요?', text: '전날까지 전화나 문자를 주세요. 그 시각을 다른 분께 드려요.' },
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
      { title: '버스', text: '○○시장 정류장에서 내려 역 쪽으로 2분쯤 걸어요.' },
      { title: '차', text: '건물 지하에 세울 수 있어요. 내려오실 때 접수대에서 등록해 드려요.' },
      { title: '휠체어와 유아차', text: '문턱이 없고 승강기가 넓어요. 눈이 불편하시면 1층에서 전화 주세요. 모시러 내려가요.' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '홍길동', businessNumber: '000-00-00000', licenseNumber: '', reviewNumber: '' },
}

/** 일하는 요일과 시각. 하루를 빼먹으면 쉬는 날이다. 점심과 쉬는 날은 위의 hours 에서 저절로 뺀다. */
const week = (days: Record<number, [from: number, to: number]>): DoctorInput['week'] =>
  Array.from({ length: 7 }, (_, index) => ({ open: index in days, opensAt: days[index]?.[0] ?? at(9), closesAt: days[index]?.[1] ?? at(18, 30) }))

const CAREER = ['면허와 자격을 적는 자리', '공부하고 일한 곳을 적는 자리']
const DAY: [number, number] = [at(9), at(18, 30)]

export const doctors: (DoctorInput & { slug: string })[] = [
  {
    slug: 'jung',
    name: '정하온',
    role: '대표원장',
    line: '무엇이 안 보이는지보다 무엇을 보고 싶은지 먼저 여쭤봐요.',
    intro: '침침하다고 오시는 분을 주로 만나요. 안경을 바꿀 일인지, 기다려도 되는 일인지 차례로 말씀드려요.',
    photo: card('doctor-jung'),
    career: CAREER,
    treatmentIds: ['first', 'blur', 'surgery', 'again'],
    week: week({ 1: DAY, 2: DAY, 3: [at(9), at(20)], 5: DAY, 6: [at(9), at(14)] }),
    active: true,
  },
  {
    slug: 'ryu',
    name: '류시안',
    role: '원장',
    line: '화면을 얼마나 오래 보는지부터 들어요.',
    intro: '눈이 건조하고 뻑뻑한 분을 주로 만나요. 약보다 먼저 바꿀 수 있는 습관이 있는지 살펴요.',
    photo: card('doctor-ryu'),
    career: CAREER,
    treatmentIds: ['first', 'blur', 'dry', 'again'],
    week: week({ 1: DAY, 3: DAY, 4: DAY, 5: DAY, 6: [at(9), at(14)] }),
    active: true,
  },
  {
    slug: 'moon',
    name: '문지후',
    role: '원장',
    line: '아이가 겁내면 보호자부터 앉혀 보여 줘요.',
    intro: '아이 눈과 안경 처방을 맡아요. 검사가 어려운 날은 억지로 하지 않고 다시 오시게 해요.',
    photo: card('doctor-moon'),
    career: CAREER,
    treatmentIds: ['first', 'dry', 'child', 'again'],
    week: week({ 2: DAY, 3: [at(14), at(20)], 4: DAY, 5: [at(14), at(18, 30)], 6: [at(9), at(14)] }),
    active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'before', label: '오신 적이 있나요?', kind: 'choice', options: ['처음이에요', '온 적 있어요'], required: false },
  { id: 'contact', label: '어떻게 연락드릴까요?', kind: 'choice', options: ['문자로 주세요', '전화도 괜찮아요'], required: false },
]
