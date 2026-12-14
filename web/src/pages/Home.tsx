import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, Bot, ChevronDown, ChevronRight, Clock, Flame, MapPin, ScanLine, Search, Star, User } from 'lucide-react'
import { findProduct, products } from '../data/products'
import { useStore } from '../store'
import { ProductCard, SampleNotice, TabBar, Thumb } from '../components/ui'

const banners = [
  { eyebrow: '첫 요리 도전 세트', title: '실패 없는 3단계\n밀키트 모음', pill: '최대 20% 할인', productId: 'tomato-spaghetti' },
  { eyebrow: '처음이라면', title: '칼질 없는\n초보 밀키트', pill: '재료 손질 완료', productId: 'bulgogi-rice-bowl' },
  { eyebrow: '주말 캠핑', title: '팬 하나로\n캠핑 요리', pill: '2인분 세트', productId: 'gambas' },
]

const categories = [
  { label: '15분 요리', chip: 'quick', icon: Clock },
  { label: '초보 추천', chip: 'beginner', icon: Star },
  { label: '1인분', chip: 'single', icon: User },
  { label: '캠핑 요리', chip: 'camping', icon: Flame },
]

export default function Home() {
  const navigate = useNavigate()
  const { cooking, showToast } = useStore()
  const [banner, setBanner] = useState(0)
  const cookingProduct = cooking ? findProduct(cooking.productId) : undefined
  const recommended = products.filter((p) => !p.soldOut).slice(0, 2)

  return (
    <div className="screen with-tabbar">
      <header className="app-header">
        <span className="logo">
          Easy <em>Table</em>
        </span>
        <div className="header-actions">
          <button type="button" className="location" onClick={() => showToast('배송지 변경은 다음 버전에서 만들어요')}>
            <MapPin size={16} aria-hidden="true" />
            서울시 강남구
            <ChevronDown size={16} aria-hidden="true" />
          </button>
          <button type="button" className="icon-btn" aria-label="알림" onClick={() => showToast('알림은 다음 버전에서 만들어요')}>
            <Bell size={22} aria-hidden="true" />
          </button>
        </div>
      </header>

      <main className="content">
        <h1 className="greeting">
          오늘 저녁은
          <br />
          <em>15</em>분이면 충분해요
        </h1>

        <button type="button" className="search-bar" onClick={() => navigate('/explore?focus=1')}>
          <Search size={20} aria-hidden="true" />
          <span>어떤 요리가 먹고 싶나요?</span>
        </button>

        <section className="banner-wrap" aria-label="기획전">
          <div
            className="banner-track"
            onScroll={(e) => {
              const el = e.currentTarget
              setBanner(Math.round(el.scrollLeft / el.clientWidth))
            }}
          >
            {banners.map((b) => {
              const p = findProduct(b.productId)!
              return (
                <Link key={b.title} to={`/product/${p.id}`} className="banner">
                  <div className="banner-text">
                    <p className="eyebrow">{b.eyebrow}</p>
                    <p className="banner-title">{b.title}</p>
                    <span className="pill">{b.pill}</span>
                  </div>
                  <Thumb product={p} size="md" className="banner-img" />
                </Link>
              )
            })}
          </div>
          <span className="page-indicator" aria-hidden="true">
            {banner + 1} / {banners.length}
          </span>
        </section>

        <section className="categories" aria-label="카테고리">
          {categories.map(({ label, chip, icon: Icon }) => (
            <Link key={chip} to={`/explore?chip=${chip}`} className="category">
              <span className="circle">
                <Icon size={26} aria-hidden="true" />
              </span>
              <span>{label}</span>
            </Link>
          ))}
        </section>

        {cooking && cookingProduct && (
          <section className="continue-cooking" aria-label="이어서 조리하기">
            <Thumb product={cookingProduct} size="sm" />
            <div className="texts">
              <p className="small">조리 중인 요리가 있어요</p>
              <p className="name">
                <span className="ellipsis">{cookingProduct.name}</span>
                <span className="nowrap">
                  · {cooking.step + 1}/{cookingProduct.steps.length}단계
                </span>
              </p>
              <div className="progress-bar" aria-label={`${cookingProduct.steps.length}단계 중 ${cooking.step + 1}단계`}>
                <span style={{ width: `${((cooking.step + 1) / cookingProduct.steps.length) * 100}%` }} />
              </div>
            </div>
            <Link to={`/cook/${cookingProduct.id}`} className="resume-btn">
              이어하기
            </Link>
          </section>
        )}

        {/* UT 개선 01: QR 스캔을 홈 첫 화면에 배치. Figma에는 없는 영역이에요. */}
        <div className="quick-actions">
          <Link to="/qr" className="quick">
            <span className="quick-icon">
              <ScanLine size={22} aria-hidden="true" />
            </span>
            <span className="texts">
              <strong>QR 찍고 바로 보기</strong>
              <span>포장의 QR로 상품 확인</span>
            </span>
            <ChevronRight size={18} aria-hidden="true" />
          </Link>
          <Link to="/ai" className="quick">
            <span className="quick-icon">
              <Bot size={22} aria-hidden="true" />
            </span>
            <span className="texts">
              <strong>AI에게 물어보기</strong>
              <span>말로 조건을 적어 찾기</span>
            </span>
            <ChevronRight size={18} aria-hidden="true" />
          </Link>
        </div>

        <section aria-labelledby="rec-title">
          <div className="section-title">
            <h2 id="rec-title">오늘의 추천 밀키트</h2>
            <Link to="/explore">전체보기</Link>
          </div>
          <div className="grid">
            {recommended.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
        <SampleNotice />
      </main>
      <TabBar />
    </div>
  )
}
