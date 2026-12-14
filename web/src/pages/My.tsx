import { Link } from 'react-router-dom'
import { ChevronRight, Heart, ScanLine, Bot, Smartphone } from 'lucide-react'
import { isDemoFrame } from '../install'
import { products } from '../data/products'
import { useStore } from '../store'
import { ProductCard, SampleNotice, TabBar } from '../components/ui'
import InstallCard from '../components/InstallCard'

// Figma 탭바의 '마이'. 로그인 없이 쓰는 서비스라(정책 P-01) 이 브라우저 기록만 보여줘요.
export default function My() {
  const { likes, cookedCount } = useStore()
  const liked = products.filter((p) => likes.includes(p.id))
  const level = 1 + Math.floor(cookedCount / 2)

  return (
    <div className="screen with-tabbar">
      <header className="top-bar">
        <h1>마이</h1>
      </header>
      <main className="content">
        <ul className="stats my-stats">
          <li>
            <strong>{cookedCount}번</strong>
            <span>요리 완료</span>
          </li>
          <li>
            <strong>{likes.length}개</strong>
            <span>찜한 밀키트</span>
          </li>
          <li>
            <strong>Lv.{level}</strong>
            <span>요리 레벨</span>
          </li>
        </ul>

        <InstallCard />

        <div className="quick-actions my-links">
          <Link to="/qr" className="quick">
            <span className="quick-icon">
              <ScanLine size={22} aria-hidden="true" />
            </span>
            <span className="texts">
              <strong>QR 찍고 바로 보기</strong>
            </span>
            <ChevronRight size={18} aria-hidden="true" />
          </Link>
          <Link to="/ai" className="quick">
            <span className="quick-icon">
              <Bot size={22} aria-hidden="true" />
            </span>
            <span className="texts">
              <strong>AI에게 물어보기</strong>
            </span>
            <ChevronRight size={18} aria-hidden="true" />
          </Link>
          {!isDemoFrame && (
            <Link to="/demo" className="quick">
              <span className="quick-icon">
                <Smartphone size={22} aria-hidden="true" />
              </span>
              <span className="texts">
                <strong>휴대폰 화면으로 체험하기</strong>
                <span>바탕화면에서 앱을 실행하는 모습 보기</span>
              </span>
              <ChevronRight size={18} aria-hidden="true" />
            </Link>
          )}
        </div>

        <section aria-labelledby="like-title">
          <div className="section-title">
            <h2 id="like-title">
              <Heart size={18} aria-hidden="true" /> 찜한 밀키트
            </h2>
          </div>
          {liked.length > 0 ? (
            <div className="grid">
              {liked.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <p className="muted">하트를 누르면 여기에 모아 둘게요.</p>
          )}
        </section>
        <p className="muted center-text">기록은 이 브라우저에만 저장돼요. 로그인은 필요 없어요.</p>
        <SampleNotice />
      </main>
      <TabBar />
    </div>
  )
}
