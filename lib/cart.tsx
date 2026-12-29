'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useCatalog } from '@/lib/catalog-context'
import { cartSubtotal, type Money, type Product } from '@/lib/products'

/** Yerel sepet durumu. Shopify sepeti ödemeye geçerken /api/checkout'ta oluşturulur. */
export type CartLine = { variantId: string; quantity: number; handle?: string }

export type AddToCartOptions = {
  /** Sepet drawer'ını açar. */
  openDrawer?: boolean
  /** Shopify checkout için ürün handle'ı. */
  handle?: string
}

type CartContextValue = {
  lines: CartLine[]
  count: number
  subtotal: Money
  hydrated: boolean
  isOpen: boolean
  /** Her sepete eklemede artar — header/toast animasyonu için. */
  pulseKey: number
  /** Son eklenen varyant id'si — drawer satır vurgusu için. */
  lastAddedVariantId: string | null
  openCart: () => void
  closeCart: () => void
  toggleCart: () => void
  add: (variantId: string, quantity?: number, options?: AddToCartOptions) => void
  remove: (variantId: string) => void
  update: (variantId: string, quantity: number) => void
  clear: () => void
}

const STORAGE_KEY = 'vitaself-cart'
const CartContext = createContext<CartContextValue | null>(null)

/** localStorage’dan sepet satırlarını okur. */
function readStoredLines(): CartLine[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (line): line is CartLine =>
        Boolean(line) &&
        typeof line === 'object' &&
        typeof (line as CartLine).variantId === 'string' &&
        typeof (line as CartLine).quantity === 'number' &&
        (line as CartLine).quantity > 0 &&
        (typeof (line as CartLine).handle === 'string' ||
          // Eski sepet satırları handle içermeyebilir
          (line as CartLine).handle === undefined),
    )
  } catch {
    return []
  }
}

/** Sepet satırlarını localStorage’a yazar. */
function writeStoredLines(lines: CartLine[]) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
  } catch {
    // Storage dolu veya engelli — sessizce yoksay.
  }
}

const PENDING_CHECKOUT_KEY = 'vitaself-pending-checkout'
/** Shopify sepetleri süresi dolunca da silinir; eski kayıtları "ödendi" saymayız. */
const PENDING_CHECKOUT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

/** Ödeme sayfasına gönderilen Shopify sepetini saklar. */
export function rememberPendingCheckout(cartId: string) {
  try {
    window.localStorage.setItem(PENDING_CHECKOUT_KEY, JSON.stringify({ cartId, at: Date.now() }))
  } catch {
    // Storage engelli — sepet yalnızca otomatik boşalmaz.
  }
}

/** Bekleyen Shopify ödemesi tamamlandıysa kaydı siler ve true döner. */
async function isPendingCheckoutCompleted(): Promise<boolean> {
  try {
    const raw = window.localStorage.getItem(PENDING_CHECKOUT_KEY)
    if (!raw) return false
    const pending = JSON.parse(raw) as { cartId?: string; at?: number }
    if (!pending.cartId || Date.now() - (pending.at ?? 0) > PENDING_CHECKOUT_MAX_AGE_MS) {
      window.localStorage.removeItem(PENDING_CHECKOUT_KEY)
      return false
    }
    const response = await fetch('/api/checkout/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cartId: pending.cartId }),
      signal: AbortSignal.timeout(4000),
    })
    const { completed } = (await response.json()) as { completed?: boolean }
    if (completed) window.localStorage.removeItem(PENDING_CHECKOUT_KEY)
    return Boolean(completed)
  } catch {
    return false
  }
}

/**
 * Güncel kataloga göre sepet satırlarını eşler / geçersizleri atar.
 * Shopify variant GID değişince handle ile yeniden bağlar.
 */
function reconcileLinesWithCatalog(lines: CartLine[], catalog: Product[]): CartLine[] {
  return lines
    .map((line) => {
      const byId = catalog.find((product) =>
        product.variants.some((variant) => variant.id === line.variantId),
      )
      if (byId) {
        return { ...line, handle: line.handle || byId.handle }
      }

      if (line.handle) {
        const byHandle = catalog.find((product) => product.handle === line.handle)
        const variant = byHandle?.variants[0]
        if (variant) {
          return { variantId: variant.id, quantity: line.quantity, handle: byHandle.handle }
        }
      }

      return null
    })
    .filter((line): line is NonNullable<typeof line> => line !== null)
}

