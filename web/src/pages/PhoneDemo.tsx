import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import {
  BatteryFull,
  Calendar,
  Camera,
  Clock,
  Globe,
  Image,
  Map,
  MessageCircle,
  Music,
  Phone,
  RotateCcw,
  Settings,
  Signal,
  StickyNote,
  Wifi,
  type LucideIcon,
} from 'lucide-react'
import AppIcon from '../components/AppIcon'

// 휴대폰 바탕화면에서 EASY TABLE 아이콘을 눌러 앱을 실행하는 체험 화면이에요.
// 바탕화면 → 앱이 열리는 동작 → 시작 화면(스플래시) → 실제 앱 순서로 보여줘요.
// 실제 앱은 iframe 안에서 그대로 돌아가요. (주소에 ?demo=1을 붙여 '설치된 앱'처럼 동작)

type Phase = 'home' | 'opening' | 'splash' | 'app' | 'closing'

const otherApps: { label: string; icon: LucideIcon; color: string }[] = [
  { label: '캘린더', icon: Calendar, color: '#e9534a' },
  { label: '사진', icon: Image, color: '#f2a93b' },
  { label: '카메라', icon: Camera, color: '#5d6670' },
  { label: '지도', icon: Map, color: '#3aa76d' },
  { label: '시계', icon: Clock, color: '#2d2f33' },
  { label: '메모', icon: StickyNote, color: '#e8b931' },
  { label: '음악', icon: Music, color: '#e0457b' },
]
const dockApps: { label: string; icon: LucideIcon; color: string }[] = [
  { label: '전화', icon: Phone, color: '#33b25a' },
  { label: '메시지', icon: MessageCircle, color: '#3b8ff0' },
  { label: '인터넷', icon: Globe, color: '#4a6cf7' },
  { label: '설정', icon: Settings, color: '#7b8088' },
]

const OPEN_MS = 380
const SPLASH_MS = 1600
const CLOSE_MS = 320

function kstNow() {
  const d = new Date()
  const time = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false }).format(d)
  const date = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric', weekday: 'long' }).format(d)
  return { time, date }
}

function appUrl() {
  return `${location.href.split('#')[0].split('?')[0]}?demo=1#/`
}

