import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { DELIVERY_FEE, findProduct, won } from '../data/products'
import { useStore } from '../store'
import { BackButton, Dialog, Thumb } from '../components/ui'
import NotFound from './NotFound'

const methods = ['신용카드', '카카오페이', '네이버페이'] as const

/** 한국시간(KST) 기준 YYYYMMDD */
function kstDate(): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
  return parts.replaceAll('-', '')
}

// 주소의 상품 id가 바뀌면 결제 수단, 오류 창 같은 상태를 새로 시작해요.
export default function CheckoutRoute() {
  const { id } = useParams()
  return <Checkout key={id} />
}

function Checkout() {
  const { id } = useParams()
  const product = findProduct(id)
  const navigate = useNavigate()
  const { setLastOrder } = useStore()
  const [method, setMethod] = useState<(typeof methods)[number]>('신용카드')
  const [simulateFail, setSimulateFail] = useState(false)
  const [paying, setPaying] = useState(false)
  const [errorOpen, setErrorOpen] = useState(false)

  if (!product || product.soldOut) return <NotFound />
  const total = product.price + DELIVERY_FEE

  const pay = () => {
    setPaying(true)
    // 실제 결제는 하지 않아요. 1초 기다린 뒤 결과만 흉내 내요.
    setTimeout(() => {
      setPaying(false)
      if (simulateFail) {
        setErrorOpen(true)
        return
      }
      const orderNo = `ET-${kstDate()}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`
      setLastOrder({ orderNo, productId: product.id, quantity: 1, total })
      navigate('/order-complete', { replace: true })
    }, 1000)
  }

  return (
    <div className="screen checkout plain">
      <header className="top-bar centered">
        <BackButton />
        <h1>주문 · 결제</h1>
        <span className="spacer" />
      </header>

      <main className="content">
        <section className="card">
          <h2>주문 상품</h2>
          <div className="order-product">
            <Thumb product={product} size="sm" />
            <div>
              <p className="name">{product.name} 밀키트</p>
              <p className="muted">{product.servings}인분 · 수량 1개</p>
              <p className="strong">{won(product.price)}</p>
            </div>
          </div>
        </section>

        <section className="card">
          <h2>배송지</h2>
          <p className="strong">받는 분 · 집 (샘플)</p>
          <p className="muted">서울시 강남구 테헤란로 123, 101호</p>
          <span className="arrive-chip">내일 오전 7시 전 도착 예정</span>
        </section>

        <section className="card">
          <h2 id="method-title">결제 수단</h2>
          <div className="methods" role="radiogroup" aria-labelledby="method-title">
            {methods.map((m) => (
              <button key={m} type="button" role="radio" aria-checked={method === m} className={`method ${method === m ? 'active' : ''}`} onClick={() => setMethod(m)}>
                {m}
              </button>
            ))}
          </div>
        </section>

        <section className="card">
          <h2>결제 금액</h2>
          <dl className="amounts">
            <dt>상품 금액</dt>
            <dd>{won(product.price)}</dd>
            <dt>배송비</dt>
            <dd>{won(DELIVERY_FEE)}</dd>
            <dt className="total">총 결제 금액</dt>
            <dd className="total">{won(total)}</dd>
          </dl>
        </section>

        <div className="demo-box">
          <p>실제 결제는 일어나지 않는 시연 화면이에요.</p>
          <label>
            <input type="checkbox" checked={simulateFail} onChange={(e) => setSimulateFail(e.target.checked)} />
            결제 오류 상황 시연하기
          </label>
        </div>
      </main>

      <div className="bottom-bar">
        <button type="button" className="btn btn-primary btn-grow" disabled={paying} onClick={pay}>
          {paying ? '결제하는 중…' : `${won(total)} 결제하기`}
        </button>
      </div>

      {/* Figma 07 실패 · 결제 오류 */}
      {errorOpen && (
        <Dialog
          tone="error"
          icon="×"
          title="결제 중 오류가 발생했어요"
          actions={
            <>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setErrorOpen(false)
                  pay()
                }}
              >
                다시 시도
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setErrorOpen(false)}>
                닫기
              </button>
            </>
          }
        >
          {product.name} {won(total)} 결제가 안 됐어요.
          <br />
          결제 금액은 빠져나가지 않았어요.
          <br />
          인터넷 연결을 확인한 뒤 다시 시도해 주세요.
        </Dialog>
      )}
    </div>
  )
}
