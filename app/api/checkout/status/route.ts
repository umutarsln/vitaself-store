import { NextResponse } from 'next/server'
import { isShopifyCartCompleted, isShopifyConfigured } from '@/lib/shopify'

/** Ödemeye gönderilen Shopify sepetinin tamamlanıp tamamlanmadığını döner. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { cartId?: unknown } | null
  const cartId = body?.cartId

  if (typeof cartId !== 'string' || !cartId.startsWith('gid://shopify/Cart/')) {
    return NextResponse.json({ error: 'Invalid cart id' }, { status: 400 })
  }
  if (!isShopifyConfigured()) return NextResponse.json({ completed: false })

  try {
    return NextResponse.json({ completed: await isShopifyCartCompleted(cartId) })
  } catch {
    return NextResponse.json({ completed: false })
  }
}
