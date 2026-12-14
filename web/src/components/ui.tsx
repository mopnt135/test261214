import type { ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ChevronLeft, Clock, ClipboardList, Heart, Home, Search, ShoppingCart, Star, User } from 'lucide-react'
import { discountRate, won, type Product } from '../data/products'
import { useStore } from '../store'

/** 상품 사진 대신 쓰는 자리. Figma의 'Image Placeholder'에 해당해요. */
export function Thumb({ product, size = 'md', className = '' }: { product: Product; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  return (
    <div className={`thumb thumb-${size} ${className}`} aria-hidden="true">
      <span>{product.emoji}</span>
    </div>
  )
}

const badgeClass: Record<string, string> = { '초보 OK': '', 인기: 'badge-hot', 신상: 'badge-new' }

export function ProductCard({ product }: { product: Product }) {
  const rate = discountRate(product)
  const { likes, toggleLike } = useStore()
  const liked = likes.includes(product.id)
  return (
    <article className="product-card">
      <Link to={`/product/${product.id}`} className="product-card-link" aria-label={`${product.name} 상세 보기`}>
        <div className="product-card-img">
          <Thumb product={product} />
          {product.soldOut && <span className="badge badge-sold">품절</span>}
          {!product.soldOut && product.badge && <span className={`badge ${badgeClass[product.badge]}`}>{product.badge}</span>}
        </div>
        <p className="product-card-brand">{product.brand}</p>
        <p className="product-card-name">{product.name}</p>
        {/* US-02: 가격, 인분, 조리 시간, 난이도를 한눈에 */}
        <p className="product-card-meta">
          <Clock size={14} aria-hidden="true" /> {product.cookMinutes}분 · {product.servings}인분 · {product.difficulty}
        </p>
        <p className="product-card-price">
          {rate && <span className="discount">{rate}%</span>}
          <strong>{won(product.price)}</strong>
        </p>
        <p className="product-card-rating">
          <Star size={14} fill="currentColor" aria-hidden="true" /> {product.rating} ({product.reviewCount.toLocaleString('ko-KR')})
        </p>
      </Link>
      <button
        type="button"
        className={`card-like ${liked ? 'liked' : ''}`}
        aria-label={`${product.name} 찜하기`}
        aria-pressed={liked}
        onClick={() => toggleLike(product.id)}
      >
        <span>
          <Heart size={18} fill={liked ? 'currentColor' : 'none'} aria-hidden="true" />
        </span>
      </button>
    </article>
  )
}

export function TabBar() {
  const { pathname } = useLocation()
  const tabs = [
    { to: '/', label: '홈', icon: Home },
    { to: '/explore', label: '탐색', icon: Search },
    { to: '/orders', label: '주문내역', icon: ClipboardList },
    { to: '/my', label: '마이', icon: User },
  ]
  return (
    <nav className="tabbar" aria-label="주요 메뉴">
      {tabs.map(({ to, label, icon: Icon }) => {
        const active = to === '/' ? pathname === '/' : pathname.startsWith(to)
        return (
          <Link key={to} to={to} className={`tab ${active ? 'active' : ''}`} aria-current={active ? 'page' : undefined}>
            <Icon size={24} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}

export function CartButton({ className = 'icon-btn' }: { className?: string }) {
  const { cart, showToast } = useStore()
  return (
    <button
      type="button"
      className={className}
      aria-label={`장바구니 ${cart.length}개`}
      onClick={() => showToast('장바구니 화면은 다음 버전에서 만들어요')}
    >
      <ShoppingCart size={22} aria-hidden="true" />
      {cart.length > 0 && <span className="count">{cart.length}</span>}
    </button>
  )
}

export function BackButton({ className = 'icon-btn' }: { className?: string }) {
  const navigate = useNavigate()
  return (
    <button type="button" className={className} aria-label="뒤로 가기" onClick={() => (history.length > 1 ? navigate(-1) : navigate('/'))}>
      <ChevronLeft size={24} aria-hidden="true" />
    </button>
  )
}

export function Dialog({
  icon,
  tone,
  title,
  children,
  actions,
}: {
  icon: ReactNode
  tone: 'warn' | 'error'
  title: string
  children: ReactNode
  actions: ReactNode
}) {
  return (
    <div className="dim" role="presentation">
      <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dialog-title">
        <div className={`dialog-icon ${tone}`} aria-hidden="true">
          {icon}
        </div>
        <h2 id="dialog-title">{title}</h2>
        <div className="dialog-body">{children}</div>
        <div className="dialog-actions">{actions}</div>
      </div>
    </div>
  )
}

export function Toast() {
  const { toast } = useStore()
  if (!toast) return null
  return (
    <div className="toast" role="status">
      {toast.msg}
    </div>
  )
}

export function SampleNotice() {
  return <p className="sample-notice">샘플 데이터예요. 실제 상품 정보가 아니에요.</p>
}
