import { NextResponse } from 'next/server'
import { getCatalogProducts } from '@/lib/catalog'
import { isLang } from '@/lib/i18n/config'
import type { CheckoutOrder, CheckoutPayload } from '@/lib/orders'
import {
  addMoney,
  copy,
  lineTotal,
  shippingForSubtotal,
} from '@/lib/products'
import { createShopifyCheckout, isShopifyConfigured, loadCommerce } from '@/lib/shopify'
import { OutOfStockError } from '@/lib/shopify/checkout'

const MAX_LINES = 50
const MAX_QUANTITY = 99

/** Sepeti Shopify'a yazar; iletişim, adres ve ödeme Shopify sayfasında alınır. */
async function handleShopifyCheckout(body: unknown) {
  const { lines, notes } = (body ?? {}) as { lines?: unknown; notes?: unknown }
  if (!Array.isArray(lines) || lines.length === 0 || lines.length > MAX_LINES) {
    return NextResponse.json({ error: 'Invalid checkout payload', code: 'invalid' }, { status: 400 })
  }

  const commerce = await loadCommerce({ fresh: true })
  if (!commerce) {
    return NextResponse.json({ error: 'Shopify unavailable', code: 'unavailable' }, { status: 502 })
  }

  const quantities = new Map<string, number>()
  for (const line of lines as Array<{ variantId?: unknown; handle?: unknown; quantity?: unknown }>) {
    const live =
      (typeof line?.handle === 'string' && Object.hasOwn(commerce, line.handle)
        ? commerce[line.handle]
        : undefined) ?? Object.values(commerce).find((entry) => entry.variantId === line?.variantId)
    const quantity = Math.floor(Number(line?.quantity))

    if (!live?.availableForSale) {
      return NextResponse.json({ error: 'Out of stock', code: 'stock' }, { status: 409 })
    }
    if (!(quantity >= 1 && quantity <= MAX_QUANTITY)) {
      return NextResponse.json({ error: 'Invalid quantity', code: 'invalid' }, { status: 400 })
    }
    quantities.set(live.variantId, (quantities.get(live.variantId) ?? 0) + quantity)
  }

  try {
    const checkout = await createShopifyCheckout({
      lines: [...quantities].map(([variantId, quantity]) => ({ variantId, quantity })),
      notes: typeof notes === 'string' ? notes.slice(0, 1000) : undefined,
    })
    return NextResponse.json(checkout)
  } catch (error) {
    if (error instanceof OutOfStockError) {
      return NextResponse.json({ error: 'Out of stock', code: 'stock' }, { status: 409 })
    }
    console.error('[shopify] checkout:', error instanceof Error ? error.message : error)
    return NextResponse.json({ error: 'Checkout failed', code: 'unavailable' }, { status: 502 })
  }
}

/** Sipariş kimliği üretir. */
function createOrderId() {
  const stamp = Date.now().toString(36).toUpperCase()
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `VS-${stamp}-${rand}`
}

/** Checkout payload’ını doğrular. */
function validatePayload(body: unknown): body is CheckoutPayload {
  if (!body || typeof body !== 'object') return false
  const payload = body as CheckoutPayload
  return (
    Array.isArray(payload.lines) &&
    payload.lines.length > 0 &&
    Boolean(payload.customer?.email) &&
    Boolean(payload.customer?.firstName) &&
    Boolean(payload.customer?.lastName) &&
    Boolean(payload.shippingAddress?.line1) &&
    Boolean(payload.shippingAddress?.city) &&
    Boolean(payload.shippingAddress?.postalCode) &&
    Boolean(payload.shippingAddress?.country) &&
    (payload.paymentMethod === 'card' || payload.paymentMethod === 'transfer')
  )
}

/**
 * Checkout API.
 * Shopify yapılandırılmışsa sepet oluşturup Shopify ödeme sayfasının URL'sini döner.
 * Aksi halde (yalnızca geliştirmede) katalog doğrulamalı mock sipariş üretir.
 */
export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  if (isShopifyConfigured()) return handleShopifyCheckout(body)

  // Mock ödeme yalnızca geliştirme içindir; canlıda sahte sipariş üretilmez.
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Checkout is not configured', code: 'unavailable' }, { status: 503 })
  }

  if (!validatePayload(body)) {
    return NextResponse.json({ error: 'Invalid checkout payload' }, { status: 400 })
  }

  const catalog = await getCatalogProducts()
  const lang = isLang(body.lang) ? body.lang : 'tr'

  const resolvedLines: CheckoutOrder['lines'] = []
  for (const line of body.lines) {
    const resolved =
      catalog
        .flatMap((product) =>
          product.variants.map((variant) => ({ product, variant })),
        )
        .find((entry) => entry.variant.id === line.variantId) ??
      (line.handle
        ? catalog
            .filter((product) => product.handle === line.handle)
            .flatMap((product) =>
              product.variants.map((variant) => ({ product, variant })),
            )[0]
        : null)

    if (!resolved || !resolved.variant.availableForSale) {
      return NextResponse.json(
        { error: `Unavailable variant: ${line.handle ?? line.variantId}` },
        { status: 400 },
      )
    }

    const quantity = Math.max(1, Math.floor(line.quantity))
    resolvedLines.push({
      variantId: line.variantId,
      quantity,
      title: copy(resolved.product.title, lang),
      variantTitle: resolved.variant.title,
      unitPrice: resolved.variant.price,
      lineTotal: lineTotal(resolved.variant.price, quantity),
    })
  }

  const subtotal = resolvedLines.reduce(
    (sum, line) => addMoney(sum, line.lineTotal),
    { usd: 0, try: 0 },
  )
  const shipping = shippingForSubtotal(subtotal)
  const total = addMoney(subtotal, shipping)

  const order: CheckoutOrder = {
    id: createOrderId(),
    createdAt: new Date().toISOString(),
    status: body.paymentMethod === 'card' ? 'paid' : 'pending',
    paymentMethod: body.paymentMethod,
    customer: body.customer,
    shippingAddress: body.shippingAddress,
    lines: resolvedLines,
    subtotal,
    shipping,
    total,
    currency: lang === 'tr' ? 'TRY' : 'USD',
    notes: body.notes,
    shopifyCheckoutUrl: null,
    mode: 'mock',
  }

  return NextResponse.json({ order })
}

/** Shopify bağlantı durumunu döner. */
export async function GET() {
  return NextResponse.json({ shopify: isShopifyConfigured() })
}
