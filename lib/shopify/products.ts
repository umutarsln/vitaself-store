import { applyCommerce, type CommerceMap } from '@/lib/commerce'
import type { Product } from '@/lib/products'
import { isShopifyConfigured } from '@/lib/shopify/config'
import { storefrontFetch } from '@/lib/shopify/client'

type ShopifyMoney = { amount: string; currencyCode: string }

type CatalogQueryResult = {
  products: {
    nodes: Array<{
      id: string
      handle: string
      description: string
      seo: { title: string | null; description: string | null }
      featuredImage: { url: string } | null
      images: { nodes: Array<{ url: string; altText: string | null }> }
      variants: {
        nodes: Array<{
          id: string
          availableForSale: boolean
          price: ShopifyMoney
          compareAtPrice: ShopifyMoney | null
        }>
      }
    }>
    pageInfo: { hasNextPage: boolean; endCursor: string | null }
  }
}

/** Fiyat ve stok değişikliklerinin siteye yansıma süresi (saniye). */
const REVALIDATE_SECONDS = 60

const CATALOG_QUERY = `query Catalog($after: String) {
  products(first: 100, after: $after) {
    nodes {
      id
      handle
      description
      seo { title description }
      featuredImage { url(transform: { maxWidth: 1200, preferredContentType: JPG }) }
      images(first: 20) { nodes { url altText } }
      variants(first: 1) {
        nodes {
          id
          availableForSale
          price { amount currencyCode }
          compareAtPrice { amount currencyCode }
        }
      }
    }
    pageInfo { hasNextPage endCursor }
  }
}`

let lastGood: CommerceMap | null = null

/**
 * Shopify'daki yayınlanmış ürünlerin fiyat ve satış durumunu handle bazında okur.
 * Bağlantı yoksa null; geçici hatada son başarılı veri döner.
 */
export async function loadCommerce(options?: { fresh?: boolean }): Promise<CommerceMap | null> {
  if (!isShopifyConfigured()) return null

  try {
    const map: CommerceMap = {}
    let after: string | null = null

    do {
      const data: CatalogQueryResult = await storefrontFetch<CatalogQueryResult>(
        CATALOG_QUERY,
        { after },
        options?.fresh ? undefined : { revalidate: REVALIDATE_SECONDS },
      )

      for (const node of data.products.nodes) {
        const variant = node.variants.nodes[0]
        if (!variant) continue
        if (variant.price.currencyCode !== 'TRY') {
          throw new Error(`Expected TRY prices, got ${variant.price.currencyCode}`)
        }
        map[node.handle] = {
          productId: node.id,
          variantId: variant.id,
          priceTry: Number(variant.price.amount),
          compareAtTry: variant.compareAtPrice ? Number(variant.compareAtPrice.amount) : null,
          availableForSale: variant.availableForSale,
          descriptionTr: node.description.trim() || null,
          seoTitleTr: node.seo.title?.trim() || null,
          seoDescriptionTr: node.seo.description?.trim() || null,
          shareImage: node.featuredImage?.url ?? null,
          images: node.images.nodes.map((image) => ({
            url: image.url,
            altText: image.altText?.trim() || null,
          })),
        }
      }

      after = data.products.pageInfo.hasNextPage ? data.products.pageInfo.endCursor : null
    } while (after)

    lastGood = map
    return map
  } catch (error) {
    console.error('[shopify] katalog okunamadı:', error instanceof Error ? error.message : error)
    return lastGood
  }
}

/** Statik içerik + Shopify ticari verisi. */
export async function loadMergedCatalog(): Promise<Product[]> {
  return applyCommerce(await loadCommerce())
}
