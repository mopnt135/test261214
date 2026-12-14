import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import jsQR from 'jsqr'
import { CameraOff, CircleCheck, ImageUp, QrCode, ScanLine, Search } from 'lucide-react'
import { products, type Product } from '../data/products'
import { parseQr, type QrResult } from '../qr'
import { BackButton, Dialog } from '../components/ui'

type CamState = 'starting' | 'scanning' | 'denied' | 'unsupported'

/** '찍은 걸로 하고 넘어가기' 진행 단계: 인식 중 → 인식 완료 → 상품 상세로 이동 */
type Simulate = { stage: 'reading' | 'found'; product: Product } | null

const READ_MS = 700
const FOUND_MS = 800

export default function QrScan() {
  const navigate = useNavigate()
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const pausedRef = useRef(false)
  const [cam, setCam] = useState<CamState>('starting')
  const [invalid, setInvalid] = useState<QrResult | null>(null)
  const [sim, setSim] = useState<Simulate>(null)
  const simTimers = useRef<number[]>([])

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }

  // QR 내용을 받아 상품 상세로 보내거나, 잘못된 QR이면 안내해요. (P-02)
  const handle = useCallback(
    (text: string) => {
      const result = parseQr(text)
      if (result.ok) {
        stopCamera()
        navigator.vibrate?.(80)
        navigate(`/product/${result.product.id}`, { replace: true })
      } else {
        pausedRef.current = true
        setInvalid(result)
      }
    },
    [navigate],
  )

  useEffect(() => {
    let raf = 0
    let cancelled = false

    const tick = () => {
      const video = videoRef.current
      const canvas = canvasRef.current
      if (!cancelled && video && canvas && !pausedRef.current && video.readyState === video.HAVE_ENOUGH_DATA) {
        const w = video.videoWidth
        const h = video.videoHeight
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        if (ctx) {
          ctx.drawImage(video, 0, 0, w, h)
          const code = jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'dontInvert' })
          if (code?.data) handle(code.data)
        }
      }
      if (!cancelled) raf = requestAnimationFrame(tick)
    }

    const start = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCam('unsupported')
        return
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        streamRef.current = stream
        const video = videoRef.current!
        video.srcObject = stream
        await video.play()
        setCam('scanning')
        raf = requestAnimationFrame(tick)
      } catch (e) {
        if (cancelled) return
        const name = (e as DOMException).name
        setCam(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'unsupported')
      }
    }
    start()

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      stopCamera()
    }
  }, [handle])

  useEffect(() => {
    const list = simTimers.current
    return () => list.forEach(clearTimeout)
  }, [])

  // 시연용: 판매 중인 상품 하나를 무작위로 골라, 그 상품 QR을 찍은 것처럼 넘어가요.
  const simulateScan = () => {
    if (sim) return
    const onSale = products.filter((p) => !p.soldOut)
    const product = onSale[Math.floor(Math.random() * onSale.length)]
    pausedRef.current = true
    setSim({ stage: 'reading', product })
    simTimers.current.push(
      window.setTimeout(() => setSim({ stage: 'found', product }), READ_MS),
      window.setTimeout(() => handle(`easytable:product:${product.id}`), READ_MS + FOUND_MS),
    )
  }

  // 사진첩의 QR 이미지로도 열 수 있어요. (카메라를 못 쓰는 경우 대체 수단)
  const readImage = (file: File) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0)
      const code = jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      if (code?.data) handle(code.data)
      else {
        pausedRef.current = true
        setInvalid({ ok: false, reason: 'not-ours' })
      }
    }
    img.src = url
  }

  return (
    <div className="screen qr-scan">
      <header className="top-bar centered">
        <BackButton />
        <h1>QR 찍고 바로 보기</h1>
        <span className="spacer" />
      </header>

      <main className="content">
        <div className="viewfinder">
          <video ref={videoRef} playsInline muted aria-label="카메라 화면" className={cam === 'scanning' ? '' : 'hidden'} />
          <canvas ref={canvasRef} hidden />
          {cam === 'scanning' && <span className="frame" aria-hidden="true" />}
          {cam === 'starting' && <p className="cam-msg">카메라를 켜는 중이에요…</p>}
          {sim && (
            <div className={`sim-overlay ${sim.stage}`} role="status" aria-live="polite">
              {sim.stage === 'reading' ? (
                <>
                  <span className="sim-line" aria-hidden="true" />
                  <QrCode size={64} aria-hidden="true" />
                  <strong>QR 코드를 읽는 중이에요…</strong>
                </>
              ) : (
                <>
                  <CircleCheck size={56} aria-hidden="true" />
                  <strong>QR을 인식했어요</strong>
                  <span>
                    {sim.product.emoji} {sim.product.name}
                  </span>
                </>
              )}
            </div>
          )}
          {(cam === 'denied' || cam === 'unsupported') && !sim && (
            <div className="cam-msg" role="alert">
              <CameraOff size={32} aria-hidden="true" />
              <strong>{cam === 'denied' ? '카메라 사용이 허용되지 않았어요' : '이 기기에서는 카메라를 쓸 수 없어요'}</strong>
              <span>
                {cam === 'denied'
                  ? '브라우저 주소창의 설정에서 카메라를 허용하면 다시 찍을 수 있어요.'
                  : '아래 방법으로 상품을 열 수 있어요.'}
              </span>
            </div>
          )}
        </div>
        <p className="qr-guide">밀키트 포장의 QR 코드를 네모 칸 안에 맞춰 주세요.</p>

        <button type="button" className="btn btn-primary sim-btn" onClick={simulateScan} disabled={!!sim}>
          <ScanLine size={20} aria-hidden="true" />
          {sim ? '상품 화면으로 넘어가는 중…' : 'QR 찍은 걸로 하고 넘어가기'}
        </button>
        <p className="sim-help">시연용이에요. 판매 중인 밀키트 하나를 무작위로 찍은 것처럼 상품 화면이 열려요.</p>

        <div className="qr-alt">
          <label className="btn btn-outline">
            <ImageUp size={18} aria-hidden="true" /> QR 사진으로 열기
            <input type="file" accept="image/*" className="visually-hidden" onChange={(e) => e.target.files?.[0] && readImage(e.target.files[0])} />
          </label>
          <Link to="/explore?focus=1" className="btn btn-outline">
            <Search size={18} aria-hidden="true" /> 직접 검색하기
          </Link>
        </div>

        <section className="qr-demo" aria-labelledby="qr-demo-title">
          <h2 id="qr-demo-title">
            <QrCode size={18} aria-hidden="true" /> 카메라 없이 체험하기
          </h2>
          <p className="muted">발표용이에요. 버튼을 누르면 해당 상품 QR을 찍은 것처럼 동작해요.</p>
          <div className="qr-demo-list">
            {products.slice(0, 3).map((p) => (
              <button key={p.id} type="button" className="chip" onClick={() => handle(`easytable:product:${p.id}`)}>
                {p.emoji} {p.name}
              </button>
            ))}
            <button type="button" className="chip chip-danger" onClick={() => handle('https://example.com/not-easytable')}>
              잘못된 QR 체험
            </button>
          </div>
          <Link to="/qr-samples" className="link-btn">
            시연용 QR 코드 모음 보기
          </Link>
        </section>
      </main>

      {invalid && !invalid.ok && (
        <Dialog
          tone="warn"
          icon="!"
          title={invalid.reason === 'unknown' ? '판매가 끝난 상품이에요' : 'EASY TABLE QR이 아니에요'}
          actions={
            <>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setInvalid(null)
                  pausedRef.current = false
                }}
              >
                다시 찍기
              </button>
              <button type="button" className="btn btn-outline" onClick={() => navigate('/explore?focus=1')}>
                직접 검색하기
              </button>
            </>
          }
        >
          {invalid.reason === 'unknown' ? (
            <>
              이 QR의 상품은 지금 찾을 수 없어요.
              <br />
              삭제되었거나 판매가 중지됐을 수 있어요.
            </>
          ) : (
            <>
              밀키트 포장에 있는 QR인지 확인해 주세요.
              <br />
              QR이 안 읽히면 상품 이름으로 검색할 수 있어요.
            </>
          )}
        </Dialog>
      )}
    </div>
  )
}
