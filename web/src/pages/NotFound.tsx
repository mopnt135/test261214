import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="screen">
      <main className="content center not-found">
        <h1>페이지를 찾을 수 없어요</h1>
        <p className="muted">QR 코드가 오래됐거나 주소가 잘못됐을 수 있어요.</p>
        <Link to="/explore" className="btn btn-primary">
          밀키트 둘러보기
        </Link>
      </main>
    </div>
  )
}
