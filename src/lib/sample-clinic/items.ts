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
      { label: '잠', opens: 'sleep', ...spot(1, 3, 0, 2) },
      { label: '처음 오시는 분', opens: 'first', ...spot(3, 3, 2, 2) },
      { label: '오늘 빈 시간', opens: 'today', ...spot(7, 3, 1, 3) },
    ],
    open: 'digest',
    todayImage: square('paper'),
    emptyImage: square('empty'),
  },
  day: {
    title: '하루 중 언제 불편하세요?',
    text: '줄 위의 시각을 누르고 가까운 말을 골라 주세요. 의료진이 먼저 보고 이야기를 시작해요.',
    words: [
      ['손이 뻣뻣해요', '목이 안 돌아가요', '일어나기 힘들어요', '속이 울렁거려요', '입이 써요', '몸이 부어요'],
      ['속이 더부룩해요', '밥을 먹으면 졸려요', '어깨가 뭉쳐요', '허리가 뻐근해요', '머리가 무거워요', '손발이 차요'],
      ['다리가 저려요', '등이 결려요', '입맛이 없어요', '속이 쓰려요', '눈이 침침해요', '기운이 없어요'],
      ['자다가 깨요', '잠이 안 와요', '식은땀이 나요', '다리에 쥐가 나요', '화장실에 자주 가요', '꿈을 많이 꿔요'],
    ],
  },
  treatments: [
    {
      id: 'first', name: '처음 오시는 분', summary: '표시한 하루를 함께 보며 이야기해요.', minutes: 50,
      herb: '감초', inside: '얇게 썰어 말린 감초 뿌리예요. 씹으면 단맛이 나요.', image: square('licorice'),
      when: '한의원이 처음이거나 어느 진료를 골라야 할지 모르겠을 때예요. 여러 곳이 불편해도 여기서 시작하세요.',
      steps: ['미리 표시한 하루 보기', '맥과 배를 살피며 이야기하기', '침, 뜸, 한약 가운데 무엇을 할지 함께 정하기'],
      caution: '드시는 약과 알레르기, 임신 여부를 꼭 알려 주세요. 처음 온 날 한약을 바로 짓지 않을 수도 있어요. 침과 한약의 부작용은 상담에서 먼저 안내해요.',
    },
    {
      id: 'neck', name: '목과 허리', summary: '어느 때 뻣뻣한지부터 물어요.', minutes: 40,
      herb: '작약', inside: '껍질을 벗겨 말린 작약 뿌리예요. 단면이 희고 단단해요.', image: square('peony'),
      when: '오래 앉아 일하고 나면 목이 굳거나, 아침에 허리를 펴기 힘들 때예요.',
      steps: ['움직여 보며 불편한 자리 찾기', '침이나 뜸, 손으로 하는 치료 가운데 정하기', '누워서 받고 잠깐 쉬기'],
      caution: '침을 맞은 자리에 멍이 들거나 하루 이틀 뻐근할 수 있어요. 피를 묽게 하는 약을 드시면 먼저 말씀해 주세요. 팔다리에 힘이 갑자기 빠지면 예약을 기다리지 말고 응급실로 가 주세요.',
    },
    {
      id: 'digest', name: '소화', summary: '언제 무엇을 드셨는지부터 들어요.', minutes: 30,
      herb: '귤껍질', inside: '말린 귤껍질이에요. 묵힐수록 색이 짙어져요.', image: square('peel'),
      when: '밥을 먹고 나면 속이 더부룩하거나, 자주 얹혀서 끼니가 부담스러울 때예요.',
      steps: ['끼니와 불편한 때 맞춰 보기', '배를 눌러 보며 살피기', '침, 뜸, 한약 가운데 정하기'],
      caution: '한약을 드시고 설사를 하거나 두드러기가 나면 드시지 말고 바로 연락해 주세요. 까닭 없이 몸무게가 줄거나 검은 변을 보면 검사를 먼저 받아 보시라고 말씀드려요.',
    },
    {
      id: 'sleep', name: '잠', summary: '몇 시에 깨는지 줄 위에서 짚어요.', minutes: 40,
      herb: '멧대추 씨', inside: '멧대추 속에 든 씨예요. 작고 반들반들해요.', image: square('jujube'),
      when: '자리에 누워도 잠이 늦게 오거나, 새벽에 깨서 다시 잠들기 어려울 때예요.',
      steps: ['잠드는 때와 깨는 때 맞춰 보기', '저녁에 먹고 마시는 것 살피기', '침이나 한약을 쓸지 함께 정하기'],
      caution: '수면제나 신경안정제를 드시면 스스로 끊지 말고 이름을 알려 주세요. 침을 맞고 나면 잠깐 어지러울 수 있어 누웠다가 일어나요.',
    },
    {
      id: 'moxa', name: '침과 뜸', summary: '정해 둔 치료를 이어서 받아요.', minutes: 30,
      herb: '쑥', inside: '뜸을 뜨는 마른 쑥이에요. 손으로 비벼 부드럽게 만들어요.', image: square('mugwort'),
      when: '지난 진료에서 침이나 뜸을 이어 가기로 하셨을 때예요.',
      steps: ['지난번 뒤로 어땠는지 듣기', '맞을 자리 정하기', '누워서 받기'],
      caution: '침 자리에 멍이나 붓기, 드물게 감염이 생길 수 있어요. 뜸은 뜨거우면 참지 말고 말씀해 주세요. 데거나 물집이 생길 수 있어요.',
    },
    {
      id: 'again', name: '다시 오시는 분', summary: '그동안 하루가 어땠는지 들어요.', minutes: 20,
      herb: '생강', inside: '저며서 말린 생강이에요. 향이 맵고 따뜻해요.', image: square('ginger'),
      when: '한약을 드시는 중이거나 경과를 이야기하러 오실 때예요.',
      steps: ['지난번 하루와 견주어 보기', '드시는 약 살피기', '더 할지 그만할지 함께 정하기'],
      caution: '한약을 드시는 동안 다른 약이 늘었으면 알려 주세요. 속이 불편하거나 가려우면 다음 예약을 기다리지 말고 전화해 주세요.',
    },
  ],
  feeText: '침, 뜸, 부항 치료와 진찰은 나라에서 정한 비용을 따라요. 나이와 치료한 자리에 따라 내시는 돈이 달라져요.',
  fees: [
    { name: '탕약 10일분', price: '000,000원', note: '약재와 양에 따라 달라요. 짓기 전에 말씀드려요.' },
    { name: '환약 10일분', price: '000,000원', note: '' },
    { name: '약침 한 번', price: '00,000원', note: '침 치료와 따로 받아요.' },
    { name: '진단서', price: '00,000원', note: '' },
    { name: '진료 확인서', price: '0,000원', note: '' },
  ],
  visit: {
    title: '처음 오시는 날',
    text: '문을 열고 나갈 때까지 한 시간쯤 걸려요.',
    scenes: [
      { name: '문 앞', when: '도착', text: '이 층 복도 끝의 하얀 문이에요. 신발은 갈아 신지 않아요.', image: wide('door') },
      { name: '기다리는 자리', when: '5분', text: '이름과 연락처만 확인해요. 표시한 하루가 있으면 의료진이 이때 먼저 봐요.', image: wide('waiting'), mobileImage: card('waiting-m') },
      { name: '이야기하는 방', when: '10분', text: '표시한 때부터 차례로 여쭤봐요. 맥을 보고 배를 살펴요.', image: wide('room') },
      { name: '눕는 방', when: '30분', text: '칸마다 커튼을 쳐요. 침을 맞고 십오 분쯤 누워 있어요. 불편하면 손 옆의 종을 울려 주세요.', image: wide('bed'), mobileImage: card('bed-m') },
      { name: '약 짓는 곳', when: '지을 때만', text: '한약을 짓기로 하면 여기서 재고 달여요. 무엇을 넣는지 적어서 드려요.', image: wide('brew') },
      { name: '나가는 곳', when: '1시간', text: '다음에 올 날은 꼭 정하지 않아도 돼요. 비용과 주의할 점을 듣고 가세요.', image: wide('counter') },
    ],
  },
  tools: {
    title: '손에 닿는 것들',
    items: [
      { name: '침', text: '한 번 쓰고 버려요.', image: square('needle') },
      { name: '뜸', text: '쑥을 태워 따뜻하게 해요.', image: square('moxa') },
      { name: '부항', text: '유리컵을 씻고 소독해서 써요.', image: square('cup') },
      { name: '약저울', text: '서랍에서 꺼낸 약재를 달아요.', image: square('scale') },
      { name: '약봉지', text: '한 번 드실 만큼씩 담아요.', image: square('pouch') },
      { name: '첩약', text: '집에서 달이실 분께 종이로 싸 드려요.', image: square('wrap') },
      { name: '상자', text: '드시는 때와 양을 적어 넣어요.', image: square('box') },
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
    { title: '먹는 약이 있어요', text: '이름을 적거나 약봉지를 가져와 주세요. 함께 드셔도 되는지 먼저 살펴요.' },
    { title: '못 가게 되면요?', text: '전날까지 전화나 문자를 주세요. 그 시각을 다른 분께 드려요.' },
  ],
  location: {
    address: '○○시 ○○구 서랍길 12, 2층',
    map: wide('map'),
    mapUrl: '',
    x: 56,
    y: 52,
    image: wide('door'),
    guides: [
      { title: '지하철', text: '○○역 2번 출구에서 5분쯤 걸어요.' },
      { title: '차', text: '건물 지하에 세울 수 있어요. 내려오실 때 접수대에서 등록해 드려요.' },
      { title: '휠체어와 유아차', text: '승강기로 이 층까지 올라오시고, 문턱은 없어요.' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '홍길동', businessNumber: '000-00-00000', licenseNumber: '', reviewNumber: '' },
}

/** 일하는 요일과 시각. 하루를 빼먹으면 쉬는 날이다. 점심과 쉬는 날은 위의 hours 에서 저절로 뺀다. */
const week = (days: Record<number, [from: number, to: number]>): DoctorInput['week'] =>
  Array.from({ length: 7 }, (_, index) => ({ open: index in days, opensAt: days[index]?.[0] ?? at(9, 30), closesAt: days[index]?.[1] ?? at(19) }))

const CAREER = ['면허와 자격을 적는 자리', '공부하고 일한 곳을 적는 자리']

export const doctors: (DoctorInput & { slug: string })[] = [
  {
    slug: 'yoon',
    name: '윤서해',
    role: '대표원장',
    line: '하루가 어떻게 흘러가는지부터 여쭤봐요.',
    intro: '처음 오시는 분을 주로 만나요. 표시해 주신 하루를 앞에 두고 차례로 이야기해요.',
    photo: card('doctor-yoon'),
    career: CAREER,
    treatmentIds: ['first', 'digest', 'sleep', 'again'],
    week: week({ 1: [at(9, 30), at(19)], 2: [at(9, 30), at(19)], 3: [at(14), at(21)], 5: [at(9, 30), at(19)], 6: [at(9), at(14)] }),
    active: true,
  },
  {
    slug: 'baek',
    name: '백도현',
    role: '원장',
    line: '움직여 보시라고 자주 말씀드려요.',
    intro: '목과 허리가 불편한 분을 주로 만나요. 앉는 자세와 일하는 시간을 함께 살펴요.',
    photo: card('doctor-baek'),
    career: CAREER,
    treatmentIds: ['first', 'neck', 'moxa', 'again'],
    week: week({ 1: [at(9, 30), at(19)], 3: [at(9, 30), at(18)], 4: [at(9, 30), at(19)], 5: [at(9, 30), at(19)], 6: [at(9), at(14)] }),
    active: true,
  },
  {
    slug: 'ok',
    name: '옥지안',
    role: '원장',
    line: '약은 무엇을 넣는지 적어 드려요.',
    intro: '한약을 짓고 달이는 일을 맡아요. 드시는 양약과 겹치는 것이 없는지 먼저 살펴요.',
    photo: card('doctor-ok'),
    career: CAREER,
    treatmentIds: ['first', 'digest', 'sleep', 'moxa', 'again'],
    week: week({ 2: [at(9, 30), at(19)], 3: [at(14), at(21)], 4: [at(9, 30), at(19)], 5: [at(14), at(19)] }),
    active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'before', label: '오신 적이 있나요?', kind: 'choice', options: ['처음이에요', '온 적 있어요'], required: false },
  { id: 'contact', label: '어떻게 연락드릴까요?', kind: 'choice', options: ['문자로 주세요', '전화도 괜찮아요'], required: false },
]
