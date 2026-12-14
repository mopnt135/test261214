import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle, Bot, Check, Copy, Loader2, Pencil, RotateCcw, Search, Sparkles, Wand2 } from 'lucide-react'
import { AI_STEPS, AiError, EXAMPLE_QUERIES, MAX_QUERY_LENGTH, runMockAi, type AiResult } from '../ai/mockAi'
import { won } from '../data/products'
import { useStore } from '../store'
import { BackButton, Thumb } from '../components/ui'

type Phase = { kind: 'idle' } | { kind: 'loading'; step: number } | { kind: 'result'; result: AiResult } | { kind: 'error' }

// 정책 P-09 (AI 기능 이용 기준). 과제 기준의 'P-02 면책 고지'에 해당해요.
const DISCLAIMER = 'AI 추천은 등록된 상품 정보만으로 만든 참고용 결과예요. 알레르기와 원재료는 상품 상세에서 꼭 확인해 주세요.'

export default function AiSearch() {
  const navigate = useNavigate()
  const { showToast } = useStore()
  const [query, setQuery] = useState('')
  const [submitted, setSubmitted] = useState('')
  const [exampleIdx, setExampleIdx] = useState(0)
  const [errorDemo, setErrorDemo] = useState(false)
  const [inputError, setInputError] = useState<string | null>(null)
  const [phase, setPhase] = useState<Phase>({ kind: 'idle' })
  const [elapsed, setElapsed] = useState(0)
  const [retrying, setRetrying] = useState(false)
  const abortRef = useRef<AbortController | null>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const resultRef = useRef<HTMLDivElement>(null)

  const loading = phase.kind === 'loading'

  // 기다리는 동안 경과 시간을 0.1초 단위로 보여 줘요.
  useEffect(() => {
    if (!loading) return
    const start = Date.now()
    const t = setInterval(() => setElapsed((Date.now() - start) / 1000), 100)
    return () => clearInterval(t)
  }, [loading])

  // 화면을 떠나면 진행 중인 요청을 취소해요.
  useEffect(() => () => abortRef.current?.abort(), [])

  useEffect(() => {
    if (phase.kind === 'result' || phase.kind === 'error') resultRef.current?.focus()
  }, [phase.kind])

  const run = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed) {
      setInputError('찾고 싶은 조건을 적어 주세요. 예시 채우기 버튼을 눌러도 돼요.')
      inputRef.current?.focus()
      return
    }
    if (loading) return // 중복 클릭 방지
    setInputError(null)
    setSubmitted(trimmed)
    setElapsed(0)
    const controller = new AbortController()
    abortRef.current = controller
    setPhase({ kind: 'loading', step: 0 })
    try {
      // AI 명세서 Fallback: 실패하면 1회 자동 재시도해요.
      let result: AiResult | null = null
      for (let attempt = 0; attempt < 2 && !result; attempt++) {
        try {
          if (attempt === 1) setRetrying(true)
          result = await runMockAi(trimmed, {
            signal: controller.signal,
            forceError: errorDemo,
            onStep: (step) => setPhase({ kind: 'loading', step }),
          })
        } catch (e) {
          if (attempt === 1 || !(e instanceof AiError)) throw e
        }
      }
      setPhase({ kind: 'result', result: result! })
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') {
        setPhase({ kind: 'idle' })
        showToast('검색을 취소했어요')
      } else {
        setPhase({ kind: 'error' })
      }
    } finally {
      setRetrying(false)
    }
  }

  const fillExample = () => {
    setQuery(EXAMPLE_QUERIES[exampleIdx])
    setExampleIdx((i) => (i + 1) % EXAMPLE_QUERIES.length)
    setInputError(null)
  }

  const copyQuery = async () => {
    try {
      await navigator.clipboard.writeText(submitted)
      showToast('질문을 복사했어요', 2000)
    } catch {
      showToast('복사하지 못했어요. 길게 눌러 직접 복사해 주세요', 2000)
    }
  }

  const editQuery = () => {
    setQuery(submitted)
    setPhase({ kind: 'idle' })
    requestAnimationFrame(() => inputRef.current?.focus())
  }

  return (
    <div className="screen ai-search">
      <header className="top-bar centered">
        <BackButton />
        <h1>AI 밀키트 찾기</h1>
        <span className="spacer" />
      </header>

      <main className="content">
        <p className="mock-badge">
          <Bot size={16} aria-hidden="true" /> 시연용 모의 AI · 정해진 규칙으로 동작해요
        </p>

        <form
          className="ai-form"
          onSubmit={(e) => {
            e.preventDefault()
            run(query)
          }}
        >
          <label htmlFor="ai-query" className="ai-label">
            어떤 밀키트를 찾으세요?
          </label>
          <textarea
            id="ai-query"
            ref={inputRef}
            value={query}
            maxLength={MAX_QUERY_LENGTH}
            rows={3}
            disabled={loading}
            placeholder="예: 혼자 15분 안에 만드는 1만원 이하 한식"
            aria-invalid={!!inputError}
            aria-describedby={inputError ? 'ai-query-error' : 'ai-query-count'}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="ai-form-meta">
            {inputError ? (
              <p id="ai-query-error" className="field-error" role="alert">
                {inputError}
              </p>
            ) : (
              <span />
            )}
            <span id="ai-query-count" className="counter">
              {query.length}/{MAX_QUERY_LENGTH}
            </span>
          </div>

          <div className="ai-form-actions">
            <button type="button" className="btn btn-outline" onClick={fillExample} disabled={loading}>
              <Wand2 size={18} aria-hidden="true" /> 예시 채우기
            </button>
            <button type="submit" className="btn btn-primary btn-grow" disabled={loading} aria-busy={loading}>
              {loading ? (
                <>
                  <Loader2 size={18} className="spin" aria-hidden="true" /> 분석 중
                </>
              ) : (
                <>
                  <Sparkles size={18} aria-hidden="true" /> AI로 찾기
                </>
              )}
            </button>
          </div>

          <label className="demo-toggle">
            <input type="checkbox" role="switch" checked={errorDemo} disabled={loading} onChange={(e) => setErrorDemo(e.target.checked)} />
            <span className="switch" aria-hidden="true" />
            오류 체험 (AI 오류 화면 시연)
          </label>
        </form>

        {/* 장면 1: AI 대기 */}
        {phase.kind === 'loading' && (
          <section className="ai-loading" aria-live="polite" aria-label="AI가 찾는 중">
            <div className="ai-loading-head">
              <Loader2 size={22} className="spin" aria-hidden="true" />
              <strong>{AI_STEPS[phase.step]}…</strong>
              <span className="elapsed">{elapsed.toFixed(1)}초</span>
            </div>
            {retrying && <p className="retry-note">응답이 없어 한 번 더 시도하고 있어요</p>}
            <ol className="ai-steps">
              {AI_STEPS.map((label, i) => (
                <li key={label} className={i < phase.step ? 'done' : i === phase.step ? 'current' : ''}>
                  <span className="dot" aria-hidden="true">
                    {i < phase.step ? <Check size={14} /> : i + 1}
                  </span>
                  {label}
                  {i < phase.step && <span className="visually-hidden"> 완료</span>}
                </li>
              ))}
            </ol>
            <button type="button" className="btn btn-text" onClick={() => abortRef.current?.abort()}>
              취소
            </button>
          </section>
        )}

        <div ref={resultRef} tabIndex={-1} className="result-anchor">
          {/* 장면 2: AI 결과 */}
          {phase.kind === 'result' && <ResultView result={phase.result} query={submitted} onCopy={copyQuery} onEdit={editQuery} />}

          {/* 장면 3: AI 오류 (Fallback) */}
          {phase.kind === 'error' && (
            <section className="ai-error" role="alert">
              <div className="ai-error-icon" aria-hidden="true">
                <AlertTriangle size={26} />
              </div>
              <h2>AI가 지금 답하지 못했어요</h2>
              <p>
                한 번 더 자동으로 시도했지만 응답이 없었어요.
                <br />
                인터넷이 불안정하거나 AI 서버가 잠시 바쁠 수 있어요.
              </p>
              <div className="ai-error-actions">
                <button type="button" className="btn btn-primary" onClick={() => run(submitted)}>
                  <RotateCcw size={18} aria-hidden="true" /> 다시 시도
                </button>
                <button type="button" className="btn btn-outline" onClick={() => navigate('/explore')}>
                  <Search size={18} aria-hidden="true" /> 일반 검색으로 찾기
                </button>
              </div>
              {errorDemo && <p className="hint">오류 체험이 켜져 있어요. 끄고 다시 시도하면 정상 결과가 나와요.</p>}
            </section>
          )}
        </div>
      </main>

      {phase.kind === 'result' && (
        <p className="disclaimer-bar" role="note">
          {DISCLAIMER} <span className="nowrap">(정책 P-09)</span>
        </p>
      )}
    </div>
  )
}

