import type { Lang } from '@/lib/i18n/types'
import {
  FLAT_SHIPPING,
  FREE_SHIPPING_THRESHOLD,
  copy,
  visibleProducts,
  type Product,
} from '@/lib/products'
import { PRODUCTS_PAGE_SEO, localizedPath, productSeo } from '@/lib/seo'
import { absoluteUrl, seller, siteConfig } from '@/lib/site'

type JsonLdProps = {
  data: Record<string, unknown> | Array<Record<string, unknown>>
}

/** JSON-LD script etiketi basar. */
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}

/** Ana sayfa Organization + WebSite şeması. */
export function HomeJsonLd() {
  return (
    <JsonLd
      data={[
        {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: seller.brand,
          legalName: seller.legalName,
          url: siteConfig.url,
          logo: absoluteUrl('/icon.svg'),
          description: siteConfig.descriptions.en,
          telephone: seller.phoneDisplay,
          email: seller.emails.hello,
          address: {
            '@type': 'PostalAddress',
            addressLocality: seller.city,
            addressRegion: seller.province,
            addressCountry: 'TR',
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: siteConfig.name,
          url: siteConfig.url,
          inLanguage: ['tr', 'en', 'de', 'ru'],
        },
      ]}
    />
  )
}

/** Kargo ücreti ve iade koşulu — /legal/shipping sayfasıyla aynı olmalı. */
function offerPolicies(priceTry: number) {
  const shippingRate = priceTry >= FREE_SHIPPING_THRESHOLD.try ? 0 : FLAT_SHIPPING.try
  return {
    shippingDetails: {
      '@type': 'OfferShippingDetails',
      shippingRate: { '@type': 'MonetaryAmount', value: shippingRate, currency: 'TRY' },
      shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'TR' },
    },
    hasMerchantReturnPolicy: {
      '@type': 'MerchantReturnPolicy',
      applicableCountry: 'TR',
      returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
      merchantReturnDays: 14,
      returnMethod: 'https://schema.org/ReturnByMail',
      merchantReturnLink: absoluteUrl('/legal/shipping'),
    },
  }
}

/**
 * Ürün detay Product + Breadcrumb şeması.
 * Doğrulanabilir müşteri yorumu olmadan aggregateRating eklenmez (Google kuralı).
 */
export function ProductJsonLd({ product, lang }: { product: Product; lang: Lang }) {
  const variant = product.variants[0]
  const url = absoluteUrl(localizedPath(`/products/${product.handle}`, lang))
  const name = copy(product.title, lang)

  return (
    <JsonLd
      data={[
        {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: `Vitaself ${name}`,
          description: productSeo(product, lang).description,
          image: product.images.map((image) => absoluteUrl(image.url)),
          sku: product.handle,
          category: copy(product.category, lang),
          brand: { '@type': 'Brand', name: product.vendor },
          offers: {
            '@type': 'Offer',
            url,
            priceCurrency: 'TRY',
            price: variant.price.try,
            itemCondition: 'https://schema.org/NewCondition',
            availability: variant.availableForSale
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
            seller: { '@type': 'Organization', name: seller.brand },
            ...offerPolicies(variant.price.try),
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: PRODUCTS_PAGE_SEO[lang].title,
              item: absoluteUrl(localizedPath('/products', lang)),
            },
            { '@type': 'ListItem', position: 2, name, item: url },
          ],
        },
      ]}
    />
  )
}

/** Koleksiyon sayfası ItemList şeması. */
export function CollectionJsonLd({ lang }: { lang: Lang }) {
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: PRODUCTS_PAGE_SEO[lang].title,
        url: absoluteUrl(localizedPath('/products', lang)),
        inLanguage: lang,
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: visibleProducts.map((product, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            url: absoluteUrl(localizedPath(`/products/${product.handle}`, lang)),
            name: copy(product.title, lang),
          })),
        },
      }}
    />
  )
}
