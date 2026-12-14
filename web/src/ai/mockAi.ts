// 시연용 모의 AI예요. 실제 AI 모델을 부르지 않고, 정해 둔 규칙으로 문장에서 조건을 뽑아 상품을 골라요.
// 입력과 출력 형태는 노션 'AI 기능 상세 명세서'를 따라요.
// 정책 P-09: 등록된 상품 데이터 안에서만 답하고, 알레르기와 안전 정보는 지어내거나 단정하지 않아요.

import { products, won, type Category, type Product } from '../data/products'

export const MAX_QUERY_LENGTH = 300

export type Confidence = '높음' | '보통' | '낮음'

export interface Conditions {
  portion?: number
  maxMinutes?: number
  maxPrice?: number
  category?: Category
  beginner?: boolean
  excludeAllergens: string[]
}

export interface AiMatch {
  product: Product
  reasons: string[]
}

export interface AiResult {
  status: 'success' | 'no_result'
  conditions: Conditions
  conditionLabels: string[]
  matches: AiMatch[]
  confidence: Confidence
  /** 핵심 3줄 요약 */
  summary: [string, string, string]
  message: string
}

export class AiError extends Error {}

export const EXAMPLE_QUERIES = [
  '혼자 먹을 거고 15분 안에 끝나는 1만원 이하 한식 추천해 줘',
  '요리 처음인데 칼질 없이 쉬운 양식 알려 줘',
  '새우 알레르기가 있어요. 1인분 저녁 메뉴 찾아 줘',
  '캠핑 가서 팬 하나로 만들 요리 있어?',
]

const CATEGORY_WORDS: [Category, RegExp, string][] = [
  ['korean', /한식|한국|찌개|덮밥|불고기|떡볶이/, '한식'],
  ['western', /양식|파스타|스파게티|리조또|서양/, '양식'],
  ['camping', /캠핑|야외|글램핑/, '캠핑'],
]

const ALLERGENS = ['밀', '우유', '대두', '새우', '쇠고기', '돼지고기', '토마토', '고등어', '땅콩', '계란', '달걀']

/** 문장에서 조건을 뽑아요. */
export function parseQuery(raw: string): Conditions {
  const q = raw.replace(/\s+/g, ' ')
  const c: Conditions = { excludeAllergens: [] }

  const portion = q.match(/([1-6])\s*인(?:분)?/)
  if (portion) c.portion = Number(portion[1])
  else if (/혼자|혼밥|자취|1인 가구|나 혼자/.test(q)) c.portion = 1
  else if (/둘이|두 명|2명|커플|부부/.test(q)) c.portion = 2

  const minutes = q.match(/(\d{1,3})\s*분/)
  if (minutes) c.maxMinutes = Math.min(120, Number(minutes[1]))
  else if (/빨리|빠르게|빠른|금방|간단/.test(q)) c.maxMinutes = 15

  const man = q.match(/(\d+(?:\.\d+)?)\s*만\s*원/)
  const cheon = q.match(/(\d+)\s*천\s*원/)
  const plain = q.match(/(\d{4,6})\s*원/)
  if (man) c.maxPrice = Math.round(Number(man[1]) * 10000)
  else if (/만\s*원/.test(q)) c.maxPrice = 10000
  else if (cheon) c.maxPrice = Number(cheon[1]) * 1000
  else if (plain) c.maxPrice = Number(plain[1])

  const cat = CATEGORY_WORDS.find(([, re]) => re.test(q))
  if (cat) c.category = cat[0]

  if (/초보|처음|쉬운|쉽게|칼질 없이|못해/.test(q)) c.beginner = true

  for (const a of ALLERGENS) {
    const re = new RegExp(`${a}\\s*(알레르기|알러지|빼고|없이|없는|못 먹)`)
    if (re.test(q)) c.excludeAllergens.push(a === '달걀' ? '계란' : a)
  }
  return c
}

function labels(c: Conditions): string[] {
  const out: string[] = []
  if (c.portion) out.push(`${c.portion}인분`)
  if (c.maxMinutes) out.push(`${c.maxMinutes}분 이내`)
  if (c.maxPrice) out.push(`${won(c.maxPrice)} 이하`)
  if (c.category) out.push(CATEGORY_WORDS.find(([k]) => k === c.category)![2])
  if (c.beginner) out.push('초보 추천')
  c.excludeAllergens.forEach((a) => out.push(`${a} 제외`))
  return out
}