function ResultView({ result, query, onCopy, onEdit }: { result: AiResult; query: string; onCopy: () => void; onEdit: () => void }) {
  const tone = result.confidence === '높음' ? 'high' : result.confidence === '보통' ? 'mid' : 'low'
  return (
    <section className="ai-result" aria-labelledby="ai-result-title">
      <div className="ai-result-head">
        <h2 id="ai-result-title">{result.status === 'success' ? 'AI 추천 결과' : '찾지 못했어요'}</h2>
        <span className={`confidence ${tone}`}>신뢰도 {result.confidence}</span>
      </div>

      <div className="asked">
        <p>
          <span className="visually-hidden">내 질문: </span>“{query}”
        </p>
        <div className="asked-actions">
          <button type="button" className="chip-btn" onClick={onCopy}>
            <Copy size={16} aria-hidden="true" /> 질문 복사
          </button>
          <button type="button" className="chip-btn" onClick={onEdit}>
            <Pencil size={16} aria-hidden="true" /> 조건 수정
          </button>
        </div>
      </div>

      <ol className="summary3" aria-label="핵심 3줄 요약">
        {result.summary.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>

      {result.status === 'success' ? (
        <ul className="ai-matches">
          {result.matches.map(({ product, reasons }) => (
            <li key={product.id}>
              <Link to={`/product/${product.id}`} className="ai-match">
                <Thumb product={product} size="sm" />
                <span className="ai-match-body">
                  <strong>{product.name}</strong>
                  <span className="muted">
                    {won(product.price)} · {product.servings}인분 · {product.cookMinutes}분 · {product.difficulty}
                  </span>
                  {reasons.length > 0 && (
                    <span className="reasons">
                      {reasons.map((r) => (
                        <em key={r}>{r}</em>
                      ))}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="no-result">
          <button type="button" className="btn btn-outline" onClick={onEdit}>
            조건 바꿔서 다시 찾기
          </button>
          <Link to="/explore" className="btn btn-text">
            전체 밀키트 둘러보기
          </Link>
        </div>
      )}
    </section>
  )
}