export default function PhoneDemo() {
  const [phase, setPhase] = useState<Phase>('home')
  const [launched, setLaunched] = useState(false)
  const [resume, setResume] = useState(false)
  const [frameKey, setFrameKey] = useState(0)
  const [origin, setOrigin] = useState({ x: 50, y: 50 })
  const [clock, setClock] = useState(kstNow)
  const [notice, setNotice] = useState('')
  const screenRef = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])

  useEffect(() => {
    const t = setInterval(() => setClock(kstNow()), 15000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    const list = timers.current
    return () => list.forEach(clearTimeout)
  }, [])

  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(''), 2000)
    return () => clearTimeout(t)
  }, [notice])

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  const launch = (el: HTMLElement) => {
    if (phase !== 'home') return
    const screen = screenRef.current!.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    setOrigin({
      x: ((r.left + r.width / 2 - screen.left) / screen.width) * 100,
      y: ((r.top + r.height / 2 - screen.top) / screen.height) * 100,
    })
    setNotice('')
    const first = !launched
    setResume(!first)
    setLaunched(true)
    setPhase('opening')
    if (first) {
      later(() => setPhase('splash'), OPEN_MS)
      later(() => setPhase('app'), OPEN_MS + SPLASH_MS)
    } else {
      // 이미 실행한 적이 있으면 보던 화면으로 바로 돌아가요.
      later(() => setPhase('app'), OPEN_MS)
    }
  }

  const goHome = () => {
    if (phase !== 'app') return
    setPhase('closing')
    later(() => setPhase('home'), CLOSE_MS)
  }

  const restart = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    Object.keys(localStorage)
      .filter((k) => k.startsWith('easy-table:'))
      .forEach((k) => localStorage.removeItem(k))
    setLaunched(false)
    setResume(false)
    setFrameKey((k) => k + 1)
    setPhase('home')
  }

  const inApp = phase === 'app' || phase === 'closing'
  const style = { '--ox': `${origin.x}%`, '--oy': `${origin.y}%` } as CSSProperties

  return (
    <div className="pd-stage">
      <aside className="pd-side">
        <p className="pd-eyebrow">EASY TABLE 체험하기</p>
        <h1>
          휴대폰에서 직접
          <br />
          실행해 보세요
        </h1>
        <ol>
          <li>바탕화면의 EASY TABLE 아이콘을 눌러요.</li>
          <li>시작 화면이 지나면 앱이 열려요.</li>
          <li>아래쪽 막대를 누르면 바탕화면으로 돌아가요.</li>
        </ol>
        <button type="button" className="btn btn-outline pd-restart" onClick={restart}>
          <RotateCcw size={18} aria-hidden="true" /> 기록 지우고 처음부터
        </button>
        <Link to="/" className="btn btn-text">
          체험 없이 바로 앱 열기
        </Link>
        <p className="pd-note">샘플 데이터로 만든 시연용 화면이에요. 다른 앱 아이콘은 눌러도 열리지 않아요.</p>
      </aside>

      <div className="pd-phone">
        <div ref={screenRef} className={`pd-screen phase-${phase} ${resume ? 'resume' : ''}`} style={style}>
          <div className={`pd-status ${inApp ? 'dark' : ''}`} aria-hidden="true">
            <span>{clock.time}</span>
            <span className="pd-status-icons">
              <Signal size={15} />
              <Wifi size={15} />
              <BatteryFull size={20} />
            </span>
          </div>

          {/* 바탕화면 */}
          <div className="pd-home" aria-hidden={inApp}>
            <section className="pd-widget">
              <p className="pd-widget-date">{clock.date}</p>
              <button type="button" className="pd-widget-card" onClick={(e) => launch(e.currentTarget)} tabIndex={inApp ? -1 : 0}>
                <AppIcon size={36} />
                <span>
                  <strong>오늘 저녁은 15분이면 충분해요</strong>
                  <span>EASY TABLE 위젯 · 눌러서 열기</span>
                </span>
              </button>
            </section>

            <div className="pd-grid">
              {otherApps.map((a) => (
                <OtherApp key={a.label} {...a} onTap={() => setNotice('체험에서는 EASY TABLE만 열 수 있어요')} disabled={inApp} />
              ))}
              <button
                type="button"
                className="pd-app pd-easy"
                aria-label="EASY TABLE 앱 실행"
                tabIndex={inApp ? -1 : 0}
                onClick={(e) => launch(e.currentTarget)}
              >
                <span className="pd-icon">
                  <AppIcon size={60} />
                </span>
                <span className="pd-label">EASY TABLE</span>
                {!launched && <span className="pd-hint">눌러서 실행</span>}
              </button>
            </div>

            <div className="pd-pages" aria-hidden="true">
              <i className="on" />
              <i />
            </div>
            <div className="pd-dock">
              {dockApps.map((a) => (
                <OtherApp key={a.label} {...a} onTap={() => setNotice('체험에서는 EASY TABLE만 열 수 있어요')} disabled={inApp} hideLabel />
              ))}
            </div>
          </div>

          {/* 실제 앱 */}
          {launched && (
            <div className="pd-app-layer" aria-hidden={!inApp}>
              <iframe key={frameKey} src={appUrl()} title="EASY TABLE 앱" className="pd-frame" tabIndex={inApp ? 0 : -1} />
            </div>
          )}

          {/* 시작 화면 */}
          {((phase === 'opening' && !resume) || phase === 'splash') && (
            <div className={`pd-splash ${phase}`} role="status" aria-label="EASY TABLE 시작 중">
              <div className="pd-splash-inner">
                <AppIcon size={96} invert />
                <p className="pd-splash-logo">Easy Table</p>
                <p className="pd-splash-copy">밀키트 요리, 처음부터 끝까지 쉽게</p>
              </div>
              <span className="pd-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </div>
          )}

          {notice && (
            <p className="pd-toast" role="status">
              {notice}
            </p>
          )}

          <button type="button" className={`pd-homebar ${inApp ? 'dark' : ''}`} aria-label="바탕화면으로 돌아가기" onClick={goHome} />
        </div>
      </div>
    </div>
  )
}

function OtherApp({
  label,
  icon: Icon,
  color,
  onTap,
  disabled,
  hideLabel = false,
}: {
  label: string
  icon: LucideIcon
  color: string
  onTap: () => void
  disabled: boolean
  hideLabel?: boolean
}) {
  return (
    <button type="button" className="pd-app" aria-label={`${label} (체험에서는 열리지 않아요)`} onClick={onTap} tabIndex={disabled ? -1 : 0}>
      <span className="pd-icon" style={{ background: color }}>
        <Icon size={28} color="#fff" aria-hidden="true" />
      </span>
      {!hideLabel && <span className="pd-label">{label}</span>}
    </button>
  )
}
