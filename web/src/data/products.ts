// 샘플 데이터예요. 실제 상품, 원재료, 알레르기 정보가 아니에요.
// 실제 서비스에서는 판매자가 등록하고 검수한 데이터만 보여줘야 해요. (PRD NFR-05)

export type Difficulty = '쉬움' | '보통' | '어려움'

export type Category = 'korean' | 'western' | 'camping'

export interface Ingredient {
  name: string
  amount: string
}

export interface CookingStep {
  title: string
  description: string
  /** 이 단계에서 쓰는 재료 */
  ingredients: string[]
  /** 이 단계 타이머 시간(초). 없으면 타이머를 보여주지 않아요. */
  timerSeconds?: number
  tip?: string
}

export type SafetyKind = 'fire' | 'knife' | 'microwave' | 'hot'

export interface SafetyNote {
  kind: SafetyKind
  text: string
}

export interface Product {
  id: string
  name: string
  brand: string
  price: number
  originalPrice?: number
  rating: number
  reviewCount: number
  cookMinutes: number
  difficulty: Difficulty
  servings: number
  tool: string
  beginnerNote?: string
  categories: Category[]
  soldOut?: boolean
  /** 사진 대신 보여줄 그림 (이미지가 아직 없어서) */
  emoji: string
  /** 카드 왼쪽 위 표시. Figma 02 탐색 화면 기준 */
  badge?: '초보 OK' | '인기' | '신상'
  description: string
  components: Ingredient[]
  /** 원재료. 비어 있으면 화면에 '미등록'으로 보여줘요. (US-03) */
  rawMaterials?: string[]
  /** 알레르기 유발 성분. undefined면 '미등록'이에요. */
  allergens?: string[]
  storage?: string
  safety: SafetyNote[]
  steps: CookingStep[]
}

