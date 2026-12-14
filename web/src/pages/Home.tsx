import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bot, ChevronRight, Clock, Search, Sparkles, Tent, User } from 'lucide-react'
import { findProduct, products } from '../data/products'
import { useStore } from '../store'
import { CartButton, ProductCard, SampleNotice, TabBar, Thumb } from '../components/ui'

const banners = [
  { eyebrow: '이번 주 특가', title: '15분 완성\n한 그릇 요리', pill: '최대 20% 할인', productId: 'tomato-spaghetti' },
  { eyebrow: '처음이라면', title: '칼질 없는\n초보 밀키트', pill: '재료 손질 완료', productId: 'bulgogi-rice-bowl' },
  { eyebrow: '주말 캠핑', title: '팬 하나로\n캠핑 요리', pill: '2인분 세트', productId: 'gambas' },
]

const categories = [
  { label: '15분 요리', chip: 'quick', icon: Clock },
  { label: '초보 추천', chip: 'beginner', icon: Sparkles },
  { label: '1인분', chip: 'single', icon: User },
  { label: '캠핑 요리', chip: 'camping', icon: Tent },
]

export default function Home() {
  const navigate = useNavigate()
  const { cooking } = useStore()
  const [banner, setBanner] = useState(0)
  const cookingProduct = cooking ? findProduct(cooking.productId) : undefined
  const recommended = products.filter((p) => !p.soldOut).slice(0, 2)

  return (
    <div className="screen with-tabbar">
      <header className="app-header">
        <span className="logo">EASY TABLE</span>
        <CartButton />
      </header>

      <main className="content">
        <h1 className="greeting">
          오늘은 뭘
          <br />
          만들어 볼까요?
        </h1>

        <button type="button" className="search-bar" onClick={() => navigate('/explore?focus=1')}>
          <Search size={20} aria-hidden="true" />
          <span>밀키트 이름이나 재료를 검색해요</span>
        </button>

        <Link to="/ai" className="ai-entry">
          <Bot size={26} aria-hidden="true" />
          <span className="texts">
            <strong>AI에게 말로 물어보기</strong>
            <span>"혼자 15분 안에 만드는 한식" 처럼 적어 보세요</span>
          </span>
          <ChevronRight size={20} aria-hidden="true" />
        </Link>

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
              <p className="name">{cookingProduct.name}</p>
              <div className="progress-bar" aria-label={`${cookingProduct.steps.length}단계 중 ${cooking.step + 1}단계`}>
                <span style={{ width: `${((cooking.step + 1) / cookingProduct.steps.length) * 100}%` }} />
              </div>
            </div>
            <Link to={`/cook/${cookingProduct.id}`} className="resume-btn">
              이어하기
            </Link>
          </section>
        )}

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
