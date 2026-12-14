import { Link } from 'react-router-dom'
import { findProduct, won } from '../data/products'
import { useStore } from '../store'
import { SampleNotice, TabBar, Thumb } from '../components/ui'

// Figma 탭바의 '주문내역'. Figma에 화면 설계가 없어서 마지막 주문 1건만 보여줘요.
export default function Orders() {
  const { lastOrder } = useStore()
  const product = lastOrder ? findProduct(lastOrder.productId) : undefined

  return (
    <div className="screen with-tabbar">
      <header className="top-bar">
        <h1>주문내역</h1>
      </header>
      <main className="content">
        {lastOrder && product ? (
          <section className="card order-row" aria-label="최근 주문">
            <p className="muted small-text">주문 번호 {lastOrder.orderNo}</p>
            <div className="order-product">
              <Thumb product={product} size="sm" />
              <div>
                <p className="name">{product.name} 밀키트</p>
                <p className="muted">
                  수량 {lastOrder.quantity}개 · {won(lastOrder.total)}
                </p>
              </div>
            </div>
            <Link to={`/cook/${product.id}`} className="btn btn-outline-primary">
              조리 가이드 보기
            </Link>
          </section>
        ) : (
          <div className="empty">
            <p>아직 주문한 밀키트가 없어요.</p>
            <Link to="/explore" className="btn btn-outline-primary">
              밀키트 둘러보기
            </Link>
          </div>
        )}
        <p className="muted center-text">주문 기록은 이 브라우저에만 저장돼요.</p>
        <SampleNotice />
      </main>
      <TabBar />
    </div>
  )
}
