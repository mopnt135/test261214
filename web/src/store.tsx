import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

// 회원가입 없이 쓰는 서비스라서(PRD C16) 모든 정보는 이 브라우저 안에만 저장해요.

export interface CookingProgress {
  productId: string
  step: number
  startedAt: number
}

export interface Order {
  orderNo: string
  productId: string
  quantity: number
  total: number
}

interface State {
  cart: string[]
  likes: string[]
  cooking: CookingProgress | null
  lastOrder: Order | null
  cookedCount: number
}

const KEY = 'easy-table:v1'
const empty: State = { cart: [], likes: [], cooking: null, lastOrder: null, cookedCount: 0 }

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...empty, ...JSON.parse(raw) } : empty
  } catch {
    return empty
  }
}

interface Store extends State {
  addToCart: (id: string) => void
  toggleLike: (id: string) => void
  setCooking: (c: CookingProgress | null) => void
  setLastOrder: (o: Order) => void
  finishCooking: () => void
  toast: { msg: string; ms: number } | null
  showToast: (msg: string, ms?: number) => void
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load)
  const [toast, setToast] = useState<{ msg: string; ms: number } | null>(null)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), toast.ms)
    return () => clearTimeout(t)
  }, [toast])

  const showToast = useCallback((msg: string, ms = 2200) => setToast({ msg, ms }), [])

  const store = useMemo<Store>(
    () => ({
      ...state,
      toast,
      showToast,
      addToCart: (id) => setState((s) => ({ ...s, cart: [...s.cart, id] })),
      toggleLike: (id) =>
        setState((s) => ({
          ...s,
          likes: s.likes.includes(id) ? s.likes.filter((x) => x !== id) : [...s.likes, id],
        })),
      setCooking: (cooking) => setState((s) => ({ ...s, cooking })),
      setLastOrder: (lastOrder) => setState((s) => ({ ...s, lastOrder })),
      finishCooking: () => setState((s) => ({ ...s, cooking: null, cookedCount: s.cookedCount + 1 })),
    }),
    [state, toast, showToast],
  )

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

export function useStore(): Store {
  const s = useContext(Ctx)
  if (!s) throw new Error('StoreProvider 안에서만 쓸 수 있어요')
  return s
}
