import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { LANG_COOKIE, LANGS, resolveLang } from '@/lib/i18n/config'
import type { Lang } from '@/lib/i18n/types'
import { copy, type Product } from '@/lib/products'
import { absoluteUrl, siteConfig } from '@/lib/site'

type SeoText = { title: string; description: string }

/**
 * Arama sonucu metinleri. Yalnızca ambalajın ön yüzündeki bilgiler kullanılır;
 * takviye edici gıdada izin gerektiren sağlık beyanları bilerek eklenmez.
 * Türkçe metin Shopify'daki "Arama motoru listesi" alanından değiştirilebilir.
 */
const PRODUCT_SEO: Record<string, { tr: SeoText; en: SeoText }> = {
  magnesium: {
    tr: {
      title: 'Magnezyum Kompleks 200 mg – 60 Kapsül',
      description:
        'Sitrat, malat ve bisglisinat formlarında 200 mg elemental magnezyum ile B6 vitamini (P5P). 60 kapsül, takviye edici gıda. Vitaself’ten online sipariş verin.',
    },
    en: {
      title: 'Magnesium Complex 200 mg – 60 Capsules',
      description:
        '200 mg elemental magnesium as citrate, malate and bisglycinate, with vitamin B6 (P5P). 60 capsules, food supplement. Order online from Vitaself.',
    },
  },
  'omega-3': {
    tr: {
      title: 'Omega-3 Balık Yağı 360 mg EPA, 240 mg DHA',
      description:
        '360 mg EPA ve 240 mg DHA içeren omega-3 balık yağı. 100 yumuşak kapsül, takviye edici gıda. Vitaself’ten online sipariş verin.',
    },
    en: {
      title: 'Omega-3 Fish Oil 360 mg EPA, 240 mg DHA',
      description:
        'Omega-3 fish oil with 360 mg EPA and 240 mg DHA. 100 softgels, food supplement. Order online from Vitaself.',
    },
  },
  'multivitamin-men': {
    tr: {
      title: 'Erkekler için Multivitamin – 60 Tablet',
      description:
        'Erkekler için 12 vitamin ve 8 mineral içeren multivitamin mineral. 60 tablet, takviye edici gıda. Vitaself’ten online sipariş verin.',
    },
    en: {
      title: 'Multivitamin for Men – 60 Tablets',
      description:
        'Multivitamin and mineral for men with 12 vitamins and 8 minerals. 60 tablets, food supplement. Order online from Vitaself.',
    },
  },
  'multivitamin-women': {
    tr: {
      title: 'Kadınlar için Multivitamin – 60 Tablet',
      description:
        'Kadınlar için 12 vitamin ve 8 mineral içeren multivitamin mineral. 60 tablet, takviye edici gıda. Vitaself’ten online sipariş verin.',
    },
    en: {
      title: 'Multivitamin for Women – 60 Tablets',
      description:
        'Multivitamin and mineral for women with 12 vitamins and 8 minerals. 60 tablets, food supplement. Order online from Vitaself.',
    },
  },
  'glucosamine-complex': {
    tr: {
      title: 'Glukozamin Kondroitin MSM – 90 Tablet',
      description:
        'Glukozamin, kondroitin ve MSM ile Tip II kolajen, hyaluronik asit ve kurkumin bir arada. 90 tablet, takviye edici gıda. Vitaself’ten online sipariş verin.',
    },
    en: {
      title: 'Glucosamine Chondroitin MSM – 90 Tablets',
      description:
        'Glucosamine, chondroitin and MSM with type II collagen, hyaluronic acid and curcumin. 90 tablets, food supplement. Order online from Vitaself.',
    },
  },
  'vitamin-d3-k2': {
    tr: {
      title: 'Vitamin D3 K2 Damla 1000 IU – 20 ml',
      description:
        'Damla formunda 1000 IU (25 µg) D3 ve 11 µg K2 vitamini. Organik zeytinyağı bazlı, koruyucu ve BHA içermez. 20 ml, 400 damla, takviye edici gıda.',
    },
    en: {
      title: 'Vitamin D3 K2 Drops 1000 IU – 20 ml',
      description:
        'Drops with 1000 IU (25 µg) vitamin D3 and 11 µg vitamin K2 in organic olive oil. No preservatives, no BHA. 20 ml, 400 drops, food supplement.',
    },
  },
  'ginkgo-biloba': {
    tr: {
      title: 'Ginkgo Biloba 240 mg – 90 Kapsül',
      description:
        '240 mg ginkgo biloba yaprağı ekstresi. 90 kapsül, takviye edici gıda. Vitaself’ten online sipariş verin.',
    },
    en: {
      title: 'Ginkgo Biloba 240 mg – 90 Capsules',
      description:
        '240 mg ginkgo biloba leaf extract. 90 capsules, food supplement. Order online from Vitaself.',
    },
  },
  'black-cumin-seed-oil': {
    tr: {
      title: 'Çörek Otu Yağı 1000 mg – 90 Kapsül',
      description:
        '1000 mg çörek otu (Nigella sativa) yağı. 90 yumuşak kapsül, takviye edici gıda. Vitaself’ten online sipariş verin.',
    },
    en: {
      title: 'Black Cumin Seed Oil 1000 mg – 90 Softgels',
      description:
        '1000 mg black cumin (Nigella sativa) seed oil. 90 softgels, food supplement. Order online from Vitaself.',
    },
  },
  'iron-c': {
    tr: {
      title: 'Demir 17 mg + C Vitamini 500 mg – 60 Kapsül',
      description:
        'Demir-C: 17 mg elemental demir ve 500 mg C vitamini. Glutensiz ve şekersiz, 60 kapsül, takviye edici gıda. Vitaself’ten online sipariş verin.',
    },
    en: {
      title: 'Iron 17 mg + Vitamin C 500 mg – 60 Capsules',
      description:
        'Iron-C: 17 mg elemental iron and 500 mg vitamin C. Gluten-free and sugar-free, 60 capsules, food supplement. Order online from Vitaself.',
    },
  },
}

