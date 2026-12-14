import { Link, Navigate } from 'react-router-dom'
import { Check } from 'lucide-react'
import { findProduct, won } from '../data/products'
import { useStore } from '../store'

export default function OrderComplete() {
  const { lastOrder } = useStore()
  const product = lastOrder ? findProduct(lastOrder.productId) : undefined
  if (!lastOrder || !product) return <Navigate to="/" replace />

  return (
    <div className="screen complete plain">
      <main className="content center">
        <div className="success-badge small" aria-hidden="true">
          <Check size={44} strokeWidth={3} />
        </div>
        <h1>주문이 완료됐어요</h1>
        <p className="muted">
          내일 오전 7시 전에 문 앞으로 배송돼요.
          <br />
          도착 전에 조리 가이드를 미리 볼 수 있어요.
        </p>

        <dl className="card amounts summary order-summary">
          <dt>주문 번호</dt>
          <dd>{lastOrder.orderNo}</dd>
          <dt>주문 상품</dt>
          <dd>
            {product.name} {lastOrder.quantity}개
          </dd>
          <dt>배송지</dt>
          <dd>서울시 강남구 테헤란로 123</dd>
          <dt>결제 금액</dt>
          <dd className="accent">{won(lastOrder.total)}</dd>
        </dl>
      </main>

      <div className="bottom-actions">
        <Link to={`/cook/${product.id}`} className="btn btn-primary">
          조리 가이드 미리보기
        </Link>
        <Link to="/" className="btn btn-outline-primary">
          홈으로 가기
        </Link>
      </div>
    </div>
  )
}
