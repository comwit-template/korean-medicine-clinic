import type { ImageAsset } from '@/lib/image'
import type { Cabinet, Clinic, DoctorInput, QuestionInput } from '@/lib/clinic'
import cabinet from './cabinet.json'

/** 견본 사진. 만든 방법은 docs/images.md 에 있다. */
const photo = (name: string, width: number, height: number): ImageAsset => ({ url: `/clinic/${name}.webp`, width, height, thumb: `/clinic/${name}-s.webp` })
/** 공간, 입구, 약도는 가로 3:2 */
const wide = (name: string) => photo(name, 1536, 1024)
/** 의료진과 휴대폰용 공간은 세로 4:5 */
const card = (name: string) => photo(name, 1024, 1280)
/** 약재가 든 서랍, 도구, 약 포장은 1:1 */
const square = (name: string) => photo(name, 1024, 1024)
const at = (hour: number, minute = 0) => hour * 60 + minute
/** 약장의 칸. 왼쪽 위가 0, 0 이다. 앞은 넓은 화면, 뒤는 휴대폰. 열린 서랍이 아래 칸을 덮으므로 이름표를 위아래로 붙이지 않는다. */
const spot = (col: number, row: number, tallCol: number, tallRow: number) => ({ wide: { col, row }, tall: { col: tallCol, row: tallRow } })

const day = (opensAt: number, closesAt: number, lunch = true) => ({ open: true, opensAt, closesAt, lunch })