export const PRODUCTS_PAGE_SEO: Record<Lang, SeoText> = {
  tr: {
    title: 'Vitamin, Mineral ve Takviyeler',
    description:
      'Vitaself takviye edici gıdalar: magnezyum, omega-3, multivitamin, D3 K2 damla, glukozamin, ginkgo biloba, çörek otu yağı ve demir. Online sipariş verin.',
  },
  en: {
    title: 'Vitamins, Minerals & Supplements',
    description:
      'Vitaself food supplements: magnesium, omega-3, multivitamins, D3 K2 drops, glucosamine, ginkgo biloba, black cumin seed oil and iron. Order online.',
  },
  de: {
    title: 'Vitamine, Mineralstoffe & Nahrungsergänzung',
    description:
      'Vitaself Nahrungsergänzungsmittel: Magnesium, Omega-3, Multivitamine, D3 K2 Tropfen, Glucosamin, Ginkgo biloba, Schwarzkümmelöl und Eisen.',
  },
  ru: {
    title: 'Витамины, минералы и добавки',
    description:
      'Пищевые добавки Vitaself: магний, омега-3, мультивитамины, капли D3 K2, глюкозамин, гинкго билоба, масло чёрного тмина и железо.',
  },
}

/** İsteğin dili: /en gibi URL öneki veya dil çerezi; yoksa Türkçe (arama motorları dahil). */
export async function requestLang(): Promise<Lang> {
  return resolveLang((await cookies()).get(LANG_COOKIE)?.value)
}

/** Türkçe öneksiz, diğer diller /en, /de, /ru önekiyle. */
export function localizedPath(path: string, lang: Lang): string {
  return lang === 'tr' ? path : `/${lang}${path}`
}

/** hreflang eşlemesi. */
export function languageAlternates(path: string): Record<string, string> {
  return {
    ...Object.fromEntries(LANGS.map((lang) => [lang, absoluteUrl(localizedPath(path, lang))])),
    'x-default': absoluteUrl(path),
  }
}

/** Ürünün arama sonucu başlık ve açıklaması. */
export function productSeo(product: Product, lang: Lang): SeoText {
  const preset = PRODUCT_SEO[product.handle]
  const base =
    (lang === 'tr' || lang === 'en' ? preset?.[lang] : undefined) ?? {
      title: copy(product.title, lang),
      description: copy(product.description, lang),
    }
  if (lang !== 'tr') return base

  return {
    title: product.seo?.title || base.title,
    description: product.seo?.description || base.description,
  }
}

type PageMetadataInput = SeoText & {
  lang: Lang
  path: string
  image: { url: string; alt: string }
}

/** Başlık, açıklama, canonical, hreflang ve paylaşım kartını tek yerden üretir. */
export function pageMetadata({ lang, path, title, description, image }: PageMetadataInput): Metadata {
  const url = absoluteUrl(localizedPath(path, lang))
  const shareTitle = `${title} — ${siteConfig.name}`

  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      type: 'website',
      siteName: siteConfig.name,
      locale: siteConfig.locales[lang],
      title: shareTitle,
      description,
      url,
      images: [image],
    },
    twitter: { card: 'summary_large_image', title: shareTitle, description, images: [image.url] },
  }
}
