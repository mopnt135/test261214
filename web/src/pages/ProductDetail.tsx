import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BookOpen, Check, ChevronRight, Clock, Heart, ShieldAlert, ShoppingCart, Star, Users, UtensilsCrossed } from 'lucide-react'
import { discountRate, findProduct, won, type Product } from '../data/products'
import { useStore } from '../store'
import { BackButton, CartButton, Dialog, SampleNotice, Thumb } from '../components/ui'
import NotFound from './NotFound'

type Tab = 'components' | 'detail' | 'review' | 'qna'

// 상품이 바뀌면 화면 상태(열린 대화상자, 단계 번호 등)를 처음부터 다시 시작해요.
export default function ProductDetailRoute() {
  const { id } = useParams()
  return <ProductDetail key={id} />
}

function ProductDetail() {
  const { id } = useParams()
  const product = findProduct(id)
  const navigate = useNavigate()
  const { likes, toggleLike, addToCart, showToast } = useStore()
  const [tab, setTab] = useState<Tab>('components')
  const [soldOutOpen, setSoldOutOpen] = useState(false)

  if (!product) return <NotFound />
  const rate = discountRate(product)
  const liked = likes.includes(product.id)
  const similar = product.categories[0]

  return (
    <div className="screen detail">
      <div className="hero">
        <Thumb product={product} size="lg" />
        <div className="top-controls">
          <BackButton className="round-btn" />
          <div className="right">
            <button
              type="button"
              className={`round-btn ${liked ? 'liked' : ''}`}
              aria-pressed={liked}
              aria-label={liked ? '찜 해제' : '찜하기'}
              onClick={() => toggleLike(product.id)}
            >
              <Heart size={20} fill={liked ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
            <CartButton className="round-btn" />
          </div>
        </div>
      </div>

      <main className="info-sheet">
        <p className="brand">{product.brand}</p>
        <h1 className="product-name">{product.name}</h1>
        <p className="rating">
          <Star size={16} fill="currentColor" aria-hidden="true" />
          <strong>{product.rating}</strong>
          <span>리뷰 {product.reviewCount.toLocaleString('ko-KR')}개</span>
        </p>

        <p className="price">
          {rate && <span className="discount">{rate}%</span>}
          <strong>{won(product.price)}</strong>
          {rate && <del>{won(product.originalPrice!)}</del>}
        </p>

        {/* US-01, US-02: 조리 시간, 난이도, 양, 도구 */}
        <ul className="cooking-info">
          <li>
            <Clock size={20} aria-hidden="true" />
            <strong>{product.cookMinutes}분</strong>
            <span>조리시간</span>
          </li>
          <li>
            <Star size={20} aria-hidden="true" />
            <strong>{product.difficulty}</strong>
            <span>난이도</span>
          </li>
          <li>
            <Users size={20} aria-hidden="true" />
            <strong>{product.servings}인분</strong>
            <span>양</span>
          </li>
          <li>
            <UtensilsCrossed size={20} aria-hidden="true" />
            <strong>{product.tool}</strong>
            <span>도구</span>
          </li>
        </ul>

        {product.beginnerNote && (
          <p className="beginner-note">
            <Check size={18} aria-hidden="true" />
            {product.beginnerNote}
          </p>
        )}

        <Link to={`/cook/${product.id}`} className="guide-preview">
          <BookOpen size={22} aria-hidden="true" />
          <span className="texts">
            <strong>조리 가이드 미리보기</strong>
            <span>사진과 타이머로 따라 하는 {product.steps.length}단계</span>
          </span>
          <ChevronRight size={20} aria-hidden="true" />
        </Link>

        {/* US-03: Figma에는 없지만 PRD 필수 항목이라 추가한 영역이에요. */}
        <AllergyCard product={product} onMore={() => setTab('detail')} />

        <div className="tabs" role="tablist">
          {(
            [
              ['components', '구성품'],
              ['detail', '상세설명'],
              ['review', `리뷰 ${shortCount(product.reviewCount)}`],
              ['qna', 'Q&A'],
            ] as [Tab, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              id={`tab-${key}`}
              aria-selected={tab === key}
              aria-controls="tab-panel"
              className={tab === key ? 'active' : ''}
              onClick={() => setTab(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="tab-panel" id="tab-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
          {tab === 'components' && (
            <ul className="components-list">
              {product.components.map((c) => (
                <li key={c.name}>
                  <span>{c.name}</span>
                  <span>{c.amount}</span>
                </li>
              ))}
            </ul>
          )}
          {tab === 'detail' && <DetailPanel product={product} />}
          {tab === 'review' && <p className="muted">리뷰 보기는 다음 버전에서 만들어요.</p>}
          {tab === 'qna' && <p className="muted">상품 문의는 다음 버전에서 만들어요.</p>}
        </div>
        <SampleNotice />
      </main>

      <div className="bottom-bar">
        <button
          type="button"
          className="btn btn-square"
          aria-label="장바구니에 담기"
          disabled={product.soldOut}
          onClick={() => {
            addToCart(product.id)
            showToast('장바구니에 담았어요')
          }}
        >
          <ShoppingCart size={22} aria-hidden="true" />
        </button>
        {product.soldOut ? (
          <button type="button" className="btn btn-primary btn-grow btn-soldout" onClick={() => setSoldOutOpen(true)}>
            품절 · 재입고 알림 받기
          </button>
        ) : (
          <button type="button" className="btn btn-primary btn-grow" onClick={() => navigate(`/checkout/${product.id}`)}>
            바로 구매하기 · {won(product.price)}
          </button>
        )}
      </div>

      {/* Figma 06 실패 · 품절 알림 */}
      {soldOutOpen && (
        <Dialog
          tone="warn"
          icon="!"
          title="앗, 방금 품절됐어요"
          actions={
            <>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setSoldOutOpen(false)
                  showToast('재입고 알림을 신청했어요 (샘플 기능)')
                }}
              >
                재입고 알림 받기
              </button>
              <button type="button" className="btn btn-outline" onClick={() => navigate(`/explore?chip=${similar}`)}>
                비슷한 밀키트 보기
              </button>
              <button type="button" className="btn btn-text" onClick={() => setSoldOutOpen(false)}>
                닫기
              </button>
            </>
          }
        >
          {product.name} 밀키트가 모두 팔렸어요.
          <br />
          재입고되면 가장 먼저 알려드릴게요.
        </Dialog>
      )}
    </div>
  )
}

function shortCount(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n)
}

const UNREGISTERED = '미등록 · 판매자 확인 중'

function AllergyCard({ product, onMore }: { product: Product; onMore: () => void }) {
  const has = product.allergens !== undefined
  return (
    <section className="allergy-card" aria-labelledby="allergy-title">
      <div className="allergy-head">
        <ShieldAlert size={20} aria-hidden="true" />
        <h2 id="allergy-title">알레르기 유발 성분</h2>
        <button type="button" className="link-btn" onClick={onMore}>
          원재료·보관 보기
        </button>
      </div>
      {has ? (
        product.allergens!.length > 0 ? (
          <ul className="allergen-chips">
            {product.allergens!.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        ) : (
          <p className="muted">등록된 알레르기 유발 성분이 없어요.</p>
        )
      ) : (
        <p className="unregistered">{UNREGISTERED}</p>
      )}
    </section>
  )
}

function DetailPanel({ product }: { product: Product }) {
  return (
    <div className="detail-panel">
      <p>{product.description}</p>
      <dl>
        <dt>원재료</dt>
        <dd className={product.rawMaterials ? '' : 'unregistered'}>{product.rawMaterials?.join(', ') ?? UNREGISTERED}</dd>
        <dt>알레르기 유발 성분</dt>
        <dd className={product.allergens ? '' : 'unregistered'}>
          {product.allergens ? product.allergens.join(', ') || '없음' : UNREGISTERED}
        </dd>
        <dt>보관 방법</dt>
        <dd className={product.storage ? '' : 'unregistered'}>{product.storage ?? UNREGISTERED}</dd>
      </dl>
    </div>
  )
}