export const clinic: Clinic = {
  name: 'Warmwell',
  koreanName: '웜웰한의원',
  cabinet: {
    ...(cabinet as Pick<Cabinet, 'wide' | 'tall'>),
    name: spot(4, 2, 1, 1),
    drawers: [
      { label: '목과 허리', opens: 'neck', ...spot(2, 1, 0, 0) },
      { label: '소화', opens: 'digest', ...spot(6, 1, 2, 0) },
      { label: '수면', opens: 'sleep', ...spot(1, 3, 0, 2) },
      { label: '처음 오시는 분', opens: 'first', ...spot(3, 3, 2, 2) },
      { label: '오늘 예약', opens: 'today', ...spot(7, 3, 1, 3) },
    ],
    open: 'first',
    todayImage: square('paper'),
    emptyImage: square('empty'),
  },
  day: {
    title: '하루 중 언제 불편하세요?',
    text: '불편한 시간대만 표시하거나 증상도 함께 고를 수 있습니다. 표시 없이 예약하셔도 됩니다.',
    words: [
      ['손이 뻣뻣해요', '목이 안 돌아가요', '일어나기 힘들어요', '속이 울렁거려요', '입이 써요', '몸이 부어요'],
      ['속이 더부룩해요', '밥을 먹으면 졸려요', '어깨가 뭉쳐요', '허리가 뻐근해요', '머리가 무거워요', '손발이 차요'],
      ['다리가 저려요', '등이 결려요', '입맛이 없어요', '속이 쓰려요', '눈이 침침해요', '기운이 없어요'],
      ['자다가 깨요', '잠이 안 와요', '식은땀이 나요', '다리에 쥐가 나요', '화장실에 자주 가요', '꿈을 많이 꿔요'],
    ],
  },
  treatments: [
    {
      id: 'first', name: '초진', summary: '첫 방문이거나 진료 선택이 어려운 분께 권합니다.', minutes: 50,
      herb: '감초', inside: '얇게 썰어 말린 감초 뿌리예요. 씹으면 단맛이 나요.', image: square('licorice'),
      when: '여러 곳이 불편하다면 첫 상담에서 함께 말씀해 주세요.',
      steps: ['불편한 증상과 시간대 확인', '맥과 복부 상태 확인', '상담 후 침·뜸·한약 등 치료 방법 결정'],
      caution: '드시는 약과 알레르기, 임신 여부를 꼭 알려 주세요. 처음 온 날 한약을 바로 짓지 않을 수도 있어요. 침과 한약의 부작용은 상담에서 먼저 안내해요.',
    },
    {
      id: 'neck', name: '목과 허리', summary: '목이나 허리를 움직일 때 불편한 부위를 살핍니다.', minutes: 40,
      herb: '작약', inside: '껍질을 벗겨 말린 작약 뿌리예요. 단면이 희고 단단해요.', image: square('peony'),
      when: '오래 앉아 일한 뒤 목이 굳거나 아침에 허리를 펴기 힘들 때 받는 진료입니다.',
      steps: ['자세와 움직임 확인', '침·뜸·수기 치료 중 치료 방법 결정', '치료 후 잠시 휴식'],
      caution: '침을 맞은 자리에 멍이 들거나 하루 이틀 뻐근할 수 있어요. 피를 묽게 하는 약을 드시면 먼저 말씀해 주세요. 팔다리에 힘이 갑자기 빠지면 예약을 기다리지 말고 응급실로 가 주세요.',
    },
    {
      id: 'digest', name: '소화', summary: '식사와 증상 사이의 관계를 살핍니다.', minutes: 30,
      herb: '귤껍질', inside: '말린 귤껍질이에요. 묵힐수록 색이 짙어져요.', image: square('peel'),
      when: '식후에 속이 더부룩하거나 자주 체한다면 최근에 드신 음식과 불편했던 시간을 말씀해 주세요.',
      steps: ['식사 내용과 증상이 나타난 시간 확인', '복부 진찰', '침·뜸·한약 중 치료 방법 결정'],
      caution: '한약을 드시고 설사를 하거나 두드러기가 나면 드시지 말고 바로 연락해 주세요. 까닭 없이 몸무게가 줄거나 검은 변을 보면 검사를 먼저 받아 보시라고 말씀드려요.',
    },
    {
      id: 'sleep', name: '수면', summary: '잠드는 시간과 밤에 깨는 시간을 확인합니다.', minutes: 40,
      herb: '멧대추 씨', inside: '멧대추 속에 든 씨예요. 작고 반들반들해요.', image: square('jujube'),
      when: '잠이 쉽게 들지 않거나 새벽에 깨서 다시 잠들기 어려울 때 받는 진료입니다.',
      steps: ['평소 수면 습관 확인', '저녁 식사와 음료 섭취 확인', '침 치료나 한약 처방 여부 상담'],
      caution: '수면제나 신경안정제를 드시면 스스로 끊지 말고 이름을 알려 주세요. 침을 맞고 나면 잠깐 어지러울 수 있어 누웠다가 일어나요.',
    },
    {
      id: 'moxa', name: '침과 뜸', summary: '이전에 정한 침·뜸 치료를 이어갑니다.', minutes: 30,
      herb: '쑥', inside: '뜸을 뜨는 마른 쑥이에요. 손으로 비벼 부드럽게 만들어요.', image: square('mugwort'),
      when: '지난 치료 후 불편했던 점이 있다면 시술 전에 말씀해 주세요.',
      steps: ['치료 후 경과 확인', '치료 부위 결정', '누운 자세로 치료'],
      caution: '침 자리에 멍이나 붓기, 드물게 감염이 생길 수 있어요. 뜸은 뜨거우면 참지 말고 말씀해 주세요. 데거나 물집이 생길 수 있어요.',
    },
    {
      id: 'again', name: '재진', summary: '지난 진료 후 증상 변화를 살핍니다.', minutes: 20,
      herb: '생강', inside: '저며서 말린 생강이에요. 향이 맵고 따뜻해요.', image: square('ginger'),
      when: '한약 복용 중 상담이 필요하거나 치료 경과를 확인할 때 받는 진료입니다.',
      steps: ['증상 변화 확인', '복용 중인 약 확인', '치료를 이어갈지 상담'],
      caution: '한약을 드시는 동안 다른 약이 늘었으면 알려 주세요. 속이 불편하거나 가려우면 다음 예약을 기다리지 말고 전화해 주세요.',
    },
  ],
  feeText: '진찰과 침·뜸·부항 치료에는 건강보험 수가를 적용합니다. 본인부담금은 나이와 치료 부위에 따라 다릅니다.',
  fees: [
    { name: '탕약 10일분', price: '금액 미정', note: '약재의 종류와 양에 따라 다릅니다. 조제 전에 비용을 안내합니다.' },
    { name: '환약 10일분', price: '금액 미정', note: '' },
    { name: '약침 1회', price: '금액 미정', note: '침 치료비와 별도로 청구합니다.' },
    { name: '진단서', price: '금액 미정', note: '' },
    { name: '진료 확인서', price: '금액 미정', note: '' },
  ],
  visit: {
    title: '처음 오시는 날',
    text: '접수부터 수납까지 약 1시간이 걸립니다.',
    scenes: [
      { name: '입구', when: '도착', text: '2층 복도 끝에 있습니다. 신발을 신고 들어오시면 됩니다.', image: wide('door') },
      { name: '접수', when: '5분', text: '이름과 연락처를 확인합니다. 사전 문진에 동의하신 경우 의료진이 답변을 미리 살핍니다.', image: wide('waiting'), mobileImage: card('waiting-m') },
      { name: '진료실', when: '10분', text: '증상이 나타나는 시간을 여쭙고 맥과 복부 상태를 살핍니다.', image: wide('room') },
      { name: '치료실', when: '30분', text: '침을 맞은 뒤 약 15분간 누워서 쉽니다. 불편하시면 손 옆의 호출벨을 눌러 주세요.', image: wide('bed'), mobileImage: card('bed-m') },
      { name: '탕전실', when: '한약 처방 시', text: '약재를 계량해 달이고, 처방에 사용한 약재 목록을 드립니다.', image: wide('brew') },
      { name: '수납', when: '1시간', text: '진료비와 주의사항을 안내합니다. 다음 방문일은 나중에 정하셔도 됩니다.', image: wide('counter') },
    ],
  },
  tools: {
    title: '진료 도구와 한약 포장',
    items: [
      { name: '침', text: '일회용 침을 사용합니다.', image: square('needle') },
      { name: '뜸', text: '쑥을 태워 온열 자극을 줍니다.', image: square('moxa') },
      { name: '부항', text: '유리컵은 세척하고 소독한 후 사용합니다.', image: square('cup') },
      { name: '약저울', text: '처방에 맞춰 약재의 무게를 잽니다.', image: square('scale') },
      { name: '약봉지', text: '한 번에 복용할 양씩 나눠 담습니다.', image: square('pouch') },
      { name: '첩약', text: '집에서 달일 약재는 종이로 포장합니다.', image: square('wrap') },
      { name: '상자', text: '복용 시간과 용량을 적어 동봉합니다.', image: square('box') },
    ],
  },
  hours: {
    week: [
      { open: false, opensAt: at(9), closesAt: at(14), lunch: false },
      day(at(9, 30), at(19)),
      day(at(9, 30), at(19)),
      day(at(9, 30), at(21)),
      day(at(9, 30), at(19)),
      day(at(9, 30), at(19)),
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
    { title: '무엇을 입고 가나요?', text: '팔꿈치와 무릎 위로 걷기 쉬운 옷이면 돼요. 갈아입을 옷도 있어요.' },
    { title: '밥을 먹고 가도 되나요?', text: '네. 다만 너무 배고프거나 바로 드신 뒤에는 침을 맞고 어지러울 수 있어요. 한 시간쯤 지나서 오시면 좋아요.' },
    { title: '복용 중인 약이 있다면요?', text: '이름을 적거나 약봉지를 가져와 주세요. 함께 드셔도 되는지 먼저 살펴요.' },
    { title: '방문이 어렵다면요?', text: '예약일 전날까지 전화나 문자로 알려 주세요.' },
  ],
  location: {
    address: '○○시 ○○구 서랍길 12, 2층',
    map: wide('map'),
    mapUrl: '',
    x: 56,
    y: 52,
    image: wide('door'),
    guides: [
      { title: '지하철', text: '○○역 2번 출구에서 걸어서 약 5분 거리입니다.' },
      { title: '주차', text: '건물 지하에 주차 후 접수대에서 차량 번호를 등록해 주세요.' },
      { title: '휠체어와 유아차', text: '엘리베이터로 2층까지 오실 수 있습니다. 입구에 문턱이 없습니다.' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '', businessNumber: '', licenseNumber: '', reviewNumber: '' },
}

/** 일하는 요일과 시각. 하루를 빼먹으면 쉬는 날이다. 점심과 쉬는 날은 위의 hours 에서 저절로 뺀다. */
const week = (days: Record<number, [from: number, to: number]>): DoctorInput['week'] =>
  Array.from({ length: 7 }, (_, index) => ({ open: index in days, opensAt: days[index]?.[0] ?? at(9, 30), closesAt: days[index]?.[1] ?? at(19) }))

export const doctors: (DoctorInput & { slug: string })[] = [
  {
    slug: 'yoon',
    name: '1진료실',
    role: '', line: '', intro: '', photo: null, career: [],
    treatmentIds: ['first', 'digest', 'sleep', 'again'],
    week: week({ 1: [at(9, 30), at(19)], 2: [at(9, 30), at(19)], 3: [at(14), at(21)], 5: [at(9, 30), at(19)], 6: [at(9), at(14)] }),
    active: true,
  },
  {
    slug: 'baek',
    name: '2진료실',
    role: '', line: '', intro: '', photo: null, career: [],
    treatmentIds: ['first', 'neck', 'moxa', 'again'],
    week: week({ 1: [at(9, 30), at(19)], 3: [at(9, 30), at(18)], 4: [at(9, 30), at(19)], 5: [at(9, 30), at(19)], 6: [at(9), at(14)] }),
    active: true,
  },
  {
    slug: 'ok',
    name: '3진료실',
    role: '', line: '', intro: '', photo: null, career: [],
    treatmentIds: ['first', 'digest', 'sleep', 'moxa', 'again'],
    week: week({ 2: [at(9, 30), at(19)], 3: [at(14), at(21)], 4: [at(9, 30), at(19)], 5: [at(14), at(19)] }),
    active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'before', label: '이전에 방문하셨나요?', kind: 'choice', options: ['첫 방문', '방문한 적 있음'], required: false },
  { id: 'contact', label: '선호하는 연락 방법', kind: 'choice', options: ['문자', '전화 가능'], required: false },
]
