'use client'

import { Section } from '@/components/reveal'
import { ProductCard } from '@/components/shop/product-card'
import { useCatalog } from '@/lib/catalog-context'
import { useLanguage } from '@/lib/i18n'

/** Ürünler sayfası grid bölümü — mobil 2 sütun, desktop 3 sütun. */
export function ProductGrid() {
  const { d } = useLanguage()
  const { visible } = useCatalog()

  return (
    <Section id="formulas" className="bg-ivory pt-44 md:pt-48 lg:pt-52" label={d.shop.title}>
      <ul className="grid grid-cols-2 items-stretch gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-10">
        {visible.map((product, index) => (
          <li key={product.id} className="h-full">
            <ProductCard product={product} index={index} />
          </li>
        ))}
      </ul>
    </Section>
  )
}
