import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Camera, Check, Star, X } from 'lucide-react'
import { findProduct } from '../data/products'
import { useStore } from '../store'
import NotFound from './NotFound'

export default function CookingDone() {
  const { id } = useParams()
  const product = findProduct(id)
  const navigate = useNavigate()
  const location = useLocation()
  const { cookedCount, showToast } = useStore()
  const [rating, setRating] = useState(0)
  const [photo, setPhoto] = useState<string | null>(null)

  if (!product) return <NotFound />
  const minutes = (location.state as { minutes?: number } | null)?.minutes ?? product.cookMinutes
  const level = 1 + Math.floor(cookedCount / 2)

  return (
    <div className="screen done">
      <button type="button" className="icon-btn close-corner" aria-label="닫기" onClick={() => navigate('/')}>
        <X size={24} aria-hidden="true" />
      </button>

      <main className="content center">
        <div className="success-badge" aria-hidden="true">
          <Check size={44} strokeWidth={3} />
          <i className="confetti c1" />
          <i className="confetti c2" />
          <i className="confetti c3" />
          <i className="confetti c4" />
        </div>
        <h1>요리 완성!</h1>
        <p className="muted">
          {product.name}
          {hasBatchim(product.name) ? '을' : '를'} <em className="accent">{minutes}분</em> 만에 완성했어요
        </p>

        <ul className="stats">
          <li>
            <strong>{minutes}분</strong>
            <span>조리 시간</span>
          </li>
          <li>
            <strong>
              {product.steps.length}/{product.steps.length}
            </strong>
            <span>단계 완료</span>
          </li>
          <li>
            <strong>Lv.{level}</strong>
            <span>요리 레벨</span>
          </li>
        </ul>

        <label className="photo-upload">
          {photo ? (
            <img src={photo} alt="내가 만든 요리 사진" />
          ) : (
            <span className="icon-bg">
              <Camera size={24} aria-hidden="true" />
            </span>
          )}
          <span className="texts">
            <strong>완성 사진 남기기</strong>
            <span>나만의 요리 기록으로 이 기기에만 저장돼요</span>
          </span>
          <input
            type="file"
            accept="image/*"
            className="visually-hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) setPhoto(URL.createObjectURL(f))
            }}
          />
        </label>

        <fieldset className="taste-rating">
          <legend>맛은 어땠나요?</legend>
          <div className="stars">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" aria-label={`별 ${n}개`} aria-pressed={rating >= n} className={rating >= n ? 'on' : ''} onClick={() => setRating(n)}>
                <Star size={34} fill={rating >= n ? 'currentColor' : 'none'} aria-hidden="true" />
              </button>
            ))}
          </div>
        </fieldset>
      </main>

      <div className="bottom-actions">
        <button
          type="button"
          className="btn btn-primary"
          disabled={rating === 0}
          onClick={() => showToast('리뷰 저장과 포인트는 다음 버전에서 만들어요')}
        >
          리뷰 남기고 500P 받기
        </button>
        <Link to="/" className="btn btn-text">
          홈으로 가기
        </Link>
      </div>
    </div>
  )
}

/** 마지막 글자에 받침이 있으면 '을', 없으면 '를'을 붙여요. */
function hasBatchim(word: string) {
  const code = word.charCodeAt(word.length - 1) - 0xac00
  return code >= 0 && code <= 11171 && code % 28 !== 0
}
