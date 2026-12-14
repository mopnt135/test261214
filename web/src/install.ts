// 휴대폰 바탕화면(홈 화면)에 EASY TABLE을 추가하는 기능이에요.
// 안드로이드 크롬: 브라우저가 보내는 설치 신호(beforeinstallprompt)를 받아 두었다가 버튼을 누르면 설치 창을 띄워요.
// 아이폰 사파리: 설치 창을 띄울 방법이 없어서 "공유 → 홈 화면에 추가" 안내를 보여줘요.
import { useEffect, useState } from 'react'

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let deferred: InstallPromptEvent | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((f) => f())

// 화면이 뜨기 전에 신호가 올 수 있어서, 파일을 불러올 때 바로 받아 둬요.
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e as InstallPromptEvent
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    notify()
  })
}

export type InstallMode = 'installed' | 'prompt' | 'ios' | 'manual'

/** 휴대폰 체험 화면(#/demo) 안에서 열린 앱이면 true. 이미 설치된 앱처럼 동작해요. */
export const isDemoFrame = typeof location !== 'undefined' && new URLSearchParams(location.search).has('demo')

function currentMode(): InstallMode {
  if (isDemoFrame) return 'installed'
  const standalone =
    window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
  if (standalone) return 'installed'
  if (deferred) return 'prompt'
  const ua = navigator.userAgent
  const ios = /iPhone|iPad|iPod/i.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1)
  return ios ? 'ios' : 'manual'
}

export function useInstall() {
  const [mode, setMode] = useState<InstallMode>(currentMode)
  useEffect(() => {
    const update = () => setMode(currentMode())
    listeners.add(update)
    return () => {
      listeners.delete(update)
    }
  }, [])

  /** 설치 창을 띄워요. 띄웠으면 true, 띄울 수 없으면 false */
  const prompt = async () => {
    if (!deferred) return false
    const e = deferred
    await e.prompt()
    await e.userChoice
    deferred = null
    notify()
    return true
  }
  return { mode, prompt }
}

/** 배포된 주소(https)에서만 오프라인 대비 파일(서비스 워커)을 등록해요. */
export function registerServiceWorker() {
  if (isDemoFrame || !import.meta.env.PROD || !('serviceWorker' in navigator) || !location.protocol.startsWith('http')) return
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {})
  })
}
