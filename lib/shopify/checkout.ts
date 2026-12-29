import { storefrontFetch } from '@/lib/shopify/client'

type CartCreateResult = {
  cartCreate: {
    cart: {
      id: string
      checkoutUrl: string
      cost: { subtotalAmount: { amount: string; currencyCode: string } }
    } | null
    userErrors: Array<{ field: string[] | null; message: string }>
    warnings: Array<{ code: string; message: string }>
  }
}

export type ShopifyCheckoutInput = {
  lines: Array<{ variantId: string; quantity: number }>
  notes?: string
}

export type ShopifyCheckoutResult = {
  cartId: string
  checkoutUrl: string
  /** Shopify'ın hesapladığı ara toplam (indirimler dahil, kargo hariç). */
  subtotal: { amount: number; currency: string }
}

/** Stok yetersiz olduğunda fırlatılır. */
export class OutOfStockError extends Error {}

/**
 * Sepet satırlarından Shopify Cart oluşturur ve ödeme sayfası URL'sini döner.
 * @see https://shopify.dev/docs/api/storefront/latest/mutations/cartCreate
 */
export async function createShopifyCheckout(
  input: ShopifyCheckoutInput,
): Promise<ShopifyCheckoutResult> {
  const data = await storefrontFetch<CartCreateResult>(
    `mutation cartCreate($input: CartInput!) {
      cartCreate(input: $input) {
        cart {
          id
          checkoutUrl
          cost { subtotalAmount { amount currencyCode } }
        }
        userErrors { field message }
        warnings { code message }
      }
    }`,
    {
      input: {
        lines: input.lines.map((line) => ({
          merchandiseId: line.variantId,
          quantity: line.quantity,
        })),
        note: input.notes?.trim() || undefined,
      },
    },
  )

  const { cart, userErrors, warnings } = data.cartCreate

  if (userErrors.length > 0) {
    throw new Error(userErrors.map((error) => error.message).join('; '))
  }

  // Shopify stok yetmediğinde miktarı sessizce düşürür; müşteriyi eksik sepetle yollamayız.
  if (warnings.some((warning) => /STOCK/.test(warning.code))) {
    throw new OutOfStockError(warnings.map((warning) => warning.message).join('; '))
  }

  if (!cart?.checkoutUrl) {
    throw new Error('Shopify did not return a checkout URL')
  }

  return {
    cartId: cart.id,
    checkoutUrl: cart.checkoutUrl,
    subtotal: {
      amount: Number(cart.cost.subtotalAmount.amount),
      currency: cart.cost.subtotalAmount.currencyCode,
    },
  }
}

/** Ödemesi tamamlanan sepet Storefront API'de artık bulunmaz. */
export async function isShopifyCartCompleted(cartId: string): Promise<boolean> {
  const data = await storefrontFetch<{ cart: { id: string } | null }>(
    `query cart($id: ID!) { cart(id: $id) { id } }`,
    { id: cartId },
  )
  return data.cart === null
}