export const products: Product[] = [
  {
    id: 'tomato-spaghetti',
    name: '토마토 스파게티',
    brand: '파스타조아',
    badge: '초보 OK',
    price: 5500,
    originalPrice: 6900,
    rating: 4.8,
    reviewCount: 1203,
    cookMinutes: 15,
    difficulty: '쉬움',
    servings: 1,
    tool: '냄비 1개',
    beginnerNote: '칼질 없이 OK · 재료 손질 완료',
    categories: ['western'],
    emoji: '🍝',
    description: '면을 삶고 소스만 부으면 끝나는 1인분 토마토 스파게티예요. 재료가 모두 손질되어 있어 칼과 도마가 필요 없어요.',
    components: [
      { name: '스파게티 면', amount: '100g' },
      { name: '토마토 소스', amount: '150g' },
      { name: '다진 마늘', amount: '10g' },
      { name: '파마산 치즈', amount: '5g' },
    ],
    rawMaterials: ['듀럼밀 세몰리나', '토마토', '양파', '마늘', '올리브유', '자연치즈'],
    allergens: ['밀', '우유', '토마토'],
    storage: '냉장 보관 0~10℃, 받은 날부터 3일 안에 드세요.',
    safety: [
      { kind: 'hot', text: '끓는 물이 튈 수 있어요. 면은 천천히 넣어 주세요.' },
      { kind: 'fire', text: '조리가 끝나면 가스불이나 인덕션이 꺼졌는지 꼭 확인해요.' },
    ],
    steps: [
      {
        title: '재료를 확인해요',
        description: '봉투에서 재료를 모두 꺼내 구성품과 같은지 확인해요. 냄비 1개를 준비해요.',
        ingredients: ['스파게티 면 100g', '토마토 소스 150g', '다진 마늘 10g', '파마산 치즈 5g'],
        tip: '재료를 미리 꺼내 두면 조리 중에 허둥대지 않아요.',
      },
      {
        title: '물을 끓여요',
        description: '냄비에 물 1L를 붓고 센 불에 올려요. 물이 보글보글 끓을 때까지 기다려요.',
        ingredients: ['물 1L'],
        timerSeconds: 300,
        tip: '뚜껑을 덮으면 물이 더 빨리 끓어요.',
      },
      {
        title: '면을 8분 삶아요',
        description: '끓는 물에 소금과 면을 넣어요. 면이 서로 붙지 않게 가끔 저어 주세요.',
        ingredients: ['스파게티 면 100g', '소금 1작은술', '물 1L'],
        timerSeconds: 480,
        tip: '면 하나를 꺼내 씹어 보고 가운데가 딱딱하지 않으면 다 익은 거예요.',
      },
      {
        title: '소스를 데워요',
        description: '면을 체에 밭쳐 물을 버려요. 같은 냄비에 다진 마늘과 토마토 소스를 넣고 약한 불에서 2분 데워요.',
        ingredients: ['다진 마늘 10g', '토마토 소스 150g'],
        timerSeconds: 120,
        tip: '뜨거운 물을 버릴 때는 냄비 손잡이를 장갑이나 행주로 잡아요.',
      },
      {
        title: '면과 섞으면 완성',
        description: '불을 끄고 면을 다시 넣어 소스와 골고루 섞어요. 접시에 담고 파마산 치즈를 뿌려요.',
        ingredients: ['파마산 치즈 5g'],
        tip: '불을 끈 다음 섞으면 소스가 타지 않아요.',
      },
    ],
  },
  {
    id: 'mala-cream-tteokbokki',
    name: '마라 크림 떡볶이',
    brand: '떡볶이연구소',
    badge: '신상',
    price: 7100,
    originalPrice: 8900,
    rating: 4.6,
    reviewCount: 512,
    cookMinutes: 20,
    difficulty: '보통',
    servings: 2,
    tool: '팬 1개',
    beginnerNote: '칼질 없이 OK · 재료 손질 완료',
    categories: ['korean'],
    soldOut: true,
    emoji: '🌶️',
    description: '마라의 얼얼함과 크림의 부드러움을 함께 즐기는 2인분 떡볶이예요.',
    components: [
      { name: '떡볶이 떡', amount: '300g' },
      { name: '마라 크림 소스', amount: '120g' },
      { name: '어묵', amount: '80g' },
      { name: '모차렐라 치즈', amount: '40g' },
    ],
    rawMaterials: ['쌀', '우유', '마라 양념', '어육', '자연치즈'],
    allergens: ['밀', '우유', '대두', '고등어'],
    storage: '냉장 보관 0~10℃',
    safety: [
      { kind: 'fire', text: '소스가 튈 수 있으니 중간 불에서 저어 가며 조리해요.' },
      { kind: 'hot', text: '치즈가 녹으면 매우 뜨거워요. 한 김 식힌 뒤 먹어요.' },
    ],
    steps: [
      {
        title: '떡을 물에 불려요',
        description: '떡을 찬물에 5분 담가 부드럽게 만들어요.',
        ingredients: ['떡볶이 떡 300g'],
        timerSeconds: 300,
      },
      {
        title: '소스를 끓여요',
        description: '팬에 물 200ml와 마라 크림 소스를 넣고 중간 불로 끓여요.',
        ingredients: ['마라 크림 소스 120g', '물 200ml'],
        timerSeconds: 180,
      },
      {
        title: '떡과 어묵을 넣어요',
        description: '떡과 어묵을 넣고 소스가 걸쭉해질 때까지 저어 가며 끓여요.',
        ingredients: ['떡볶이 떡 300g', '어묵 80g'],
        timerSeconds: 360,
      },
      {
        title: '치즈를 올리면 완성',
        description: '불을 끄고 모차렐라 치즈를 올린 뒤 뚜껑을 덮어 1분 녹여요.',
        ingredients: ['모차렐라 치즈 40g'],
        timerSeconds: 60,
      },
    ],
  },
  {
    id: 'bulgogi-rice-bowl',
    name: '소불고기 덮밥',
    brand: '한끼든든',
    badge: '인기',
    price: 7900,
    originalPrice: 8800,
    rating: 4.7,
    reviewCount: 864,
    cookMinutes: 12,
    difficulty: '쉬움',
    servings: 1,
    tool: '프라이팬 1개',
    beginnerNote: '칼질 없이 OK · 재료 손질 완료',
    categories: ['korean'],
    emoji: '🍚',
    description: '양념된 소불고기를 볶아 밥 위에 올리는 든든한 1인분 덮밥이에요.',
    components: [
      { name: '양념 소불고기', amount: '150g' },
      { name: '즉석밥', amount: '210g' },
      { name: '양파', amount: '50g' },
      { name: '대파', amount: '20g' },
    ],
    rawMaterials: ['소고기(호주산)', '간장', '배', '양파', '대파', '쌀'],
    allergens: ['대두', '밀', '쇠고기'],
    storage: '냉장 보관 0~4℃, 받은 날부터 2일 안에 드세요.',
    safety: [
      { kind: 'fire', text: '고기는 속까지 완전히 익혀 먹어요. 붉은색이 남아 있으면 더 볶아요.' },
      { kind: 'microwave', text: '즉석밥은 비닐을 살짝 뜯고 전자레인지에 돌려요. 꺼낼 때 뜨거우니 조심해요.' },
    ],
    steps: [
      {
        title: '밥을 데워요',
        description: '즉석밥 비닐을 점선까지 뜯고 전자레인지에 2분 돌려요.',
        ingredients: ['즉석밥 210g'],
        timerSeconds: 120,
        tip: '꺼낼 때 그릇 가장자리를 잡으면 덜 뜨거워요.',
      },
      {
        title: '팬을 달궈요',
        description: '프라이팬을 중간 불에 올려 1분 달궈요. 기름은 넣지 않아도 돼요.',
        ingredients: [],
        timerSeconds: 60,
      },
      {
        title: '고기와 채소를 볶아요',
        description: '소불고기와 양파를 넣고 고기 색이 모두 갈색이 될 때까지 볶아요. 마지막에 대파를 넣어요.',
        ingredients: ['양념 소불고기 150g', '양파 50g', '대파 20g'],
        timerSeconds: 300,
        tip: '젓가락보다 뒤집개를 쓰면 고기가 잘 섞여요.',
      },
      {
        title: '밥 위에 올리면 완성',
        description: '불을 끄고 볶은 고기를 밥 위에 올려요.',
        ingredients: [],
        tip: '팬은 식은 뒤에 설거지해요.',
      },
    ],
  },
  {
    id: 'gambas',
    name: '감바스 알 아히요',
    brand: '캠핑셰프',
    badge: '인기',
    price: 9900,
    originalPrice: 11900,
    rating: 4.5,
    reviewCount: 341,
    cookMinutes: 15,
    difficulty: '쉬움',
    servings: 2,
    tool: '팬 1개',
    beginnerNote: '칼질 없이 OK · 새우 손질 완료',
    categories: ['western', 'camping'],
    emoji: '🦐',
    description: '캠핑장에서도 팬 하나로 만드는 2인분 감바스예요.',
    components: [
      { name: '손질 새우', amount: '150g' },
      { name: '올리브 오일', amount: '80ml' },
      { name: '편마늘', amount: '20g' },
      { name: '바게트', amount: '4조각' },
    ],
    rawMaterials: ['새우', '올리브유', '마늘', '페퍼론치노', '밀가루'],
    allergens: ['새우', '밀'],
    storage: '냉동 보관 -18℃ 이하',
    safety: [
      { kind: 'fire', text: '기름이 뜨거워지면 불이 붙을 수 있어요. 센 불을 피하고 자리를 비우지 마세요.' },
      { kind: 'hot', text: '물기가 있는 새우를 넣으면 기름이 튀어요. 키친타월로 물기를 닦아요.' },
    ],
    steps: [
      {
        title: '새우 물기를 닦아요',
        description: '해동한 새우를 키친타월로 톡톡 두드려 물기를 없애요.',
        ingredients: ['손질 새우 150g'],
      },
      {
        title: '마늘을 익혀요',
        description: '팬에 올리브 오일과 편마늘을 넣고 약한 불에서 마늘이 노릇해질 때까지 익혀요.',
        ingredients: ['올리브 오일 80ml', '편마늘 20g'],
        timerSeconds: 180,
      },
      {
        title: '새우를 넣어요',
        description: '새우를 넣고 색이 분홍색으로 바뀔 때까지 익혀요. 바게트를 곁들이면 완성이에요.',
        ingredients: ['손질 새우 150g', '바게트 4조각'],
        timerSeconds: 240,
      },
    ],
  },
  {
    id: 'kimchi-stew',
    name: '돼지고기 김치찌개',
    brand: '한끼정식',
    badge: '초보 OK',
    price: 6900,
    originalPrice: 7900,
    rating: 4.7,
    reviewCount: 2140,
    cookMinutes: 20,
    difficulty: '쉬움',
    servings: 2,
    tool: '냄비 1개',
    beginnerNote: '칼질 없이 OK · 재료 손질 완료',
    categories: ['korean'],
    emoji: '🍲',
    description: '육수와 김치가 모두 들어 있어 물만 부으면 되는 2인분 김치찌개예요.',
    components: [
      { name: '볶음 김치', amount: '200g' },
      { name: '돼지고기', amount: '100g' },
      { name: '두부', amount: '150g' },
      { name: '찌개 육수', amount: '400ml' },
    ],
    rawMaterials: ['배추김치', '돼지고기(국내산)', '대두', '멸치 육수'],
    allergens: ['대두', '돼지고기', '새우'],
    storage: '냉장 보관 0~10℃',
    safety: [
      { kind: 'fire', text: '찌개가 넘치지 않게 끓기 시작하면 중간 불로 줄여요.' },
      { kind: 'hot', text: '뚜껑을 열 때 뜨거운 김이 나와요. 얼굴을 가까이 대지 마세요.' },
    ],
    steps: [
      {
        title: '김치와 고기를 볶아요',
        description: '냄비에 김치와 돼지고기를 넣고 중간 불에서 고기 색이 변할 때까지 볶아요.',
        ingredients: ['볶음 김치 200g', '돼지고기 100g'],
        timerSeconds: 240,
      },
      {
        title: '육수를 붓고 끓여요',
        description: '찌개 육수를 붓고 뚜껑을 덮어 끓여요.',
        ingredients: ['찌개 육수 400ml'],
        timerSeconds: 480,
      },
      {
        title: '두부를 넣으면 완성',
        description: '두부를 숟가락으로 떠서 넣고 3분 더 끓여요.',
        ingredients: ['두부 150g'],
        timerSeconds: 180,
      },
    ],
  },
  {
    id: 'mushroom-risotto',
    name: '버섯 크림 리조또',
    brand: '이지키친',
    badge: '신상',
    price: 6500,
    rating: 4.4,
    reviewCount: 287,
    cookMinutes: 15,
    difficulty: '보통',
    servings: 1,
    tool: '프라이팬 1개',
    categories: ['western'],
    emoji: '🍄',
    description: '부드러운 크림소스에 버섯을 듬뿍 넣은 1인분 리조또예요.',
    components: [
      { name: '즉석밥', amount: '210g' },
      { name: '크림 소스', amount: '150g' },
      { name: '모둠 버섯', amount: '60g' },
    ],
    // 원재료, 알레르기 정보가 아직 없는 상품 예시예요. 화면에 '미등록'으로 보여요. (US-03)
    storage: '냉장 보관 0~10℃',
    safety: [{ kind: 'fire', text: '크림 소스는 눌어붙기 쉬워요. 약한 불에서 계속 저어 주세요.' }],
    steps: [
      {
        title: '버섯을 볶아요',
        description: '팬에 버섯을 넣고 중간 불에서 숨이 죽을 때까지 볶아요.',
        ingredients: ['모둠 버섯 60g'],
        timerSeconds: 120,
      },
      {
        title: '밥과 소스를 넣어요',
        description: '즉석밥과 크림 소스를 넣고 약한 불에서 저어 가며 끓여요.',
        ingredients: ['즉석밥 210g', '크림 소스 150g'],
        timerSeconds: 300,
      },
      {
        title: '농도를 맞추면 완성',
        description: '소스가 걸쭉해지면 불을 끄고 그릇에 담아요.',
        ingredients: [],
      },
    ],
  },
]

export function findProduct(id: string | undefined): Product | undefined {
  return products.find((p) => p.id === id)
}

export function discountRate(p: Product): number | null {
  if (!p.originalPrice || p.originalPrice <= p.price) return null
  return Math.round((1 - p.price / p.originalPrice) * 100)
}

export const won = (n: number) => `${n.toLocaleString('ko-KR')}원`

export const DELIVERY_FEE = 3000
