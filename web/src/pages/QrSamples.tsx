import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { products } from '../data/products'
import { productQrUrl } from '../qr'
import { BackButton } from '../components/ui'

// 발표용 QR 코드 모음. 다른 휴대폰으로 찍으면 해당 상품 상세가 열려요.
// QR 안에는 지금 열려 있는 사이트 주소가 들어가요. 배포 주소에서 열면 배포 주소 QR이 만들어져요.
export default function QrSamples() {
  const [codes, setCodes] = useState<Record<string, string>>({})

  useEffect(() => {
    let alive = true
    Promise.all(products.map(async (p) => [p.id, await QRCode.toDataURL(productQrUrl(p.id), { width: 360, margin: 1 })] as const)).then(
      (entries) => alive && setCodes(Object.fromEntries(entries)),
    )
    return () => {
      alive = false
    }
  }, [])

  return (
    <div className="screen">
      <header className="top-bar centered">
        <BackButton />
        <h1>시연용 QR 코드</h1>
        <span className="spacer" />
      </header>
      <main className="content">
        <p className="muted">다른 휴대폰의 QR 찍기 화면으로 찍어 보세요. 샘플 상품이에요.</p>
        <ul className="qr-samples">
          {products.map((p) => (
            <li key={p.id}>
              {codes[p.id] ? <img src={codes[p.id]} alt={`${p.name} 상품 QR 코드`} /> : <span className="qr-placeholder" />}
              <span>
                {p.emoji} {p.name}
                {p.soldOut && ' (품절)'}
              </span>
            </li>
          ))}
        </ul>
      </main>
    </div>
  )
}
