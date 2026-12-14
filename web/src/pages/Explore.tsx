import { useEffect, useMemo, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Bot, Search, X } from 'lucide-react'
import { products, type Product } from '../data/products'
import { CartButton, ProductCard, SampleNotice, TabBar } from '../components/ui'

// PRD C03 상품 필터, C04 1인분 탐색
const chips: { key: string; label: string; test: (p: Product) => boolean }[] = [
  { key: 'all', label: '전체', test: () => true },
  { key: 'quick', label: '15분 이내', test: (p) => p.cookMinutes <= 15 },
  { key: 'beginner', label: '초보 추천', test: (p) => p.difficulty === '쉬움' },
  { key: 'single', label: '1인분', test: (p) => p.servings === 1 },
  { key: 'korean', label: '한식', test: (p) => p.categories.includes('korean') },
  { key: 'western', label: '양식', test: (p) => p.categories.includes('western') },
  { key: 'camping', label: '캠핑', test: (p) => p.categories.includes('camping') },
]

const sorts = {
  popular: { label: '인기순', fn: (a: Product, b: Product) => b.reviewCount - a.reviewCount },
  price: { label: '낮은 가격순', fn: (a: Product, b: Product) => a.price - b.price },
  time: { label: '빠른 조리순', fn: (a: Product, b: Product) => a.cookMinutes - b.cookMinutes },
} as const
type SortKey = keyof typeof sorts

export default function Explore() {
  const [params, setParams] = useSearchParams()
  const chip = params.get('chip') ?? 'all'
  const q = params.get('q') ?? ''
  const sort = (params.get('sort') as SortKey) in sorts ? (params.get('sort') as SortKey) : 'popular'
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (params.get('focus')) inputRef.current?.focus()
  }, [params])

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params)
    next.delete('focus')
    if (value === null || value === '') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const list = useMemo(() => {
    const test = chips.find((c) => c.key === chip)?.test ?? (() => true)
    const keyword = q.trim()
    return products
      .filter(test)
      .filter(
        (p) =>
          !keyword ||
          p.name.includes(keyword) ||
          p.components.some((c) => c.name.includes(keyword)) ||
          p.brand.includes(keyword),
      )
      .sort(sorts[sort].fn)
  }, [chip, q, sort])

  return (
    <div className="screen with-tabbar">
      <header className="top-bar">
        <h1>밀키트 탐색</h1>
        <CartButton />
      </header>

      <main className="content">
        <label className="search-bar">
          <Search size={20} aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={q}
            placeholder="밀키트, 재료, 요리 이름 검색"
            aria-label="밀키트 검색"
            onChange={(e) => update('q', e.target.value)}
          />
          {q && (
            <button type="button" className="clear-btn" aria-label="검색어 지우기" onClick={() => update('q', null)}>
              <X size={18} aria-hidden="true" />
            </button>
          )}
        </label>

        <Link to="/ai" className="ai-link">
          <Bot size={18} aria-hidden="true" /> 원하는 조건을 말로 적어 AI에게 찾게 하기
        </Link>

        <div className="chips" role="group" aria-label="조건으로 찾기">
          {chips.map((c) => (
            <button
              key={c.key}
              type="button"
              className={`chip ${chip === c.key ? 'active' : ''}`}
              aria-pressed={chip === c.key}
              onClick={() => update('chip', c.key === 'all' ? null : c.key)}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="result-row">
          <span>
            총 <strong>{list.length}</strong>개
          </span>
          <select value={sort} aria-label="정렬" onChange={(e) => update('sort', e.target.value === 'popular' ? null : e.target.value)}>
            {Object.entries(sorts).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        </div>

        {list.length > 0 ? (
          <div className="grid">
            {list.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <p>조건에 맞는 밀키트가 없어요.</p>
            <button type="button" className="btn btn-outline" onClick={() => setParams({}, { replace: true })}>
              조건 초기화
            </button>
          </div>
        )}
        <SampleNotice />
      </main>
      <TabBar />
    </div>
  )
}
