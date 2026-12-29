'use client'

import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { applyCommerce, type CommerceMap } from '@/lib/commerce'
import { filterVisibleProducts, products as staticProducts, type Product } from '@/lib/products'

type CatalogContextValue = {
  /** Tüm katalog (Shopify fiyat/stok bilgisi işlenmiş). */
  products: Product[]
  /** Vitrinde görünen ürünler. */
  visible: Product[]
  /** Shopify Storefront bağlantısı tanımlı mı? */
  shopify: boolean
}

const CatalogContext = createContext<CatalogContextValue>({
  products: staticProducts,
  visible: filterVisibleProducts(staticProducts),
  shopify: false,
})

type CatalogProviderProps = {
  children: ReactNode
  commerce: CommerceMap | null
  shopify: boolean
}

/** Sunucuda okunan Shopify verisini istemci bileşenlerine taşır. */
export function CatalogProvider({ children, commerce, shopify }: CatalogProviderProps) {
  const value = useMemo<CatalogContextValue>(() => {
    const products = applyCommerce(commerce)
    return { products, visible: filterVisibleProducts(products), shopify }
  }, [commerce, shopify])

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

/** Güncel katalog hook'u. */
export function useCatalog() {
  return useContext(CatalogContext)
}