/** 규칙으로 상품을 골라요. 모든 조건을 만족하는 상품만 결과에 넣어요. */
export function recommend(query: string): AiResult {
  const c = parseQuery(query)
  const conditionLabels = labels(c)
  let unregisteredExcluded = 0
  let soldOutExcluded = 0

  const matches: AiMatch[] = []
  for (const p of products) {
    const reasons: string[] = []
    if (c.portion) {
      if (p.servings !== c.portion) continue
      reasons.push(`${p.servings}인분`)
    }
    if (c.maxMinutes) {
      if (p.cookMinutes > c.maxMinutes) continue
      reasons.push(`${p.cookMinutes}분 조리`)
    }
    if (c.maxPrice) {
      if (p.price > c.maxPrice) continue
      reasons.push(won(p.price))
    }
    if (c.category) {
      if (!p.categories.includes(c.category)) continue
      reasons.push(conditionLabels.find((l) => ['한식', '양식', '캠핑'].includes(l))!)
    }
    if (c.beginner) {
      if (p.difficulty !== '쉬움') continue
      reasons.push('난이도 쉬움')
    }
    if (c.excludeAllergens.length > 0) {
      // 알레르기 정보가 없는 상품은 안전한지 알 수 없으니 결과에서 빼요. (P-08, P-09)
      if (p.allergens === undefined) {
        unregisteredExcluded++
        continue
      }
      if (p.allergens.some((a) => c.excludeAllergens.includes(a))) continue
      reasons.push(`등록 정보상 ${c.excludeAllergens.join('·')} 없음`)
    }
    if (p.soldOut) {
      soldOutExcluded++
      continue
    }
    matches.push({ product: p, reasons })
  }

  matches.sort((a, b) => b.product.rating - a.product.rating)
  const count = conditionLabels.length
  const confidence: Confidence = count >= 3 ? '높음' : count === 2 ? '보통' : '낮음'

  const line1 = count > 0 ? `알아들은 조건: ${conditionLabels.join(' · ')}` : '조건을 알아듣지 못했어요. 인원, 시간, 예산을 넣어 보세요.'
  const notes: string[] = []
  if (c.excludeAllergens.length > 0) notes.push('알레르기는 상품 상세에서 원재료까지 꼭 다시 확인해 주세요.')
  if (unregisteredExcluded > 0) notes.push(`알레르기 정보가 미등록인 상품 ${unregisteredExcluded}개는 뺐어요.`)
  if (soldOutExcluded > 0) notes.push(`품절 상품 ${soldOutExcluded}개는 뺐어요.`)
  const line3 = notes.length > 0 ? notes.slice(0, 2).join(' ') : '조리 시간은 상품에 적힌 시간이고, 재료를 꺼내는 시간은 빠져 있어요.'

  if (matches.length === 0) {
    return {
      status: 'no_result',
      conditions: c,
      conditionLabels,
      matches,
      confidence,
      summary: [line1, '조건을 모두 만족하는 밀키트가 없어요. 조건을 하나 빼거나 시간, 예산을 늘려 보세요.', notes.length > 0 ? notes.slice(0, 2).join(' ') : '품절이거나 정보가 부족한 상품은 결과에 넣지 않아요.'],
      message: '검색 결과 없음',
    }
  }

  const best = matches[0].product
  const line2 = `${matches.length}개를 찾았어요. 가장 잘 맞는 건 ${best.name}(${best.cookMinutes}분, ${won(best.price)})이에요.`
  return {
    status: 'success',
    conditions: c,
    conditionLabels,
    matches,
    confidence,
    summary: [line1, line2, line3],
    message: '추천 완료',
  }
}

export const AI_STEPS = ['입력 확인 중', 'AI 분석 중', '결과 정리 중'] as const
const STEP_MS = [600, 1000, 700]

/**
 * 진짜 AI처럼 몇 초 기다렸다가 결과를 돌려줘요.
 * onStep으로 지금 단계를 알려 주고, signal로 취소할 수 있어요.
 */
export function runMockAi(
  query: string,
  { signal, forceError, onStep }: { signal: AbortSignal; forceError: boolean; onStep: (i: number) => void },
): Promise<AiResult> {
  return new Promise((resolve, reject) => {
    const timers: ReturnType<typeof setTimeout>[] = []
    let elapsed = 0
    STEP_MS.forEach((ms, i) => {
      timers.push(setTimeout(() => onStep(i), elapsed))
      elapsed += ms
    })
    timers.push(
      setTimeout(() => {
        if (forceError) reject(new AiError('AI 서버 응답 없음 (시연용 오류)'))
        else resolve(recommend(query))
      }, elapsed),
    )
    signal.addEventListener('abort', () => {
      timers.forEach(clearTimeout)
      reject(new DOMException('취소됨', 'AbortError'))
    })
  })
}
