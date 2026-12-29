import { products as staticProducts, type Product } from '@/lib/products'

/** Shopify'dan gelen ticari veri: fiyat, satışa uygunluk ve gerçek ID'ler. */
export type CommerceEntry = {
  productId: string
  variantId: string
  priceTry: number
  compareAtTry: number | null
  availableForSale: boolean
  /** Shopify'daki (Türkçe) açıklama; boşsa statik metin kullanılır. */
  descriptionTr: string | null
  seoTitleTr: string | null
  seoDescriptionTr: string | null
  shareImage: string | null
  /** Shopify'daki görseller, oradaki sırayla; ilki kapak görselidir. */
  images: Array<{ url: string; altText: string | null }>
}

export type CommerceMap = Record<string, CommerceEntry>

/**
 * Statik içeriğin (metin, çeviri) üzerine Shopify verisini (fiyat, stok, görsel) yazar.
 * `commerce` null ise Shopify okunamamış demektir ve statik katalog döner.
 * Shopify'da yayında olmayan ürün satışa kapalı gösterilir.
 */
export function applyCommerce(commerce: CommerceMap | null): Product[] {
  if (!commerce) return staticProducts

  return staticProducts.map((product) => {
    const live = commerce[product.handle]
    const [first, ...rest] = product.variants

    if (!live) {
      return {
        ...product,
        variants: product.variants.map((variant) => ({ ...variant, availableForSale: false })),
      }
    }

    // Shopify'da hiç görsel yoksa boş kutu yerine yalnızca yerel kapak görseli gösterilir.
    const images =
      live.images.length > 0
        ? live.images.map((image) => ({
            url: image.url,
            altText: image.altText ?? product.featuredImage.altText,
          }))
        : [product.featuredImage]

    return {
      ...product,
      id: live.productId,
      featuredImage: images[0],
      images,
      seo: { title: live.seoTitleTr, description: live.seoDescriptionTr },
      shareImage: live.shareImage,
      description: live.descriptionTr
        ? { ...product.description, tr: live.descriptionTr }
        : product.description,
      variants: [
        {
          ...first,
          id: live.variantId,
          availableForSale: live.availableForSale,
          price: { ...first.price, try: live.priceTry },
          compareAtPrice:
            live.compareAtTry !== null && live.compareAtTry > live.priceTry
              ? { usd: first.compareAtPrice?.usd ?? first.price.usd, try: live.compareAtTry }
              : null,
        },
        ...rest,
      ],
    }
  })
}
