import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { DocumentLang } from '@/components/document-lang'
import { PdpBackLink } from '@/components/pdp/pdp-back-link'
import { ProductGallery } from '@/components/pdp/product-gallery'
import { ProductPurchase } from '@/components/pdp/product-purchase'
import { RelatedProducts } from '@/components/pdp/related-products'
import { ProductJsonLd } from '@/components/seo/json-ld'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { getCatalogProduct, getStaticProductHandles } from '@/lib/catalog'
import { LANGS } from '@/lib/i18n/config'
import type { Lang } from '@/lib/i18n/types'
import { copy } from '@/lib/products'
import { pageMetadata, productSeo, requestLang } from '@/lib/seo'
import { absoluteUrl } from '@/lib/site'

type ProductPageProps = {
  params: Promise<{ handle: string }>
}

/** Her dil için değer üretir. */
function forEachLang(build: (lang: Lang) => string): Record<Lang, string> {
  return Object.fromEntries(LANGS.map((lang) => [lang, build(lang)])) as Record<Lang, string>
}

/** Statik PDP route parametrelerini üretir. */
export function generateStaticParams() {
  return getStaticProductHandles().map((handle) => ({ handle }))
}

/** Ürün detay metadata’sını handle’a göre üretir. */
export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { handle } = await params
  const product = await getCatalogProduct(handle)
  if (!product) {
    return { title: 'Ürün bulunamadı', robots: { index: false } }
  }

  const lang = await requestLang()

  return pageMetadata({
    ...productSeo(product, lang),
    lang,
    path: `/products/${product.handle}`,
    image: {
      url: product.shareImage ?? absoluteUrl(product.featuredImage.url),
      alt: copy(product.title, lang),
    },
  })
}

/** Ürün detay sayfası — galeri, satın alma, related. */
export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { handle } = await params
  const product = await getCatalogProduct(handle)

  if (!product) {
    notFound()
  }

  return (
    <>
      <ProductJsonLd product={product} lang={await requestLang()} />
      <DocumentLang
        titles={forEachLang((item) => `${productSeo(product, item).title} — Vitaself`)}
        descriptions={forEachLang((item) => productSeo(product, item).description)}
      />
      <SiteHeader />
      <main>
        <PdpBackLink />
        <section
          aria-label={product.title.en}
          className="px-6 pt-8 pb-20 md:px-10 md:pt-10 md:pb-28"
        >
          <div className="mx-auto grid w-full max-w-6xl gap-14 lg:grid-cols-2 lg:items-start lg:gap-20">
            <ProductGallery product={product} />
            <ProductPurchase product={product} />
          </div>
        </section>
        <RelatedProducts product={product} />
      </main>
      <SiteFooter />
    </>
  )
}
