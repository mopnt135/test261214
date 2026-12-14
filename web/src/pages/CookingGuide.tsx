import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Flame, Lightbulb, Microwave, Pause, Play, RotateCcw, ShieldAlert, Thermometer, X, Slice } from 'lucide-react'
import { findProduct, type SafetyKind } from '../data/products'
import { useStore } from '../store'
import { Thumb } from '../components/ui'
import NotFound from './NotFound'

const safetyIcon: Record<SafetyKind, typeof Flame> = {
  fire: Flame,
  knife: Slice,
  microwave: Microwave,
  hot: Thermometer,
}

function mmss(sec: number) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

// 상품이 바뀌면 화면 상태(열린 대화상자, 단계 번호 등)를 처음부터 다시 시작해요.
export default function CookingGuideRoute() {
  const { id } = useParams()
  return <CookingGuide key={id} />
}

function CookingGuide() {
  const { id } = useParams()
  const product = findProduct(id)
  const navigate = useNavigate()
  const { cooking, setCooking, finishCooking, showToast } = useStore()

  // 같은 요리를 하던 중이면 그 단계부터 이어서 해요.
  const resume = cooking && cooking.productId === id ? cooking : null
  const [step, setStep] = useState(resume ? resume.step : 0)
  const [startedAt] = useState(() => (resume ? resume.startedAt : Date.now()))

  useEffect(() => {
    if (product) setCooking({ productId: product.id, step, startedAt })
    // setCooking은 저장할 때마다 새로 만들어져서 의존성에 넣으면 무한 반복돼요. 상품과 단계가 바뀔 때만 저장해요.
  }, [product?.id, step]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!product) return <NotFound />
  const total = product.steps.length
  const current = product.steps[Math.min(step, total - 1)]
  const isLast = step >= total - 1

  const finish = () => {
    const minutes = Math.max(1, Math.round((Date.now() - startedAt) / 60000))
    finishCooking()
    navigate(`/cook/${product.id}/done`, { replace: true, state: { minutes } })
  }

  return (
    <div className="screen cooking">
      <header className="top-bar centered">
        <button type="button" className="icon-btn" aria-label="조리 가이드 닫기" onClick={() => navigate(`/product/${product.id}`)}>
          <X size={24} aria-hidden="true" />
        </button>
        <h1>{product.name}</h1>
        <span className="step-count" aria-label={`전체 ${total}단계 중 ${step + 1}단계`}>
          {step + 1} / {total}
        </span>
      </header>

      <div className="segments" aria-hidden="true">
        {product.steps.map((_, i) => (
          <span key={i} className={i <= step ? 'on' : ''} />
        ))}
      </div>

      <main className="content" key={step}>
        <div className="step-image">
          <Thumb product={product} size="lg" />
          <span className="step-chip">STEP {step + 1}</span>
        </div>

        <h2 className="step-title">{current.title}</h2>
        <p className="step-desc">{current.description}</p>

        {current.ingredients.length > 0 && (
          <ul className="step-ingredients" aria-label="이 단계 재료">
            {current.ingredients.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        )}

        {current.timerSeconds && <StepTimer seconds={current.timerSeconds} onDone={() => showToast('타이머가 끝났어요')} />}

        {current.tip && (
          <p className="tip">
            <Lightbulb size={20} aria-hidden="true" />
            <span>
              <strong>초보 팁</strong>
              {current.tip}
            </span>
          </p>
        )}

        {/* US-05: 조리 안전 안내. Figma에는 없지만 PRD 필수 항목이라 추가했어요. */}
        <section className="safety" aria-labelledby="safety-title">
          <h3 id="safety-title">
            <ShieldAlert size={18} aria-hidden="true" /> 안전 안내
          </h3>
          {product.safety.length === 0 && <p className="unregistered">정보 확인 필요</p>}
          <ul>
            {product.safety.map((s) => {
              const Icon = safetyIcon[s.kind]
              return (
                <li key={s.text}>
                  <Icon size={18} aria-hidden="true" />
                  <span>{s.text}</span>
                </li>
              )
            })}
          </ul>
        </section>
      </main>

      <div className="bottom-bar">
        <button type="button" className="btn btn-outline btn-prev" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
          이전
        </button>
        <button type="button" className="btn btn-primary btn-grow" onClick={() => (isLast ? finish() : setStep((s) => s + 1))}>
          {isLast ? '조리 완료' : '다음 단계'}
        </button>
      </div>
    </div>
  )
}

/** US-06: 시작, 일시정지, 초기화 */
function StepTimer({ seconds, onDone }: { seconds: number; onDone: () => void }) {
  const [left, setLeft] = useState(seconds)
  const [running, setRunning] = useState(false)
  const doneRef = useRef(onDone)
  useEffect(() => {
    doneRef.current = onDone
  }, [onDone])

  useEffect(() => {
    if (!running) return
    const t = setInterval(() => {
      setLeft((l) => {
        if (l <= 1) {
          setRunning(false)
          navigator.vibrate?.([200, 100, 200])
          doneRef.current()
          return 0
        }
        return l - 1
      })
    }, 1000)
    return () => clearInterval(t)
  }, [running])

  return (
    <div className={`timer ${left === 0 ? 'finished' : ''}`}>
      <div>
        <p className="label">타이머</p>
        <p className="time" role="timer" aria-live="off">
          {mmss(left)}
        </p>
      </div>
      <div className="timer-actions">
        <button type="button" className="timer-reset" aria-label="타이머 초기화" onClick={() => { setRunning(false); setLeft(seconds) }}>
          <RotateCcw size={20} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="timer-play"
          aria-label={running ? '타이머 일시정지' : '타이머 시작'}
          disabled={left === 0}
          onClick={() => setRunning((r) => !r)}
        >
          {running ? <Pause size={24} aria-hidden="true" /> : <Play size={24} aria-hidden="true" />}
        </button>
      </div>
    </div>
  )
}
