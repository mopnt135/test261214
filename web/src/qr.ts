// 상품 QR 규칙 (PRD C01, US-01, 정책 P-02)
// QR에는 상품 상세 주소(…/#/product/{상품 id})를 넣어요.
// 짧은 형식 "easytable:product:{상품 id}"도 읽을 수 있어요.

import { findProduct, type Product } from './data/products'

export type QrResult = { ok: true; product: Product } | { ok: false; reason: 'unknown' | 'not-ours' }

export function parseQr(text: string): QrResult {
  const raw = text.trim()
  const m = raw.match(/#\/product\/([\w-]+)/) ?? raw.match(/^easytable:product:([\w-]+)$/)
  if (!m) return { ok: false, reason: 'not-ours' }
  const product = findProduct(m[1])
  return product ? { ok: true, product } : { ok: false, reason: 'unknown' }
}

/** 지금 열려 있는 사이트 주소를 기준으로 상품 QR에 넣을 주소를 만들어요. */
export function productQrUrl(id: string): string {
  const { origin, pathname } = window.location
  return `${origin}${pathname}#/product/${id}`
}
