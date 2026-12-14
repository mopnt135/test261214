import { lazy, Suspense, useEffect } from 'react'
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import { StoreProvider } from './store'
import { Toast } from './components/ui'
import Home from './pages/Home'
import Explore from './pages/Explore'
import ProductDetail from './pages/ProductDetail'
import Checkout from './pages/Checkout'
import OrderComplete from './pages/OrderComplete'
import CookingGuide from './pages/CookingGuide'
import CookingDone from './pages/CookingDone'
import AiSearch from './pages/AiSearch'
import Orders from './pages/Orders'
import My from './pages/My'
import NotFound from './pages/NotFound'
import PhoneDemo from './pages/PhoneDemo'

// 카메라·QR 라이브러리는 QR 화면을 열 때만 불러와요.
const QrScan = lazy(() => import('./pages/QrScan'))
const QrSamples = lazy(() => import('./pages/QrSamples'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

// HashRouter: 주소가 #/product/... 형태라 정적 호스팅 어디에 올려도 새로고침이 깨지지 않아요.
// 상품 QR은 #/product/{상품 id} 주소로 연결하면 돼요. (PRD C01, US-01)
export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <ScrollToTop />
        <Routes>
          {/* 휴대폰 바탕화면에서 앱을 실행해 보는 체험 화면. 앱 틀(.app) 밖에서 화면 전체를 써요. */}
          <Route path="/demo" element={<PhoneDemo />} />
          <Route path="/*" element={<AppShell />} />
        </Routes>
      </HashRouter>
    </StoreProvider>
  )
}

function AppShell() {
  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/my" element={<My />} />
        <Route path="/ai" element={<AiSearch />} />
        <Route path="/qr" element={<Suspense fallback={null}><QrScan /></Suspense>} />
        <Route path="/qr-samples" element={<Suspense fallback={null}><QrSamples /></Suspense>} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/checkout/:id" element={<Checkout />} />
        <Route path="/order-complete" element={<OrderComplete />} />
        <Route path="/cook/:id" element={<CookingGuide />} />
        <Route path="/cook/:id/done" element={<CookingDone />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Toast />
    </div>
  )
}