/** Sepet provider: persist, drawer state, add/remove/update/clear. */
export function CartProvider({ children }: { children: ReactNode }) {
  const { products: catalog } = useCatalog()
  const [lines, setLines] = useState<CartLine[]>([])
  const [hydrated, setHydrated] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [pulseKey, setPulseKey] = useState(0)
  const [lastAddedVariantId, setLastAddedVariantId] = useState<string | null>(null)

  /** Depolanmış sepeti güncel katalogla hizalar; ödemesi biten sepeti boşaltır. */
  useEffect(() => {
    let cancelled = false

    async function hydrateCart() {
      const completed = await isPendingCheckoutCompleted()
      if (cancelled) return
      setLines(completed ? [] : reconcileLinesWithCatalog(readStoredLines(), catalog))
      setHydrated(true)
    }

    void hydrateCart()
    return () => {
      cancelled = true
    }
    // Yalnızca ilk yüklemede çalışır.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /** Ödeme sayfasından tarayıcının geri tuşuyla dönüldüğünde durumu yeniden kontrol eder. */
  useEffect(() => {
    async function onPageShow(event: PageTransitionEvent) {
      if (event.persisted && (await isPendingCheckoutCompleted())) setLines([])
    }
    window.addEventListener('pageshow', onPageShow)
    return () => window.removeEventListener('pageshow', onPageShow)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    writeStoredLines(lines)
  }, [lines, hydrated])

  /** Sepet drawer’ını açar. */
  const openCart = useCallback(() => setIsOpen(true), [])
  /** Sepet drawer’ını kapatır. */
  const closeCart = useCallback(() => setIsOpen(false), [])
  /** Sepet drawer açık/kapalı durumunu değiştirir. */
  const toggleCart = useCallback(() => setIsOpen((prev) => !prev), [])

  /** Varyantı sepete ekler (veya miktarı artırır) ve geri bildirim tetikler. */
  const add = useCallback((variantId: string, quantity = 1, options?: AddToCartOptions) => {
    const safeQty = Math.max(1, Math.floor(quantity))
    const handle = options?.handle
    setLines((prev) => {
      const existing = prev.find((line) => line.variantId === variantId)
      if (existing) {
        return prev.map((line) =>
          line.variantId === variantId
            ? { ...line, quantity: line.quantity + safeQty, handle: line.handle || handle }
            : line,
        )
      }
      return [...prev, { variantId, quantity: safeQty, ...(handle ? { handle } : {}) }]
    })
    setPulseKey((prev) => prev + 1)
    setLastAddedVariantId(variantId)
    if (options?.openDrawer) {
      setIsOpen(true)
    }
  }, [])

  /** Satırı sepetten kaldırır. */
  const remove = useCallback((variantId: string) => {
    setLines((prev) => prev.filter((line) => line.variantId !== variantId))
  }, [])

  /** Satır miktarını günceller; 0 ise kaldırır. */
  const update = useCallback((variantId: string, quantity: number) => {
    const nextQty = Math.floor(quantity)
    setLines((prev) => {
      if (nextQty <= 0) {
        return prev.filter((line) => line.variantId !== variantId)
      }
      return prev.map((line) =>
        line.variantId === variantId ? { ...line, quantity: nextQty } : line,
      )
    })
  }, [])

  /** Sepeti tamamen boşaltır. */
  const clear = useCallback(() => setLines([]), [])

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      count: lines.reduce((total, line) => total + line.quantity, 0),
      subtotal: cartSubtotal(lines, catalog),
      hydrated,
      isOpen,
      pulseKey,
      lastAddedVariantId,
      openCart,
      closeCart,
      toggleCart,
      add,
      remove,
      update,
      clear,
    }),
    [lines, catalog, hydrated, isOpen, pulseKey, lastAddedVariantId, openCart, closeCart, toggleCart, add, remove, update, clear],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

/** Sepet context hook’u. */
export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
