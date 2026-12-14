import { useState } from 'react'
import { MoreVertical, Share, Smartphone, SquarePlus, X } from 'lucide-react'
import { useInstall } from '../install'
import { useStore } from '../store'

const DISMISS_KEY = 'easy-table:install-dismissed'

/** 휴대폰 바탕화면에 EASY TABLE 아이콘을 추가하는 카드 */
export default function InstallCard({ dismissible = false }: { dismissible?: boolean }) {
  const { mode, prompt } = useInstall()
  const { showToast } = useStore()
  const [hidden, setHidden] = useState(() => dismissible && localStorage.getItem(DISMISS_KEY) === '1')
  const [guide, setGuide] = useState(false)

  if (mode === 'installed' || hidden) return null

  const onAdd = async () => {
    if (mode === 'prompt') {
      const shown = await prompt()
      if (shown) return
    }
    setGuide(true)
  }

  return (
    <section className="install-card" aria-labelledby="install-title">
      <span className="install-icon" aria-hidden="true">
        <Smartphone size={22} />
      </span>
      <div className="install-text">
        <h2 id="install-title">바탕화면에 EASY TABLE 추가</h2>
        <p>앱처럼 아이콘을 눌러 바로 열 수 있어요.</p>
      </div>
      <button type="button" className="btn btn-primary install-btn" onClick={onAdd}>
        추가하기
      </button>
      {dismissible && (
        <button
          type="button"
          className="icon-btn install-close"
          aria-label="바탕화면 추가 안내 닫기"
          onClick={() => {
            localStorage.setItem(DISMISS_KEY, '1')
            setHidden(true)
            showToast('마이 탭에서 언제든 다시 추가할 수 있어요')
          }}
        >
          <X size={18} aria-hidden="true" />
        </button>
      )}

      {guide && (
        <div className="dim" role="presentation" onClick={() => setGuide(false)}>
          <div className="dialog install-guide" role="dialog" aria-modal="true" aria-labelledby="install-guide-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="install-guide-title">바탕화면에 추가하는 방법</h2>
            {mode === 'ios' ? (
              <ol>
                <li>
                  사파리 아래쪽의 <Share size={18} aria-label="공유" /> 공유 버튼을 눌러요.
                </li>
                <li>
                  <SquarePlus size={18} aria-hidden="true" /> <strong>홈 화면에 추가</strong>를 눌러요.
                </li>
                <li>
                  오른쪽 위 <strong>추가</strong>를 누르면 끝이에요.
                </li>
              </ol>
            ) : (
              <ol>
                <li>
                  브라우저 오른쪽 위 <MoreVertical size={18} aria-label="메뉴" /> 메뉴를 눌러요.
                </li>
                <li>
                  <strong>홈 화면에 추가</strong> 또는 <strong>앱 설치</strong>를 눌러요.
                </li>
                <li>
                  <strong>추가</strong>를 누르면 바탕화면에 아이콘이 생겨요.
                </li>
              </ol>
            )}
            <p className="muted install-note">
              {mode === 'ios' ? '아이폰은 사파리에서만 추가할 수 있어요.' : '카카오톡 같은 앱 안에서 열었다면 크롬이나 삼성 인터넷으로 다시 열어 주세요.'}
            </p>
            <div className="dialog-actions">
              <button type="button" className="btn btn-primary" onClick={() => setGuide(false)}>
                확인했어요
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
