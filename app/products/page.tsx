import type { Metadata } from 'next'
import { DocumentLang } from '@/components/document-lang'
import { CollectionJsonLd } from '@/components/seo/json-ld'
import { ProductGrid } from '@/components/shop/product-grid'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { PRODUCTS_PAGE_SEO, pageMetadata, requestLang } from '@/lib/seo'
import { absoluteUrl } from '@/lib/site'

/** Ürün listesi metadata'sı — aktif dilde. */
export async function generateMetadata(): Promise<Metadata> {
  const lang = await requestLang()
  return pageMetadata({
    ...PRODUCTS_PAGE_SEO[lang],
    lang,
    path: '/products',
    image: { url: absoluteUrl('/images/hero-product.png'), alt: 'Vitaself' },
  })
}

/** Ürünler / koleksiyon sayfası. */
export default async function ProductsPage() {
  return (
    <>
      <CollectionJsonLd lang={await requestLang()} />
      <DocumentLang
        titles={{
          tr: `${PRODUCTS_PAGE_SEO.tr.title} — Vitaself`,
          en: `${PRODUCTS_PAGE_SEO.en.title} — Vitaself`,
          de: `${PRODUCTS_PAGE_SEO.de.title} — Vitaself`,
          ru: `${PRODUCTS_PAGE_SEO.ru.title} — Vitaself`,
        }}
        descriptions={{
          tr: PRODUCTS_PAGE_SEO.tr.description,
          en: PRODUCTS_PAGE_SEO.en.description,
          de: PRODUCTS_PAGE_SEO.de.description,
          ru: PRODUCTS_PAGE_SEO.ru.description,
        }}
      />
      <SiteHeader />
      <main>
        <ProductGrid />
      </main>
      <SiteFooter />
    </>
  )
}
