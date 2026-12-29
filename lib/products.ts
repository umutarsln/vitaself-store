/**
 * Shopify-shaped product catalog.
 *
 * Field names intentionally mirror the Storefront API so this module can later be
 * replaced by a `getProduct(handle)` call without touching any UI component.
 */

export type Money = { usd: number; try: number }

/** Dil bazlı kısa metin (de/ru opsiyonel, yoksa EN). */
export type LocaleCopy = { en: string; tr: string; de?: string; ru?: string }

/** Sayısal doz etiketini dört dile aynı şekilde kopyalar (mg / IU evrenseldir). */
function doseLabel(value: string): LocaleCopy {
  return { en: value, tr: value, de: value, ru: value }
}

/** PDP açıklama maddesi için dört dilli kısa metin üretir. */
function purpose(en: string, tr: string, de: string, ru: string): LocaleCopy {
  return { en, tr, de, ru }
}

export type ProductVariant = {
  id: string
  title: string
  price: Money
  compareAtPrice: Money | null
  availableForSale: boolean
}

/** Formüldeki tek aktif — PDP ve içerik listelerinde kısa açıklama satırı. */
export type FormulaActive = {
  name: LocaleCopy
  dose: LocaleCopy
  note: LocaleCopy
}

export type Product = {
  id: string
  handle: string
  vendor: string
  title: LocaleCopy
  subtitle: LocaleCopy
  description: LocaleCopy
  badge?: LocaleCopy
  category: LocaleCopy
  /** PDP açıklamasında ürünün ana odağı — 2-3 kısa madde. */
  focus: LocaleCopy[]
  highlights: LocaleCopy[]
  /** Formül aktifleri; varsa PDP’de kısa açıklayıcı satırlar olarak gösterilir. */
  composition?: FormulaActive[]
  activesCount: number
  featuredImage: { url: string; altText: string }
  images: { url: string; altText: string }[]
  rating: { value: number; count: number }
  servingsPerContainer: number
  variants: ProductVariant[]
  /** Shopify'da girilen Türkçe arama motoru başlığı ve açıklaması. */
  seo?: { title: string | null; description: string | null }
  /** Sosyal paylaşımlar için küçültülmüş JPG (Shopify CDN). */
  shareImage?: string | null
  /** PDP “frequently bought together” / stack önerileri. */
  stackWith: string[]
  /** Tek tıkla eklenebilir cross-sell add-on’ları (neden metniyle). */
  crossSells: { handle: string; reason: LocaleCopy }[]
  relatedHandles: string[]
}

/** Verilen dil için yerelleştirilmiş metni döndürür. */
export function copy(text: LocaleCopy, lang: 'en' | 'tr' | 'de' | 'ru'): string {
  if (lang === 'tr') return text.tr
  if (lang === 'de') return text.de ?? text.en
  if (lang === 'ru') return text.ru ?? text.en
  return text.en
}

/** Günlük birim fiyatı hesaplar. */
export function perDayPrice(price: Money, servings: number): Money {
  return {
    usd: Math.round((price.usd / servings) * 100) / 100,
    try: Math.round((price.try / servings) * 100) / 100,
  }
}

/** Para birimini miktarla çarpar. */
export function multiplyMoney(price: Money, quantity: number): Money {
  return {
    usd: Math.round(price.usd * quantity * 100) / 100,
    try: Math.round(price.try * quantity),
  }
}

/** İki Money değerini toplar. */
export function addMoney(a: Money, b: Money): Money {
  return { usd: a.usd + b.usd, try: a.try + b.try }
}

/** Yüzde indirim uygular (görünen stack tasarrufu için). */
export function discountMoney(price: Money, percent: number): Money {
  const factor = (100 - percent) / 100
  return {
    usd: Math.round(price.usd * factor * 100) / 100,
    try: Math.round(price.try * factor),
  }
}

export const dailyFoundation: Product = {
  id: 'gid://shopify/Product/1',
  handle: 'daily-foundation',
  vendor: 'Vitaself',
  title: { en: 'Daily Foundation', tr: 'Günlük Temel', de: 'Daily Foundation', ru: 'Ежедневная основа' },
  subtitle: {
    en: '32 actives. One serving. Full transparency.',
    tr: '32 aktif. Tek servis. Tam şeffaflık.',
    de: '32 Wirkstoffe. Eine Portion. Volle Transparenz.',
    ru: '32 активных компонента. Одна порция. Полная прозрачность.',
  },
  description: {
    en: 'Vitamins, minerals, and adaptogens at doses that reflect published research — not the minimum required to print an ingredient on a label.',
    tr: 'Vitaminler, mineraller ve adaptojenler; etiketde görünmek için gereken en düşük miktarda değil, yayımlanmış araştırmalardaki dozlarda.',
    de: 'Vitamine, Mineralstoffe und Adaptogene in Dosierungen, die publizierte Studien widerspiegeln — nicht das Minimum, um einen Inhaltsstoff auf dem Etikett zu nennen.',
    ru: 'Витамины, минералы и адаптогены в дозировках, основанных на опубликованных исследованиях — а не в минимальных количествах для указания на этикетке.',
  },
  badge: { en: 'Best seller', tr: 'Çok satan', de: 'Bestseller', ru: 'Хит продаж' },
  category: { en: 'Daily essentials', tr: 'Günlük temel', de: 'Tägliche Essentials', ru: 'Ежедневные основы' },
  focus: [
    purpose(
      'Covers daily vitamin and mineral gaps',
      'Günlük vitamin ve mineral açığını kapatır',
      'Schließt tägliche Vitamin- und Mineralstofflücken',
      'Закрывает суточные пробелы в витаминах и минералах',
    ),
    purpose(
      'Supports energy and immune baseline',
      'Enerji ve bağışıklık temelini destekler',
      'Unterstützt Energie und Immunbasis',
      'Поддерживает энергию и иммунный базис',
    ),
    purpose(
      'Adaptogen support under daily stress',
      'Günlük stres yükünde adaptojen desteği',
      'Adaptogen-Unterstützung bei Alltagsstress',
      'Адаптогенная поддержка при повседневном стрессе',
    ),
  ],
  highlights: [
    {
      en: 'Clinical doses printed in mg',
      tr: 'Klinik dozlar mg olarak yazılı',
      de: 'Klinische Dosierungen in mg angegeben',
      ru: 'Клинические дозы указаны в мг',
    },
    {
      en: 'Methylated B-vitamins',
      tr: 'Metillenmiş B vitaminleri',
      de: 'Methylierte B-Vitamine',
      ru: 'Метилированные витамины группы B',
    },
    {
      en: 'Third-party tested every batch',
      tr: 'Her parti bağımsız test',
      de: 'Jede Charge unabhängig geprüft',
      ru: 'Каждая партия проходит независимую проверку',
    },
    {
      en: 'No proprietary blends',
      tr: 'Gizli karışım yok',
      de: 'Keine proprietären Mischungen',
      ru: 'Без проприетарных смесей',
    },
  ],
  activesCount: 32,
  featuredImage: {
    url: '/images/product-packshot.png',
    altText: 'Vitaself Daily Foundation bottle on an ivory background',
  },
  images: [
    { url: '/images/product-packshot.png', altText: 'Vitaself Daily Foundation bottle' },
    { url: '/images/capsules-macro.png', altText: 'Three Vitaself capsules photographed in macro' },
    { url: '/images/ingredient-macro.png', altText: 'Raw Vitaself ingredients in glass dishes' },
    { url: '/images/hero-product.png', altText: 'Daily Foundation bottle in afternoon light' },
  ],
  rating: { value: 4.9, count: 3412 },
  servingsPerContainer: 30,
  variants: [
    {
      id: 'gid://shopify/ProductVariant/12',
      title: 'Default',
      price: { usd: 68, try: 1860 },
      compareAtPrice: null,
      availableForSale: true,
    },
  ],
  stackWith: ['sleep-depth', 'algal-omega'],
  crossSells: [
    {
      handle: 'sleep-depth',
      reason: {
        en: 'Close the day with non-melatonin recovery.',
        tr: 'Günü melatonin olmadan toparlanma ile kapatın.',
        de: 'Beenden Sie den Tag mit erholsamer Regeneration — ohne Melatonin.',
        ru: 'Завершите день восстановлением без мелатонина.',
      },
    },
    {
      handle: 'algal-omega',
      reason: {
        en: 'Add algal DHA/EPA for cognition and vision.',
        tr: 'Biliş ve görme için algal DHA/EPA ekleyin.',
        de: 'Ergänzen Sie mit algenbasiertem DHA/EPA für Kognition und Sehkraft.',
        ru: 'Добавьте водорослевые DHA/EPA для когнитивных функций и зрения.',
      },
    },
  ],
  relatedHandles: ['sleep-depth', 'algal-omega', 'essentials-trio'],
}

export const sleepDepth: Product = {
  id: 'gid://shopify/Product/2',
  handle: 'sleep-depth',
  vendor: 'Vitaself',
  title: { en: 'Sleep Depth', tr: 'Uyku Derinliği', de: 'Sleep Depth', ru: 'Глубина сна' },
  subtitle: {
    en: 'Magnesium, L-theanine, and apigenin — without melatonin fog.',
    tr: 'Magnezyum, L-teanin ve apigenin — melatonin sisi olmadan.',
    de: 'Magnesium, L-Theanin und Apigenin — ohne Melatonin-Nebel.',
    ru: 'Магний, L-теанин и апigenin — без «тумана» от мелатонина.',
  },
  description: {
    en: 'A night formula built for restorative sleep architecture. Non-habit forming actives at research-backed doses, taken sixty minutes before lights out.',
    tr: 'Onarıcı uyku mimarisi için tasarlanmış gece formülü. Araştırma dozlarında, bağımlılık yapmayan aktifler; ışıklar kapanmadan altmış dakika önce.',
    de: 'Eine Nachtformel für erholsame Schlafarchitektur. Nicht gewohnheitsbildende Wirkstoffe in forschungsbasierten Dosierungen, sechzig Minuten vor dem Licht aus.',
    ru: 'Ночная формула для восстановительной архитектуры сна. Не вызывающие привыкания активные компоненты в дозах, подтверждённых исследованиями; принимать за 60 минут до сна.',
  },
  badge: { en: 'New', tr: 'Yeni', de: 'Neu', ru: 'Новинка' },
  category: { en: 'Recovery', tr: 'Toparlanma', de: 'Regeneration', ru: 'Восстановление' },
  focus: [
    purpose(
      'Restorative sleep without melatonin fog',
      'Melatonin sisi olmadan onarıcı uyku',
      'Erholsamer Schlaf ohne Melatonin-Nebel',
      'Восстановительный сон без «тумана» от мелатонина',
    ),
    purpose(
      'Evening calm and easier wind-down',
      'Akşam sakinliği ve uykuya geçiş',
      'Abendliche Ruhe und leichteres Abschalten',
      'Вечернее спокойствие и более лёгкое засыпание',
    ),
    purpose(
      'Clearer mornings, not next-day grogginess',
      'Ertesi sabah netlik, sersemlik değil',
      'Klarer Morgen statt Müdigkeit am nächsten Tag',
      'Ясное утро, а не вялость на следующий день',
    ),
  ],
  highlights: [
    {
      en: '200 mg magnesium bisglycinate',
      tr: '200 mg magnezyum bisglisinat',
      de: '200 mg Magnesiumbisglycinat',
      ru: '200 мг бисглицината магния',
    },
    {
      en: '200 mg L-theanine',
      tr: '200 mg L-teanin',
      de: '200 mg L-Theanin',
      ru: '200 мг L-теанина',
    },
    {
      en: 'No melatonin, no next-day fog',
      tr: 'Melatonin yok, ertesi gün sisi yok',
      de: 'Kein Melatonin, kein Nebel am nächsten Tag',
      ru: 'Без мелатонина, без «тумана» на следующий день',
    },
    {
      en: 'Taken 60 minutes before bed',
      tr: 'Yatmadan 60 dakika önce',
      de: '60 Minuten vor dem Schlafengehen',
      ru: 'За 60 минут до сна',
    },
  ],
  activesCount: 6,
  featuredImage: {
    url: '/images/lifestyle-morning.png',
    altText: 'Quiet morning light suggesting deep overnight recovery',
  },
  images: [
    { url: '/images/lifestyle-morning.png', altText: 'Soft morning light after restorative sleep' },
    { url: '/images/capsules-macro.png', altText: 'Sleep Depth capsules in macro' },
    { url: '/images/ingredient-macro.png', altText: 'Botanical sleep actives in glass dishes' },
  ],
  rating: { value: 4.8, count: 986 },
  servingsPerContainer: 30,
  variants: [
    {
      id: 'gid://shopify/ProductVariant/22',
      title: 'Default',
      price: { usd: 52, try: 1420 },
      compareAtPrice: null,
      availableForSale: true,
    },
  ],
  stackWith: ['daily-foundation', 'algal-omega'],
  crossSells: [
    {
      handle: 'daily-foundation',
      reason: {
        en: 'Anchor the morning with the full daily formula.',
        tr: 'Sabahı tam günlük formülle sabitleyin.',
        de: 'Verankern Sie den Morgen mit der vollständigen Tagesformel.',
        ru: 'Начните утро с полной дневной формулы.',
      },
    },
    {
      handle: 'algal-omega',
      reason: {
        en: 'Support cellular recovery with clean omega-3.',
        tr: 'Hücresel toparlanmayı temiz omega-3 ile destekleyin.',
        de: 'Unterstützen Sie die zelluläre Regeneration mit reinem Omega-3.',
        ru: 'Поддержите клеточное восстановление чистым омега-3.',
      },
    },
  ],
  relatedHandles: ['daily-foundation', 'algal-omega', 'essentials-trio'],
}

export const algalOmega: Product = {
  id: 'gid://shopify/Product/3',
  handle: 'algal-omega',
  vendor: 'Vitaself',
  title: { en: 'Algal Omega', tr: 'Algal Omega', de: 'Algal Omega', ru: 'Algal Omega' },
  subtitle: {
    en: 'Plant-based DHA & EPA. No fish. No aftertaste.',
    tr: 'Bitkisel DHA ve EPA. Balık yok. Tat yok.',
    de: 'Pflanzliches DHA & EPA. Kein Fisch. Kein Nachgeschmack.',
    ru: 'Растительные DHA и EPA. Без рыбы. Без послевкусия.',
  },
  description: {
    en: 'Algal-sourced omega-3 for cognition, vision, and cellular inflammation — without the marine supply chain. Third-party tested for oxidation and heavy metals.',
    tr: 'Biliş, görme ve hücresel inflamasyon için alg kaynaklı omega-3 — deniz ürünleri tedarik zinciri olmadan. Oksidasyon ve ağır metal için bağımsız test.',
    de: 'Algenbasiertes Omega-3 für Kognition, Sehkraft und zelluläre Entzündung — ohne die marine Lieferkette. Unabhängig auf Oxidation und Schwermetalle geprüft.',
    ru: 'Омега-3 из водорослей для когнитивных функций, зрения и клеточного воспаления — без морской цепочки поставок. Независимая проверка на окисление и тяжёлые металлы.',
  },
  category: {
    en: 'Cognitive support',
    tr: 'Bilişsel destek',
    de: 'Kognitive Unterstützung',
    ru: 'Когнитивная поддержка',
  },
  focus: [
    purpose(
      'Cognitive and vision support from DHA',
      'DHA ile biliş ve görme desteği',
      'Kognition und Sehkraft durch DHA',
      'Поддержка когнитивных функций и зрения за счёт DHA',
    ),
    purpose(
      'Heart and cell-membrane omega-3',
      'Kalp ve hücre zarı için omega-3',
      'Omega-3 für Herz und Zellmembranen',
      'Омега-3 для сердца и клеточных мембран',
    ),
    purpose(
      'Plant-based — no fish oil',
      'Bitkisel kaynak — balık yağı değil',
      'Pflanzlich — kein Fischöl',
      'Растительный источник — не рыбий жир',
    ),
  ],
  highlights: [
    {
      en: '500 mg DHA + 250 mg EPA',
      tr: '500 mg DHA + 250 mg EPA',
      de: '500 mg DHA + 250 mg EPA',
      ru: '500 мг DHA + 250 мг EPA',
    },
    {
      en: 'Algal, not fish oil',
      tr: 'Alg kaynaklı, balık yağı değil',
      de: 'Aus Algen, nicht Fischöl',
      ru: 'Из водорослей, не рыбий жир',
    },
    {
      en: 'Oxidation-tested every batch',
      tr: 'Her parti oksidasyon testi',
      de: 'Oxidationsprüfung jeder Charge',
      ru: 'Проверка на окисление каждой партии',
    },
    {
      en: 'Softgel, no aftertaste',
      tr: 'Yumuşak kapsül, sonradan tat yok',
      de: 'Weichkapsel, kein Nachgeschmack',
      ru: 'Мягкая капсула, без послевкусия',
    },
  ],
  activesCount: 2,
  featuredImage: {
    url: '/images/ingredient-macro.png',
    altText: 'Algal omega raw materials in laboratory glassware',
  },
  images: [
    { url: '/images/ingredient-macro.png', altText: 'Algal omega materials in glass dishes' },
    { url: '/images/science-lab.png', altText: 'Pharmaceutical lab formulating algal omega' },
    { url: '/images/capsules-macro.png', altText: 'Algal Omega softgels in macro' },
  ],
  rating: { value: 4.9, count: 1540 },
  servingsPerContainer: 30,
  variants: [
    {
      id: 'gid://shopify/ProductVariant/32',
      title: 'Default',
      price: { usd: 48, try: 1290 },
      compareAtPrice: null,
      availableForSale: true,
    },
  ],
  stackWith: ['daily-foundation', 'sleep-depth'],
  crossSells: [
    {
      handle: 'daily-foundation',
      reason: {
        en: 'Cover micronutrient gaps the omega alone cannot.',
        tr: 'Omega’nın tek başına kapatmadığı mikro besin boşluklarını doldurun.',
        de: 'Schließen Sie Mikronährstofflücken, die Omega-3 allein nicht deckt.',
        ru: 'Закройте пробелы в микроэлементах, которые омега-3 не покрывает.',
      },
    },
    {
      handle: 'sleep-depth',
      reason: {
        en: 'Protect overnight recovery alongside daytime focus.',
        tr: 'Gündüz odakla birlikte gece toparlanmasını koruyun.',
        de: 'Schützen Sie die nächtliche Regeneration neben der Tageskonzentration.',
        ru: 'Защитите ночное восстановление вместе с дневной концентрацией.',
      },
    },
  ],
  relatedHandles: ['daily-foundation', 'sleep-depth', 'essentials-trio'],
}

export const essentialsTrio: Product = {
  id: 'gid://shopify/Product/4',
  handle: 'essentials-trio',
  vendor: 'Vitaself',
  title: { en: 'Essentials Trio', tr: 'Temel Üçlü', de: 'Essentials Trio', ru: 'Базовый трио' },
  subtitle: {
    en: 'Daily Foundation + Sleep Depth + Algal Omega. One protocol.',
    tr: 'Günlük Temel + Uyku Derinliği + Algal Omega. Tek protokol.',
    de: 'Daily Foundation + Sleep Depth + Algal Omega. Ein Protokoll.',
    ru: 'Daily Foundation + Sleep Depth + Algal Omega. Один протокол.',
  },
  description: {
    en: 'The complete morning-to-night stack at a curated bundle price. Designed for people who want clinical coverage without juggling three separate orders.',
    tr: 'Sabahdan geceye tam protokol, özel set fiyatıyla. Klinik kapsamı üç ayrı sipariş yönetmeden isteyenler için.',
    de: 'Der komplette Stack von morgens bis nachts zum kuratierten Bundle-Preis. Für alle, die klinische Abdeckung wollen, ohne drei separate Bestellungen zu verwalten.',
    ru: 'Полный протокол от утра до вечера по специальной цене набора. Для тех, кто хочет клиническое покрытие без управления тремя отдельными заказами.',
  },
  badge: { en: 'Best value', tr: 'En avantajlı', de: 'Bestes Preis-Leistungs-Verhältnis', ru: 'Лучшее предложение' },
  category: { en: 'Bundles', tr: 'Setler', de: 'Bundles', ru: 'Наборы' },
  focus: [
    purpose(
      'Day, night, and omega in one protocol',
      'Gündüz, gece ve omega tek protokolde',
      'Tag, Nacht und Omega in einem Protokoll',
      'День, ночь и омега в одном протоколе',
    ),
    purpose(
      'Covers the daily foundational stack',
      'Günlük temel ihtiyacı tek rutinde toplar',
      'Deckt den täglichen Basis-Stack ab',
      'Закрывает ежедневный базовый стек',
    ),
    purpose(
      'One coordinated routine, one delivery',
      'Tek koordineli rutin, tek teslimat',
      'Eine abgestimmte Routine, eine Lieferung',
      'Одна согласованная рутина, одна доставка',
    ),
  ],
  highlights: [
    {
      en: 'All three core formulas',
      tr: 'Üç temel formül bir arada',
      de: 'Alle drei Kernformeln',
      ru: 'Все три основные формулы',
    },
    {
      en: '15% under separate pricing',
      tr: 'Ayrı alıma göre %15 avantaj',
      de: '15 % günstiger als Einzelkauf',
      ru: 'На 15 % выгоднее отдельной покупки',
    },
    {
      en: 'One coordinated protocol',
      tr: 'Tek koordineli protokol',
      de: 'Ein koordiniertes Protokoll',
      ru: 'Единый скоординированный протокол',
    },
    {
      en: 'Ships in one delivery',
      tr: 'Tek seferde teslim',
      de: 'Versand in einer Lieferung',
      ru: 'Доставка одним отправлением',
    },
  ],
  activesCount: 40,
  featuredImage: {
    url: '/images/hero-product.png',
    altText: 'Vitaself essentials collection styled as a complete protocol',
  },
  images: [
    { url: '/images/hero-product.png', altText: 'Essentials Trio hero composition' },
    { url: '/images/product-packshot.png', altText: 'Daily Foundation from the trio' },
    { url: '/images/lifestyle-morning.png', altText: 'Morning ritual with the essentials stack' },
    { url: '/images/science-lab.png', altText: 'Formulas developed in a GMP facility' },
  ],
  rating: { value: 5.0, count: 412 },
  servingsPerContainer: 30,
  variants: [
    {
      id: 'gid://shopify/ProductVariant/42',
      title: 'Default',
      price: { usd: 134, try: 3690 },
      compareAtPrice: { usd: 168, try: 4570 },
      availableForSale: true,
    },
  ],
  stackWith: [],
  crossSells: [
    {
      handle: 'daily-foundation',
      reason: {
        en: 'Prefer a single hero formula? Start with Daily Foundation alone.',
        tr: 'Tek bir ana formül mü? Günlük Temel ile başlayın.',
        de: 'Lieber eine einzelne Hauptformel? Starten Sie mit Daily Foundation allein.',
        ru: 'Предпочитаете одну основную формулу? Начните с Daily Foundation.',
      },
    },
  ],
  relatedHandles: ['daily-foundation', 'sleep-depth', 'algal-omega'],
}

export const magnesium: Product = {
  id: 'gid://shopify/Product/5',
  handle: 'magnesium',
  vendor: 'Vitaself',
  title: {
    en: 'Magnesium Complex',
    tr: 'Magnezyum Kompleks',
    de: 'Magnesium Komplex',
    ru: 'Магний Комплекс',
  },
  subtitle: {
    en: 'Citrate for energy, malate for muscles, bisglycinate for sleep. 200 mg elemental + B6 (P5P).',
    tr: 'Sitrat enerji, malat kas, bisglisinat uyku. 200 mg elemental magnezyum + B6 (P5P).',
    de: 'Citrat für Energie, Malat für Muskeln, Bisglycinat für Schlaf. 200 mg elementar + B6 (P5P).',
    ru: 'Цитрат для энергии, малат для мышц, бисглицинат для сна. 200 мг элементарного + B6 (P5P).',
  },
  description: {
    en: 'A triple-form magnesium complex (citrate, malate, bisglycinate) providing 200 mg elemental magnesium, with bioactive Vitamin B6 (P5P) for absorption and nerve support — without the digestive upset common to cheaper magnesium oxide.',
    tr: 'Sitrat, malat ve bisglisinat formlarını bir araya getiren magnezyum kompleksi; 200 mg elemental magnezyum ve emilimi destekleyen aktif Vitamin B6 (P5P) ile. Ucuz magnezyum oksitte sık görülen sindirim rahatsızlığı olmadan kas, sinir ve uyku desteği.',
    de: 'Ein Magnesiumkomplex aus Citrat, Malat und Bisglycinat mit 200 mg elementarem Magnesium sowie bioaktivem Vitamin B6 (P5P) — ohne die Verdauungsbeschwerden günstigeren Magnesiumoxids.',
    ru: 'Комплекс магния из цитрата, малата и бисглицината: 200 мг элементарного магния и биоактивный витамин B6 (P5P) — без расстройства пищеварения, характерного для оксида магния.',
  },
  badge: { en: 'New', tr: 'Yeni', de: 'Neu', ru: 'Новинка' },
  category: { en: 'Minerals', tr: 'Mineraller', de: 'Mineralstoffe', ru: 'Минералы' },
  focus: [
    purpose(
      'Muscle relaxation and recovery',
      'Kas gevşemesi ve toparlanma',
      'Muskelentspannung und Regeneration',
      'Расслабление мышц и восстановление',
    ),
    purpose(
      'Nerve signalling and energy metabolism',
      'Sinir iletimi ve enerji metabolizması',
      'Nervensignalgebung und Energiestoffwechsel',
      'Нервная передача и энергетический обмен',
    ),
    purpose(
      'Sleep quality and evening calm',
      'Uyku kalitesi ve akşam sakinliği',
      'Schlafqualität und abendliche Ruhe',
      'Качество сна и вечернее спокойствие',
    ),
  ],
  highlights: [
    {
      en: '200 mg elemental magnesium per serving',
      tr: 'Serviste 200 mg elemental magnezyum',
      de: '200 mg elementares Magnesium pro Portion',
      ru: '200 мг элементарного магния на порцию',
    },
    {
      en: 'Citrate · Malate · Bisglycinate forms',
      tr: 'Sitrat · Malat · Bisglisinat formları',
      de: 'Citrat · Malat · Bisglycinat',
      ru: 'Цитрат · Малат · Бисглицинат',
    },
    {
      en: 'With Vitamin B6 (P5P)',
      tr: 'Vitamin B6 (P5P) ile',
      de: 'Mit Vitamin B6 (P5P)',
      ru: 'С витамином B6 (P5P)',
    },
    {
      en: 'Supports muscle, nerve, and sleep quality',
      tr: 'Kas, sinir ve uyku kalitesini destekler',
      de: 'Unterstützt Muskeln, Nerven und Schlafqualität',
      ru: 'Поддерживает мышцы, нервную систему и качество сна',
    },
  ],
  composition: [
    {
      name: { en: 'Magnesium citrate', tr: 'Magnezyum sitrat', de: 'Magnesiumcitrat', ru: 'Цитрат магния' },
      dose: { en: 'Absorption', tr: 'Emilim', de: 'Aufnahme', ru: 'Усвоение' },
      note: {
        en: 'Highly absorbable. Supports muscle relaxation, energy, and regularity.',
        tr: 'Emilimi yüksektir. Kas gevşemesi, enerji ve bağırsak motilitesini destekler.',
        de: 'Hoch bioverfügbar. Unterstützt Muskelentspannung, Energie und die Verdauungsbewegung.',
        ru: 'Высокая биодоступность. Поддерживает расслабление мышц, энергию и моторику кишечника.',
      },
    },
    {
      name: { en: 'Magnesium malate', tr: 'Magnezyum malat', de: 'Magnesiummalat', ru: 'Малат магния' },
      dose: { en: 'Energy', tr: 'Enerji', de: 'Energie', ru: 'Энергия' },
      note: {
        en: 'Bound to malic acid. Suited to daytime use for cellular energy and muscle fatigue.',
        tr: 'Malik asitle bağlıdır. Hücresel enerji ve kas yorgunluğunda gündüz kullanımına uygundur.',
        de: 'An Äpfelsäure gebunden. Für den Tag geeignet — zelluläre Energie und Muskelermüdung.',
        ru: 'Связан с яблочной кислотой. Подходит днём — клеточная энергия и мышечная усталость.',
      },
    },
    {
      name: { en: 'Magnesium bisglycinate', tr: 'Magnezyum bisglisinat', de: 'Magnesiumbisglycinat', ru: 'Бисглицинат магния' },
      dose: { en: 'Sleep', tr: 'Uyku', de: 'Schlaf', ru: 'Сон' },
      note: {
        en: 'Chelated with glycine and gentle on the stomach. Supports calm and overnight recovery.',
        tr: 'Glisinle şelatlı, mideye nazik. Sakinlik ve gece toparlanmayı destekler.',
        de: 'Mit Glycin cheliert, magenschonend. Unterstützt Ruhe und nächtliche Erholung.',
        ru: 'Хелатирован глицином, мягкий для желудка. Поддерживает спокойствие и ночное восстановление.',
      },
    },
    {
      name: { en: 'Vitamin B6 (P5P)', tr: 'Vitamin B6 (P5P)', de: 'Vitamin B6 (P5P)', ru: 'Витамин B6 (P5P)' },
      dose: { en: 'Active B6', tr: 'Aktif B6', de: 'Aktives B6', ru: 'Активный B6' },
      note: {
        en: 'Bioactive B6 that supports magnesium utilisation and nerve signalling.',
        tr: 'Magnezyum kullanımını ve sinir iletimini destekleyen aktif B6 formu.',
        de: 'Bioaktives B6, das die Magnesiumverwertung und die Nervensignalgebung unterstützt.',
        ru: 'Биоактивный B6: поддерживает усвоение магния и нервную передачу.',
      },
    },
  ],
  activesCount: 4,
  featuredImage: {
    url: '/magnezyum/hero.png',
    altText: 'Vitaself Magnezyum Kompleks kutusu — 200 mg elemental magnezyum',
  },
  images: [
    { url: '/magnezyum/hero.png', altText: 'Vitaself Magnezyum Kompleks ürün görseli' },
    { url: '/magnezyum/packshot.png', altText: 'Vitaself Magnezyum Kompleks kutu packshot' },
    { url: '/magnezyum/1.jpeg', altText: 'Vitaself Magnezyum Kompleks kutu ve blister' },
    { url: '/magnezyum/2.jpeg', altText: 'Vitaself Magnezyum Kompleks detay görseli' },
    { url: '/magnezyum/3.jpeg', altText: 'Vitaself Magnezyum Kompleks kapsül görseli' },
  ],
  rating: { value: 4.8, count: 612 },
  servingsPerContainer: 60,
  variants: [
    {
      id: 'gid://shopify/ProductVariant/52',
      title: 'Default',
      price: { usd: 25, try: 700 },
      compareAtPrice: null,
      availableForSale: true,
    },
  ],
  stackWith: ['sleep-depth', 'daily-foundation'],
  crossSells: [
    {
      handle: 'sleep-depth',
      reason: {
        en: 'Pair with L-theanine and apigenin for deeper sleep.',
        tr: 'Daha derin uyku için L-teanin ve apigenin ile eşleyin.',
        de: 'Kombinieren Sie mit L-Theanin und Apigenin für tieferen Schlaf.',
        ru: 'Сочетайте с L-теанином и апигенином для более глубокого сна.',
      },
    },
    {
      handle: 'daily-foundation',
      reason: {
        en: 'Cover the rest of your micronutrient baseline.',
        tr: 'Mikro besin ihtiyacınızın kalanını tamamlayın.',
        de: 'Decken Sie den Rest Ihrer Mikronährstoffgrundlage ab.',
        ru: 'Закройте остальные потребности в микроэлементах.',
      },
    },
  ],
  relatedHandles: ['sleep-depth', 'daily-foundation', 'glucosamine-complex'],
}

export const omega3: Product = {
  id: 'gid://shopify/Product/6',
  handle: 'omega-3',
  vendor: 'Vitaself',
  title: { en: 'Omega-3', tr: 'Omega-3', de: 'Omega-3', ru: 'Омега-3' },
  subtitle: {
    en: '360 mg EPA + 240 mg DHA for heart, cognition, and joints. No fishy aftertaste.',
    tr: 'Kalp, biliş ve eklem için 360 mg EPA + 240 mg DHA. Balık tadı bırakmaz.',
    de: '360 mg EPA + 240 mg DHA für Herz, Kognition und Gelenke. Kein Fischgeschmack.',
    ru: '360 мг EPA + 240 мг DHA для сердца, когнитивных функций и суставов. Без рыбного привкуса.',
  },
  description: {
    en: 'Marine-sourced omega-3 delivering 360 mg EPA and 240 mg DHA per serving — formulated for cardiovascular, cognitive, and joint support. Softgels are third-party tested for oxidation and heavy metals, batch by batch.',
    tr: 'Serviste 360 mg EPA ve 240 mg DHA sağlayan deniz kaynaklı omega-3 — kalp-damar, biliş ve eklem desteği için formüle edildi. Yumuşak kapsüller her parti oksidasyon ve ağır metal için bağımsız test edilir.',
    de: 'Marines Omega-3 mit 360 mg EPA und 240 mg DHA pro Portion — für Herz-Kreislauf, Kognition und Gelenke. Weichkapseln werden Charge für Charge unabhängig auf Oxidation und Schwermetalle geprüft.',
    ru: 'Омега-3 морского происхождения: 360 мг EPA и 240 мг DHA на порцию — для поддержки сердца, когнитивных функций и суставов. Каждая партия мягких капсул проходит независимую проверку на окисление и тяжёлые металлы.',
  },
  badge: { en: 'New', tr: 'Yeni', de: 'Neu', ru: 'Новинка' },
  category: { en: 'Heart & joints', tr: 'Kalp ve eklem', de: 'Herz & Gelenke', ru: 'Сердце и суставы' },
  focus: [
    purpose(
      'Heart and circulation support',
      'Kalp ve dolaşım desteği',
      'Unterstützung für Herz und Kreislauf',
      'Поддержка сердца и кровообращения',
    ),
    purpose(
      'Cognitive function from DHA',
      'DHA ile bilişsel işlev',
      'Kognitive Funktion durch DHA',
      'Когнитивные функции за счёт DHA',
    ),
    purpose(
      'Joint comfort and daily mobility',
      'Eklem konforu ve günlük hareket',
      'Gelenkkomfort und alltägliche Beweglichkeit',
      'Комфорт суставов и повседневная подвижность',
    ),
  ],
  highlights: [
    {
      en: '360 mg EPA + 240 mg DHA per serving',
      tr: 'Serviste 360 mg EPA + 240 mg DHA',
      de: '360 mg EPA + 240 mg DHA pro Portion',
      ru: '360 мг EPA + 240 мг DHA на порцию',
    },
    {
      en: 'High-concentration triglyceride softgels',
      tr: 'Yüksek konsantrasyon trigliserid form yumuşak kapsül',
      de: 'Hochkonzentrierte Triglycerid-Weichkapseln',
      ru: 'Высококонцентрированные мягкие капсулы в форме триглицеридов',
    },
    {
      en: 'No fishy aftertaste',
      tr: 'Balık tadı bırakmaz',
      de: 'Kein Fischgeschmack',
      ru: 'Без рыбного привкуса',
    },
    {
      en: 'Tested for heavy metals every batch',
      tr: 'Her parti ağır metal testli',
      de: 'Jede Charge auf Schwermetalle geprüft',
      ru: 'Каждая партия проверяется на тяжёлые металлы',
    },
  ],
  composition: [
    {
      name: { en: 'EPA', tr: 'EPA', de: 'EPA', ru: 'EPA' },
      dose: doseLabel('360 mg'),
      note: {
        en: 'Supports cardiovascular comfort and a balanced inflammatory response.',
        tr: 'Kalp-damar konforunu ve dengeli bir inflamatuar yanıtı destekler.',
        de: 'Unterstützt Herz-Kreislauf-Komfort und eine ausgewogene Entzündungsantwort.',
        ru: 'Поддерживает сердечно-сосудистый комфорт и сбалансированный воспалительный ответ.',
      },
    },
    {
      name: { en: 'DHA', tr: 'DHA', de: 'DHA', ru: 'DHA' },
      dose: doseLabel('240 mg'),
      note: {
        en: 'A structural fat for the brain and retina — cognition and vision support.',
        tr: 'Beyin ve retina için yapısal yağ asidi — biliş ve görme desteği.',
        de: 'Strukturelles Fett für Gehirn und Netzhaut — Unterstützung von Kognition und Sehkraft.',
        ru: 'Структурный жир для мозга и сетчатки — поддержка когнитивных функций и зрения.',
      },
    },
  ],
  activesCount: 2,
  featuredImage: {
    url: '/omega/hero.png',
    altText: 'Vitaself Omega-3 kutusu — EPA 360 mg, DHA 240 mg',
  },
  images: [
    { url: '/omega/hero.png', altText: 'Vitaself Omega-3 ürün görseli' },
    { url: '/omega/packshot.png', altText: 'Vitaself Omega-3 kutu packshot' },
    { url: '/omega/1.jpeg', altText: 'Vitaself Omega-3 kutu ve yumuşak kapsül' },
    { url: '/omega/2.jpeg', altText: 'Vitaself Omega-3 detay görseli' },
    { url: '/omega/3.jpeg', altText: 'Vitaself Omega-3 kapsül görseli' },
  ],
  rating: { value: 4.7, count: 489 },
  servingsPerContainer: 100,
  variants: [
    {
      id: 'gid://shopify/ProductVariant/62',
      title: 'Default',
      price: { usd: 35, try: 950 },
      compareAtPrice: null,
      availableForSale: true,
    },
  ],
  stackWith: ['daily-foundation', 'glucosamine-complex'],
  crossSells: [
    {
      handle: 'daily-foundation',
      reason: {
        en: 'Cover micronutrient gaps the omega alone cannot.',
        tr: 'Omega’nın tek başına kapatmadığı mikro besin boşluklarını doldurun.',
        de: 'Schließen Sie Mikronährstofflücken, die Omega-3 allein nicht deckt.',
        ru: 'Закройте пробелы в микроэлементах, которые омега-3 не покрывает.',
      },
    },
    {
      handle: 'glucosamine-complex',
      reason: {
        en: 'Combine with glucosamine for full joint-comfort coverage.',
        tr: 'Tam eklem konforu için glikozamin ile birleştirin.',
        de: 'Kombinieren Sie mit Glucosamin für vollständigen Gelenkkomfort.',
        ru: 'Сочетайте с глюкозамином для полной поддержки суставов.',
      },
    },
  ],
  relatedHandles: ['algal-omega', 'daily-foundation', 'glucosamine-complex'],
}

export const multivitaminMen: Product = {
  id: 'gid://shopify/Product/7',
  handle: 'multivitamin-men',
  vendor: 'Vitaself',
  title: {
    en: 'Multivitamin for Men',
    tr: 'Erkekler için Multivitamin',
    de: 'Multivitamin für Männer',
    ru: 'Мультивитамины для мужчин',
  },
  subtitle: {
    en: 'Iron-free daily cover: energy, immunity, and prostate support in one serving.',
    tr: 'Demirsiz günlük kapsam: enerji, bağışıklık ve prostat desteği tek serviste.',
    de: 'Eisenfreie Tagesabdeckung: Energie, Immunität und Prostata-Unterstützung in einer Portion.',
    ru: 'Ежедневное покрытие без железа: энергия, иммунитет и поддержка простаты в одной порции.',
  },
  description: {
    en: "Built specifically for men's physiology: zinc and selenium at doses linked to prostate and reproductive health, B-vitamins for energy metabolism, and vitamin D3 + K2 for bone and cardiovascular support — with no added iron most men don't need.",
    tr: 'Erkek fizyolojisine özel tasarlandı: prostat ve üreme sağlığıyla ilişkilendirilen dozlarda çinko ve selenyum, enerji metabolizması için B vitaminleri, kemik ve kalp-damar desteği için D3 + K2 vitamini — çoğu erkeğin gerek duymadığı ilave demir yok.',
    de: 'Speziell für die männliche Physiologie entwickelt: Zink und Selen in Dosierungen, die mit Prostata- und Reproduktionsgesundheit in Verbindung gebracht werden, B-Vitamine für den Energiestoffwechsel und Vitamin D3 + K2 für Knochen- und Herz-Kreislauf-Unterstützung — ohne zusätzliches Eisen, das die meisten Männer nicht benötigen.',
    ru: 'Разработан специально для мужской физиологии: цинк и селен в дозах, связанных со здоровьем простаты и репродуктивной системы, витамины группы B для энергетического обмена, витамины D3 + K2 для костей и сердечно-сосудистой поддержки — без добавленного железа, которое большинству мужчин не требуется.',
  },
  badge: { en: 'New', tr: 'Yeni', de: 'Neu', ru: 'Новинка' },
  category: { en: "Men's health", tr: 'Erkek sağlığı', de: 'Männergesundheit', ru: 'Мужское здоровье' },
  focus: [
    purpose(
      'Daily energy and immune coverage',
      'Günlük enerji ve bağışıklık kapsamı',
      'Tägliche Energie- und Immunabdeckung',
      'Ежедневная поддержка энергии и иммунитета',
    ),
    purpose(
      'Prostate support with zinc and selenium',
      'Çinko ve selenyum ile prostat desteği',
      'Prostata-Unterstützung mit Zink und Selen',
      'Поддержка простаты цинком и селеном',
    ),
    purpose(
      'Bone and heart signalling with D3 and K2',
      'D3 ve K2 ile kemik ve kalp sinyali',
      'Knochen- und Herzsignale mit D3 und K2',
      'Сигналы костей и сердца с D3 и K2',
    ),
  ],
  highlights: [
    {
      en: '15 mg zinc + 200 mcg selenium for prostate support',
      tr: 'Prostat desteği için 15 mg çinko + 200 mcg selenyum',
      de: '15 mg Zink + 200 µg Selen zur Prostata-Unterstützung',
      ru: '15 мг цинка + 200 мкг селена для поддержки простаты',
    },
    {
      en: 'Iron-free formula',
      tr: 'Demirsiz formül',
      de: 'Eisenfreie Formel',
      ru: 'Формула без железа',
    },
    {
      en: '2000 IU D3 + 90 mcg K2 for bone & heart',
      tr: 'Kemik ve kalp için 2000 IU D3 + 90 mcg K2',
      de: '2000 IE D3 + 90 µg K2 für Knochen & Herz',
      ru: '2000 МЕ D3 + 90 мкг K2 для костей и сердца',
    },
    {
      en: 'Methylated B-complex for energy',
      tr: 'Enerji için metillenmiş B kompleks',
      de: 'Methylierter B-Komplex für Energie',
      ru: 'Метилированный B-комплекс для энергии',
    },
  ],
  composition: [
    {
      name: { en: 'Zinc + selenium', tr: 'Çinko + selenyum', de: 'Zink + Selen', ru: 'Цинк + селен' },
      dose: doseLabel('15 mg · 200 mcg'),
      note: {
        en: 'Doses linked to prostate and reproductive health, plus immune defence.',
        tr: 'Prostat ve üreme sağlığıyla ilişkilendirilen dozlar; bağışıklık desteği.',
        de: 'Dosierungen, die mit Prostata- und Reproduktionsgesundheit verbunden werden — plus Immunabwehr.',
        ru: 'Дозы, связанные со здоровьем простаты и репродуктивной системы, плюс иммунная защита.',
      },
    },
    {
      name: { en: 'Vitamin D3 + K2', tr: 'D3 + K2 vitamini', de: 'Vitamin D3 + K2', ru: 'Витамины D3 + K2' },
      dose: doseLabel('2000 IU · 90 mcg'),
      note: {
        en: 'Bone mineralisation and cardiovascular support, taken together on purpose.',
        tr: 'Kemik mineralizasyonu ve kalp-damar desteği — bilinçli olarak birlikte.',
        de: 'Knochenmineralisierung und Herz-Kreislauf-Unterstützung — bewusst kombiniert.',
        ru: 'Минерализация костей и сердечно-сосудистая поддержка — специально вместе.',
      },
    },
    {
      name: { en: 'Methylated B-complex', tr: 'Metillenmiş B kompleks', de: 'Methylierter B-Komplex', ru: 'Метилированный B-комплекс' },
      dose: { en: 'Energy', tr: 'Enerji', de: 'Energie', ru: 'Энергия' },
      note: {
        en: 'Active B-vitamins for energy metabolism — no conversion step required.',
        tr: 'Enerji metabolizması için aktif B vitaminleri — dönüşüm adımı gerekmez.',
        de: 'Aktive B-Vitamine für den Energiestoffwechsel — keine Umwandlung nötig.',
        ru: 'Активные витамины группы B для энергетического обмена — без этапа преобразования.',
      },
    },
    {
      name: { en: 'No added iron', tr: 'İlave demir yok', de: 'Kein zusätzliches Eisen', ru: 'Без добавленного железа' },
      dose: { en: 'Men’s formula', tr: 'Erkek formülü', de: 'Männerformel', ru: 'Мужская формула' },
      note: {
        en: 'Most men do not need supplemental iron; this formula leaves it out.',
        tr: 'Çoğu erkeğin ilave demire ihtiyacı yoktur; bu formül onu dışarıda bırakır.',
        de: 'Die meisten Männer brauchen kein zusätzliches Eisen — diese Formel lässt es weg.',
        ru: 'Большинству мужчин добавленное железо не нужно — в этой формуле его нет.',
      },
    },
  ],
  activesCount: 18,
  featuredImage: {
    url: '/multi-men/hero.png',
    altText: 'Vitaself Multivitamin Mineral for Men kutusu — 12 Vitamin & 8 Mineral',
  },
  images: [
    { url: '/multi-men/hero.png', altText: 'Vitaself Multivitamin for Men ürün görseli' },
    { url: '/multi-men/packshot.png', altText: 'Vitaself Multivitamin for Men kutu packshot' },
  ],
  rating: { value: 4.8, count: 734 },
  servingsPerContainer: 30,
  variants: [
    {
      id: 'gid://shopify/ProductVariant/72',
      title: 'Default',
      price: { usd: 22, try: 600 },
      compareAtPrice: null,
      availableForSale: true,
    },
  ],
  stackWith: ['algal-omega', 'magnesium'],
  crossSells: [
    {
      handle: 'algal-omega',
      reason: {
        en: 'Add omega-3 for cognition and cardiovascular support.',
        tr: 'Biliş ve kalp-damar desteği için omega-3 ekleyin.',
        de: 'Ergänzen Sie mit Omega-3 für Kognition und Herz-Kreislauf-Unterstützung.',
        ru: 'Добавьте омега-3 для когнитивной и сердечно-сосудистой поддержки.',
      },
    },
    {
      handle: 'magnesium',
      reason: {
        en: 'Support recovery and sleep after training.',
        tr: 'Antrenman sonrası toparlanma ve uykuyu destekleyin.',
        de: 'Unterstützen Sie Erholung und Schlaf nach dem Training.',
        ru: 'Поддержите восстановление и сон после тренировок.',
      },
    },
  ],
  relatedHandles: ['multivitamin-women', 'daily-foundation', 'magnesium'],
}

export const multivitaminWomen: Product = {
  id: 'gid://shopify/Product/8',
  handle: 'multivitamin-women',
  vendor: 'Vitaself',
  title: {
    en: 'Multivitamin for Women',
    tr: 'Kadınlar için Multivitamin',
    de: 'Multivitamin für Frauen',
    ru: 'Мультивитамины для женщин',
  },
  subtitle: {
    en: 'Clinical-dose iron, folate, and biotin for energy, hair, and cycle comfort.',
    tr: 'Enerji, saç ve döngü konforu için klinik dozda demir, folat ve biotin.',
    de: 'Eisen, Folat und Biotin in klinischer Dosis für Energie, Haare und Zykluskomfort.',
    ru: 'Железо, фолат и биотин в клинической дозе для энергии, волос и комфорта цикла.',
  },
  description: {
    en: 'Formulated around the nutrients women are most commonly deficient in: bioavailable iron bisglycinate, methylfolate, biotin, and calcium — plus vitamin D3 and magnesium for cycle-related comfort.',
    tr: 'Kadınlarda en sık eksikliği görülen besinler etrafında formüle edildi: biyoyararlanımı yüksek demir bisglisinat, metilfolat, biotin ve kalsiyum — döngü konforu için D3 vitamini ve magnezyum ile.',
    de: 'Formuliert rund um die Nährstoffe, an denen es Frauen am häufigsten mangelt: bioverfügbares Eisenbisglycinat, Methylfolat, Biotin und Calcium — plus Vitamin D3 und Magnesium für zyklusbedingten Komfort.',
    ru: 'Разработан с учётом питательных веществ, дефицит которых у женщин встречается чаще всего: биодоступный бисглицинат железа, метилфолат, биотин и кальций — а также витамин D3 и магний для комфорта в течение цикла.',
  },
  badge: { en: 'New', tr: 'Yeni', de: 'Neu', ru: 'Новинка' },
  category: { en: "Women's health", tr: 'Kadın sağlığı', de: 'Frauengesundheit', ru: 'Женское здоровье' },
  focus: [
    purpose(
      'Energy, hair, and daily vitality',
      'Enerji, saç ve günlük canlılık',
      'Energie, Haar und tägliche Vitalität',
      'Энергия, волосы и повседневная жизненная сила',
    ),
    purpose(
      'Cycle comfort with iron and folate',
      'Demir ve folat ile döngü konforu',
      'Zykluskomfort mit Eisen und Folat',
      'Комфорт цикла с железом и фолатом',
    ),
    purpose(
      'Bone density with calcium and D3',
      'Kalsiyum ve D3 ile kemik yoğunluğu',
      'Knochendichte mit Calcium und D3',
      'Плотность костей с кальцием и D3',
    ),
  ],
  highlights: [
    {
      en: '18 mg iron bisglycinate, gentle on the stomach',
      tr: 'Mideye nazik 18 mg demir bisglisinat',
      de: '18 mg Eisenbisglycinat, magenschonend',
      ru: '18 мг бисглицината железа, мягкое действие на желудок',
    },
    {
      en: '400 mcg methylfolate + 5000 mcg biotin',
      tr: '400 mcg metilfolat + 5000 mcg biotin',
      de: '400 µg Methylfolat + 5000 µg Biotin',
      ru: '400 мкг метилфолата + 5000 мкг биотина',
    },
    {
      en: 'Calcium + D3 for bone density',
      tr: 'Kemik yoğunluğu için kalsiyum + D3',
      de: 'Calcium + D3 für die Knochendichte',
      ru: 'Кальций + D3 для плотности костей',
    },
    {
      en: 'Magnesium for cycle-related comfort',
      tr: 'Döngü konforu için magnezyum',
      de: 'Magnesium für zyklusbedingten Komfort',
      ru: 'Магний для комфорта в течение цикла',
    },
  ],
  composition: [
    {
      name: { en: 'Iron bisglycinate', tr: 'Demir bisglisinat', de: 'Eisenbisglycinat', ru: 'Бисглицинат железа' },
      dose: doseLabel('18 mg'),
      note: {
        en: 'A gentle chelate for energy — easier on the stomach than typical iron salts.',
        tr: 'Enerji için nazik şelat — klasik demir tuzlarına göre mideye daha yumuşak.',
        de: 'Ein magenschonendes Chelat für Energie — verträglicher als übliche Eisensalze.',
        ru: 'Мягкий хелат для энергии — легче для желудка, чем обычные соли железа.',
      },
    },
    {
      name: { en: 'Methylfolate', tr: 'Metilfolat', de: 'Methylfolat', ru: 'Метилфолат' },
      dose: doseLabel('400 mcg'),
      note: {
        en: 'Active B9. No conversion step — ready for cells that need folate.',
        tr: 'Aktif B9. Dönüşüm adımı yok — folata ihtiyaç duyan hücreler için hazır.',
        de: 'Aktives B9. Keine Umwandlung — bereit für Zellen, die Folat brauchen.',
        ru: 'Активный B9. Без преобразования — готов для клеток, которым нужен фолат.',
      },
    },
    {
      name: { en: 'Biotin', tr: 'Biotin', de: 'Biotin', ru: 'Биотин' },
      dose: doseLabel('5000 mcg'),
      note: {
        en: 'Supports hair, skin, and nail keratin at a clinical daily dose.',
        tr: 'Klinik günlük dozda saç, cilt ve tırnak keratinini destekler.',
        de: 'Unterstützt Haar-, Haut- und Nagelkeratin in einer klinischen Tagesdosis.',
        ru: 'Поддерживает кератин волос, кожи и ногтей в клинической суточной дозе.',
      },
    },
    {
      name: { en: 'Calcium + D3', tr: 'Kalsiyum + D3', de: 'Calcium + D3', ru: 'Кальций + D3' },
      dose: { en: 'Bone', tr: 'Kemik', de: 'Knochen', ru: 'Кости' },
      note: {
        en: 'Bone-density pair, with magnesium for cycle-related comfort.',
        tr: 'Kemik yoğunluğu ikilisi; döngü konforu için magnezyumla.',
        de: 'Duo für die Knochendichte — plus Magnesium für zyklusbedingten Komfort.',
        ru: 'Пара для плотности костей — плюс магний для комфорта цикла.',
      },
    },
  ],
  activesCount: 20,
  featuredImage: {
    url: '/multi-women/hero.png',
    altText: 'Vitaself Multivitamin Mineral for Women kutusu — 12 Vitamin & 8 Mineral',
  },
  images: [
    { url: '/multi-women/hero.png', altText: 'Vitaself Multivitamin for Women ürün görseli' },
    { url: '/multi-women/packshot.png', altText: 'Vitaself Multivitamin for Women kutu packshot' },
  ],
  rating: { value: 4.9, count: 891 },
  servingsPerContainer: 30,
  variants: [
    {
      id: 'gid://shopify/ProductVariant/82',
      title: 'Default',
      price: { usd: 22, try: 600 },
      compareAtPrice: null,
      availableForSale: true,
    },
  ],
  stackWith: ['algal-omega', 'magnesium'],
  crossSells: [
    {
      handle: 'algal-omega',
      reason: {
        en: 'Add omega-3 for cognition and skin support.',
        tr: 'Biliş ve cilt desteği için omega-3 ekleyin.',
        de: 'Ergänzen Sie mit Omega-3 für Kognition und Hautgesundheit.',
        ru: 'Добавьте омега-3 для когнитивной поддержки и здоровья кожи.',
      },
    },
    {
      handle: 'magnesium',
      reason: {
        en: 'Ease cycle-related tension and support sleep.',
        tr: 'Döngü kaynaklı gerginliği azaltın ve uykuyu destekleyin.',
        de: 'Lindern Sie zyklusbedingte Verspannungen und unterstützen Sie den Schlaf.',
        ru: 'Уменьшите напряжение в цикле и поддержите сон.',
      },
    },
  ],
  relatedHandles: ['multivitamin-men', 'daily-foundation', 'magnesium'],
}

export const glucosamineComplex: Product = {
  id: 'gid://shopify/Product/9',
  handle: 'glucosamine-complex',
  vendor: 'Vitaself',
  title: {
    en: 'Glucosamine Complex',
    tr: 'Glikozamin Kompleks',
    de: 'Glucosamin-Komplex',
    ru: 'Комплекс с глюкозамином',
  },
  subtitle: {
    en: '1500 mg glucosamine, chondroitin, and MSM for cartilage comfort and easier movement.',
    tr: 'Kıkırdak ve rahat hareket için 1500 mg glukozamin, kondroitin ve MSM.',
    de: '1500 mg Glucosamin, Chondroitin und MSM für Knorpelkomfort und leichtere Bewegung.',
    ru: '1500 мг глюкозамина, хондроитин и МСМ для комфорта хряща и более лёгкого движения.',
  },
  description: {
    en: 'A joint-support complex combining glucosamine sulfate, chondroitin sulfate, and MSM at the combined dose most frequently studied for cartilage comfort and mobility — for people who train hard or simply want to move without stiffness.',
    tr: 'Kıkırdak konforu ve hareketlilik için en sık çalışılan kombine dozda glikozamin sülfat, kondroitin sülfat ve MSM içeren eklem destek kompleksi — yoğun antrenman yapanlar veya sadece sertlik hissetmeden hareket etmek isteyenler için.',
    de: 'Ein Gelenkkomplex, der Glucosaminsulfat, Chondroitinsulfat und MSM in der am häufigsten untersuchten Kombinationsdosis für Knorpelkomfort und Beweglichkeit vereint — für alle, die hart trainieren oder sich einfach ohne Steifheit bewegen möchten.',
    ru: 'Комплекс для поддержки суставов, объединяющий сульфат глюкозамина, сульфат хондроитина и МСМ в наиболее изученной комбинированной дозе для комфорта хрящевой ткани и подвижности — для тех, кто интенсивно тренируется или просто хочет двигаться без скованности.',
  },
  badge: { en: 'New', tr: 'Yeni', de: 'Neu', ru: 'Новинка' },
  category: { en: 'Joint health', tr: 'Eklem sağlığı', de: 'Gelenkgesundheit', ru: 'Здоровье суставов' },
  focus: [
    purpose(
      'Cartilage maintenance and joint comfort',
      'Kıkırdak yapısı ve eklem konforu',
      'Knorpelerhalt und Gelenkkomfort',
      'Поддержание хряща и комфорт суставов',
    ),
    purpose(
      'Easier movement without stiffness',
      'Sertlik olmadan daha rahat hareket',
      'Leichtere Bewegung ohne Steifheit',
      'Более лёгкое движение без скованности',
    ),
    purpose(
      'Everyday mobility for training or daily life',
      'Antrenman ve günlük yaşamda hareketlilik',
      'Alltägliche Beweglichkeit beim Training und im Alltag',
      'Повседневная подвижность на тренировках и в быту',
    ),
  ],
  highlights: [
    {
      en: '1500 mg glucosamine sulfate',
      tr: '1500 mg glikozamin sülfat',
      de: '1500 mg Glucosaminsulfat',
      ru: '1500 мг сульфата глюкозамина',
    },
    {
      en: '1200 mg chondroitin sulfate',
      tr: '1200 mg kondroitin sülfat',
      de: '1200 mg Chondroitinsulfat',
      ru: '1200 мг сульфата хондроитина',
    },
    {
      en: '500 mg MSM for flexibility',
      tr: 'Esneklik için 500 mg MSM',
      de: '500 mg MSM für Flexibilität',
      ru: '500 мг МСМ для гибкости',
    },
    {
      en: 'Shellfish-free, lab-verified purity',
      tr: 'Kabuklu deniz ürünü içermez, laboratuvar onaylı saflık',
      de: 'Schalentierfrei, laborgeprüfte Reinheit',
      ru: 'Без ракообразных, лабораторно подтверждённая чистота',
    },
  ],
  composition: [
    {
      name: { en: 'Glucosamine sulfate', tr: 'Glukozamin sülfat', de: 'Glucosaminsulfat', ru: 'Сульфат глюкозамина' },
      dose: doseLabel('1500 mg'),
      note: {
        en: 'A building block of cartilage. The dose most often used in joint-comfort studies.',
        tr: 'Kıkırdak yapısının yapı taşı. Eklem konforu çalışmalarında en sık kullanılan doz.',
        de: 'Baustein des Knorpels. Die in Gelenkstudien am häufigsten verwendete Dosis.',
        ru: 'Строительный материал хряща. Наиболее частая доза в исследованиях комфорта суставов.',
      },
    },
    {
      name: { en: 'Chondroitin sulfate', tr: 'Kondroitin sülfat', de: 'Chondroitinsulfat', ru: 'Сульфат хондроитина' },
      dose: doseLabel('1200 mg'),
      note: {
        en: 'Supports joint cushioning and works alongside glucosamine for easier movement.',
        tr: 'Eklem yastıklamasını destekler; glukozaminle birlikte hareket rahatlığına katkı sağlar.',
        de: 'Unterstützt die Gelenkpolsterung und wirkt zusammen mit Glucosamin für leichtere Bewegung.',
        ru: 'Поддерживает амортизацию сустава и работает вместе с глюкозамином для более лёгкого движения.',
      },
    },
    {
      name: { en: 'MSM', tr: 'MSM', de: 'MSM', ru: 'МСМ' },
      dose: doseLabel('500 mg'),
      note: {
        en: 'A natural sulfur source. Supports flexibility and connective-tissue comfort.',
        tr: 'Doğal kükürt kaynağı. Esneklik ve bağ dokusu konforunu destekler.',
        de: 'Natürliche Schwefelquelle. Unterstützt Flexibilität und das Bindegewebe.',
        ru: 'Природный источник серы. Поддерживает гибкость и комфорт соединительной ткани.',
      },
    },
  ],
  activesCount: 3,
  featuredImage: {
    url: '/glukozamin/hero.png',
    altText: 'Vitaself Glukozamin Kompleks kutusu — 1500 mg, Tip II Kolajen, Hyaluronik Asit, Kurkumin',
  },
  images: [
    { url: '/glukozamin/hero.png', altText: 'Vitaself Glukozamin Kompleks ürün görseli' },
    { url: '/glukozamin/packshot.png', altText: 'Vitaself Glukozamin Kompleks kutu packshot' },
    { url: '/glukozamin/lifestyle.png', altText: 'Vitaself Glukozamin Kompleks lifestyle çekimi' },
    { url: '/glukozamin/gallery.png', altText: 'Vitaself Glukozamin Kompleks detay görseli' },
  ],
  rating: { value: 4.7, count: 356 },
  servingsPerContainer: 30,
  variants: [
    {
      id: 'gid://shopify/ProductVariant/92',
      title: 'Default',
      price: { usd: 33, try: 900 },
      compareAtPrice: null,
      availableForSale: true,
    },
  ],
  stackWith: ['omega-3', 'daily-foundation'],
  crossSells: [
    {
      handle: 'omega-3',
      reason: {
        en: 'Combine with omega-3 for full joint-comfort coverage.',
        tr: 'Tam eklem konforu için omega-3 ile birleştirin.',
        de: 'Kombinieren Sie mit Omega-3 für vollständigen Gelenkkomfort.',
        ru: 'Сочетайте с омега-3 для полной поддержки суставов.',
      },
    },
    {
      handle: 'daily-foundation',
      reason: {
        en: 'Cover the rest of your micronutrient baseline.',
        tr: 'Mikro besin ihtiyacınızın kalanını tamamlayın.',
        de: 'Decken Sie den Rest Ihrer Mikronährstoffgrundlage ab.',
        ru: 'Закройте остальные потребности в микроэлементах.',
      },
    },
  ],
  relatedHandles: ['omega-3', 'daily-foundation', 'magnesium'],
}

/** Vitamin D3 + K2 damla formülü. */
export const vitaminD3K2: Product = {
  id: 'gid://shopify/Product/10',
  handle: 'vitamin-d3-k2',
  vendor: 'Vitaself',
  title: {
    en: 'Vitamin D3 K2',
    tr: 'Vitamin D3 K2',
    de: 'Vitamin D3 K2',
    ru: 'Витамин D3 K2',
  },
  subtitle: {
    en: '1000 IU D3 + 11 µg K2 in organic olive oil. 400 drops.',
    tr: 'Organik zeytinyağında 1000 IU D3 + 11 µg K2. 400 damla.',
    de: '1000 IU D3 + 11 µg K2 in Bio-Olivenöl. 400 Tropfen.',
    ru: '1000 МЕ D3 + 11 мкг K2 в органическом оливковом масле. 400 капель.',
  },
  description: {
    en: 'A fat-soluble D3 and K2 pair in organic olive oil — 1000 IU (25 µg) vitamin D3 with 11 µg vitamin K2 per serving. Liquid drops without preservatives or BHA, designed for daily bone and immune signalling support.',
    tr: 'Organik zeytinyağında yağda çözünen D3 ve K2 ikilisi — serviste 1000 IU (25 µg) D3 vitamini ve 11 µg K2. Koruyucu ve BHA içermeyen damla formu; günlük kemik ve bağışıklık sinyali için.',
    de: 'Fettlösliches D3- und K2-Duo in Bio-Olivenöl — 1000 IU (25 µg) Vitamin D3 plus 11 µg Vitamin K2 pro Portion. Tropfen ohne Konservierungsstoffe und ohne BHA, für tägliche Knochen- und Immunsignale.',
    ru: 'Жирорастворимая пара D3 и K2 в органическом оливковом масле — 1000 МЕ (25 мкг) витамина D3 и 11 мкг K2 на порцию. Капли без консервантов и BHA для ежедневной поддержки костей и иммунной сигнализации.',
  },
  badge: { en: 'New', tr: 'Yeni', de: 'Neu', ru: 'Новинка' },
  category: { en: 'Vitamins', tr: 'Vitaminler', de: 'Vitamine', ru: 'Витамины' },
  focus: [
    purpose(
      'Immune and bone signalling from D3',
      'D3 ile bağışıklık ve kemik sinyali',
      'Immun- und Knochensignale durch D3',
      'Иммунная и костная сигнализация за счёт D3',
    ),
    purpose(
      'K2 directs calcium to bone, not soft tissue',
      'K2 kalsiyumu kemiğe yönlendirir, yumuşak dokuya değil',
      'K2 lenkt Calcium in den Knochen, nicht ins Weichgewebe',
      'K2 направляет кальций в кость, а не в мягкие ткани',
    ),
    purpose(
      'Fat-soluble vitamins in olive oil for absorption',
      'Emilim için zeytinyağında yağda çözünen vitaminler',
      'Fettlösliche Vitamine in Olivenöl für die Aufnahme',
      'Жирорастворимые витамины в оливковом масле для усвоения',
    ),
  ],
  highlights: [
    {
      en: '1000 IU (25 µg) vitamin D3 per serving',
      tr: 'Serviste 1000 IU (25 µg) D3 vitamini',
      de: '1000 IU (25 µg) Vitamin D3 pro Portion',
      ru: '1000 МЕ (25 мкг) витамина D3 на порцию',
    },
    {
      en: '11 µg vitamin K2',
      tr: '11 µg K2 vitamini',
      de: '11 µg Vitamin K2',
      ru: '11 мкг витамина K2',
    },
    {
      en: 'Organic olive oil base, 400 drops',
      tr: 'Organik zeytinyağı bazlı, 400 damla',
      de: 'Basis Bio-Olivenöl, 400 Tropfen',
      ru: 'На основе органического оливкового масла, 400 капель',
    },
    {
      en: 'No preservatives, no BHA',
      tr: 'Koruyucu yok, BHA yok',
      de: 'Ohne Konservierungsstoffe, ohne BHA',
      ru: 'Без консервантов, без BHA',
    },
  ],
  composition: [
    {
      name: { en: 'Vitamin D3', tr: 'D3 Vitamini', de: 'Vitamin D3', ru: 'Витамин D3' },
      dose: doseLabel('1000 IU'),
      note: {
        en: 'Cholecalciferol in oil for absorption — immune and bone signalling.',
        tr: 'Emilim için yağda kolekalsiferol — bağışıklık ve kemik sinyali.',
        de: 'Cholecalciferol in Öl für die Aufnahme — Immun- und Knochensignalgebung.',
        ru: 'Холекальциферол в масле для усвоения — иммунная и костная сигнализация.',
      },
    },
    {
      name: { en: 'Vitamin K2', tr: 'K2 Vitamini', de: 'Vitamin K2', ru: 'Витамин K2' },
      dose: doseLabel('11 µg'),
      note: {
        en: 'Pairs with D3 to direct calcium toward bone, not soft tissue.',
        tr: 'D3 ile birlikte kalsiyumu kemiğe yönlendirir, yumuşak dokuya değil.',
        de: 'Ergänzt D3, damit Calcium in den Knochen statt ins Weichgewebe gelangt.',
        ru: 'В паре с D3 направляет кальций в кость, а не в мягкие ткани.',
      },
    },
    {
      name: { en: 'Organic olive oil', tr: 'Organik zeytinyağı', de: 'Bio-Olivenöl', ru: 'Органическое оливковое масло' },
      dose: { en: 'Carrier', tr: 'Taşıyıcı', de: 'Träger', ru: 'Носитель' },
      note: {
        en: 'Fat-soluble vitamins absorb best in an oil base. 20 ml, 400 drops.',
        tr: 'Yağda çözünen vitaminler yağ bazında en iyi emilir. 20 ml, 400 damla.',
        de: 'Fettlösliche Vitamine werden in Öl am besten aufgenommen. 20 ml, 400 Tropfen.',
        ru: 'Жирорастворимые витамины лучше усваиваются на масляной основе. 20 мл, 400 капель.',
      },
    },
  ],
  activesCount: 2,
  featuredImage: {
    url: '/d3-k2/hero.png',
    altText: 'Vitaself Vitamin D3 K2 kutusu — 1000 IU D3, 11 µg K2',
  },
  images: [
    { url: '/d3-k2/hero.png', altText: 'Vitaself Vitamin D3 K2 ürün görseli' },
    { url: '/d3-k2/packshot.png', altText: 'Vitaself Vitamin D3 K2 kutu packshot' },
    { url: '/d3-k2/lifestyle.png', altText: 'Vitaself Vitamin D3 K2 lifestyle çekimi' },
  ],
  rating: { value: 4.8, count: 214 },
  servingsPerContainer: 400,
  variants: [
    {
      id: 'gid://shopify/ProductVariant/102',
      title: 'Default',
      price: { usd: 11, try: 300 },
      compareAtPrice: null,
      availableForSale: true,
    },
  ],
  stackWith: ['magnesium', 'multivitamin-men'],
  crossSells: [
    {
      handle: 'magnesium',
      reason: {
        en: 'Magnesium helps activate vitamin D in the body.',
        tr: 'Magnezyum, D vitamininin vücutta aktifleşmesine yardımcı olur.',
        de: 'Magnesium hilft, Vitamin D im Körper zu aktivieren.',
        ru: 'Магний помогает активировать витамин D в организме.',
      },
    },
    {
      handle: 'multivitamin-men',
      reason: {
        en: 'Cover the rest of the daily micronutrient baseline.',
        tr: 'Günlük mikro besin ihtiyacının kalanını tamamlayın.',
        de: 'Decken Sie den Rest der täglichen Mikronährstoffgrundlage ab.',
        ru: 'Закройте остальные ежедневные потребности в микроэлементах.',
      },
    },
  ],
  relatedHandles: ['magnesium', 'multivitamin-men', 'multivitamin-women'],
}

/** Ginkgo yaprağı ekstresi kapsülü. */
export const ginkgoBiloba: Product = {
  id: 'gid://shopify/Product/11',
  handle: 'ginkgo-biloba',
  vendor: 'Vitaself',
  title: {
    en: 'Ginkgo Biloba',
    tr: 'Ginkgo Biloba',
    de: 'Ginkgo Biloba',
    ru: 'Гинкго билоба',
  },
  subtitle: {
    en: '240 mg ginkgo leaf extract. 90 capsules.',
    tr: '240 mg ginkgo yaprağı ekstresi. 90 kapsül.',
    de: '240 mg Ginkgo-Blattextrakt. 90 Kapseln.',
    ru: '240 мг экстракта листьев гинкго. 90 капсул.',
  },
  description: {
    en: 'A single-herb formula of ginkgo leaf extract at 240 mg per serving — the dose most often used in circulation and cognitive-support research. Ninety capsules, no proprietary blend.',
    tr: 'Serviste 240 mg ginkgo yaprağı ekstresi — dolaşım ve bilişsel destek çalışmalarında en sık kullanılan doz. Doksan kapsül, gizli karışım yok.',
    de: 'Eine Einzelkrautformel mit 240 mg Ginkgo-Blattextrakt pro Portion — die in Studien zu Durchblutung und kognitiver Unterstützung am häufigsten verwendete Dosis. Neunzig Kapseln, keine proprietäre Mischung.',
    ru: 'Моноформула экстракта листьев гинкго: 240 мг на порцию — доза, чаще всего используемая в исследованиях кровообращения и когнитивной поддержки. Девяносто капсул, без проприетарной смеси.',
  },
  badge: { en: 'New', tr: 'Yeni', de: 'Neu', ru: 'Новинка' },
  category: {
    en: 'Cognitive support',
    tr: 'Bilişsel destek',
    de: 'Kognitive Unterstützung',
    ru: 'Когнитивная поддержка',
  },
  focus: [
    purpose(
      'Cognitive clarity and focus',
      'Bilişsel netlik ve odak',
      'Kognitive Klarheit und Fokus',
      'Когнитивная ясность и концентрация',
    ),
    purpose(
      'Healthy circulation to the brain',
      'Beyne sağlıklı dolaşım',
      'Gesunde Durchblutung des Gehirns',
      'Здоровое кровоснабжение мозга',
    ),
    purpose(
      'Mental stamina through the day',
      'Gün boyu zihinsel dayanıklılık',
      'Mentale Ausdauer über den Tag',
      'Умственная выносливость в течение дня',
    ),
  ],
  highlights: [
    {
      en: '240 mg ginkgo leaf extract per serving',
      tr: 'Serviste 240 mg ginkgo yaprağı ekstresi',
      de: '240 mg Ginkgo-Blattextrakt pro Portion',
      ru: '240 мг экстракта листьев гинкго на порцию',
    },
    {
      en: '90 capsules',
      tr: '90 kapsül',
      de: '90 Kapseln',
      ru: '90 капсул',
    },
    {
      en: 'Single-herb, no proprietary blend',
      tr: 'Tek bitki, gizli karışım yok',
      de: 'Einzelkraut, keine proprietäre Mischung',
      ru: 'Одно растение, без проприетарной смеси',
    },
    {
      en: 'Formulated for circulation and cognitive support',
      tr: 'Dolaşım ve bilişsel destek için formüle edildi',
      de: 'Für Durchblutung und kognitive Unterstützung formuliert',
      ru: 'Сформулирован для поддержки кровообращения и когнитивных функций',
    },
  ],
  composition: [
    {
      name: {
        en: 'Ginkgo leaf extract',
        tr: 'Ginkgo yaprağı ekstresi',
        de: 'Ginkgo-Blattextrakt',
        ru: 'Экстракт листьев гинкго',
      },
      dose: doseLabel('240 mg'),
      note: {
        en: 'Standardised leaf extract at the dose used in circulation and cognition studies.',
        tr: 'Dolaşım ve biliş çalışmalarında kullanılan dozda standart yaprak ekstresi.',
        de: 'Standardisierter Blattextrakt in der Dosis aus Studien zu Durchblutung und Kognition.',
        ru: 'Стандартизированный экстракт листьев в дозе из исследований кровообращения и когнитивных функций.',
      },
    },
  ],
  activesCount: 1,
  featuredImage: {
    url: '/ginkgo/hero.png',
    altText: 'Vitaself Ginkgo Biloba kutusu — 240 mg, 90 kapsül',
  },
  images: [
    { url: '/ginkgo/hero.png', altText: 'Vitaself Ginkgo Biloba ürün görseli' },
    { url: '/ginkgo/packshot.png', altText: 'Vitaself Ginkgo Biloba kutu packshot' },
    { url: '/ginkgo/lifestyle.png', altText: 'Vitaself Ginkgo Biloba lifestyle çekimi' },
  ],
  rating: { value: 4.7, count: 168 },
  servingsPerContainer: 90,
  variants: [
    {
      id: 'gid://shopify/ProductVariant/112',
      title: 'Default',
      price: { usd: 33, try: 900 },
      compareAtPrice: null,
      availableForSale: true,
    },
  ],
  stackWith: ['omega-3', 'magnesium'],
  crossSells: [
    {
      handle: 'omega-3',
      reason: {
        en: 'Add DHA and EPA for cognition and cardiovascular coverage.',
        tr: 'Biliş ve kalp-damar kapsamı için DHA ve EPA ekleyin.',
        de: 'Ergänzen Sie mit DHA und EPA für Kognition und Herz-Kreislauf.',
        ru: 'Добавьте DHA и EPA для когнитивной и сердечно-сосудистой поддержки.',
      },
    },
    {
      handle: 'magnesium',
      reason: {
        en: 'Support nerve signalling alongside daytime focus.',
        tr: 'Gündüz odakla birlikte sinir iletimini destekleyin.',
        de: 'Unterstützen Sie die Nervensignalgebung neben der Tageskonzentration.',
        ru: 'Поддержите нервную передачу вместе с дневной концентрацией.',
      },
    },
  ],
  relatedHandles: ['omega-3', 'magnesium', 'vitamin-d3-k2'],
}

/** Çörek otu (Nigella sativa) yağı yumuşak kapsül. */
export const blackCuminSeedOil: Product = {
  id: 'gid://shopify/Product/12',
  handle: 'black-cumin-seed-oil',
  vendor: 'Vitaself',
  title: {
    en: 'Black Cumin Seed Oil',
    tr: 'Çörek Otu Yağı',
    de: 'Schwarzkümmelöl',
    ru: 'Масло чёрного тмина',
  },
  subtitle: {
    en: '1000 mg Nigella sativa oil. 90 softgels.',
    tr: '1000 mg çörek otu (Nigella sativa) yağı. 90 yumuşak kapsül.',
    de: '1000 mg Nigella-sativa-Öl. 90 Weichkapseln.',
    ru: '1000 мг масла чёрного тмина (Nigella sativa). 90 мягких капсул.',
  },
  description: {
    en: 'Cold-pressed Nigella sativa (black cumin) seed oil at 1000 mg per softgel — a traditional seed oil in a measured daily capsule, third-party tested batch by batch.',
    tr: 'Serviste 1000 mg soğuk pres çörek otu (Nigella sativa) yağı — geleneksel tohum yağı, ölçülü günlük kapsülde. Her parti bağımsız test edilir.',
    de: 'Kaltgepresstes Nigella-sativa-Öl (Schwarzkümmel) mit 1000 mg pro Weichkapsel — traditionelles Samenöl in einer dosierten Tageskapsel, Charge für Charge unabhängig geprüft.',
    ru: 'Холоднопрессованное масло семян Nigella sativa (чёрный тмин) по 1000 мг в мягкой капсуле — традиционное масло в отмеренной суточной капсуле. Каждая партия проходит независимую проверку.',
  },
  badge: { en: 'New', tr: 'Yeni', de: 'Neu', ru: 'Новинка' },
  category: { en: 'Botanicals', tr: 'Bitkisel', de: 'Botanicals', ru: 'Растительные' },
  focus: [
    purpose(
      'Immune system support',
      'Bağışıklık sistemi desteği',
      'Unterstützung des Immunsystems',
      'Поддержка иммунной системы',
    ),
    purpose(
      'Antioxidant coverage from seed oil',
      'Tohum yağından antioksidan destek',
      'Antioxidative Abdeckung durch Samenöl',
      'Антиоксидантная поддержка из масла семян',
    ),
    purpose(
      'Daily botanical wellness in a measured capsule',
      'Ölçülü kapsülde günlük bitkisel denge',
      'Tägliches botanisches Wohlbefinden in einer dosierten Kapsel',
      'Ежедневный растительный баланс в отмеренной капсуле',
    ),
  ],
  highlights: [
    {
      en: '1000 mg Nigella sativa oil per softgel',
      tr: 'Kapsülde 1000 mg çörek otu yağı',
      de: '1000 mg Nigella-sativa-Öl pro Weichkapsel',
      ru: '1000 мг масла Nigella sativa в капсуле',
    },
    {
      en: '90 softgels',
      tr: '90 yumuşak kapsül',
      de: '90 Weichkapseln',
      ru: '90 мягких капсул',
    },
    {
      en: 'Single-ingredient seed oil',
      tr: 'Tek içerikli tohum yağı',
      de: 'Einzelzutaten-Samenöl',
      ru: 'Масло из одного ингредиента',
    },
    {
      en: 'Third-party tested every batch',
      tr: 'Her parti bağımsız test',
      de: 'Jede Charge unabhängig geprüft',
      ru: 'Каждая партия проходит независимую проверку',
    },
  ],
  composition: [
    {
      name: {
        en: 'Nigella sativa seed oil',
        tr: 'Çörek otu tohumu yağı',
        de: 'Nigella-sativa-Samenöl',
        ru: 'Масло семян Nigella sativa',
      },
      dose: doseLabel('1000 mg'),
      note: {
        en: 'Black cumin seed oil in a softgel — one measured serving, no blend.',
        tr: 'Yumuşak kapsülde çörek otu yağı — tek ölçülü servis, karışım yok.',
        de: 'Schwarzkümmelöl in einer Weichkapsel — eine dosierte Portion, keine Mischung.',
        ru: 'Масло чёрного тмина в мягкой капсуле — одна отмеренная порция, без смеси.',
      },
    },
  ],
  activesCount: 1,
  featuredImage: {
    url: '/black-cumin/hero.png',
    altText: 'Vitaself Çörek Otu Yağı kutusu — 1000 mg, 90 softgel',
  },
  images: [
    { url: '/black-cumin/hero.png', altText: 'Vitaself Black Cumin Seed Oil ürün görseli' },
    { url: '/black-cumin/packshot.png', altText: 'Vitaself Black Cumin Seed Oil kutu packshot' },
    { url: '/black-cumin/lifestyle.png', altText: 'Vitaself Black Cumin Seed Oil lifestyle çekimi' },
  ],
  rating: { value: 4.6, count: 142 },
  servingsPerContainer: 90,
  variants: [
    {
      id: 'gid://shopify/ProductVariant/122',
      title: 'Default',
      price: { usd: 27, try: 750 },
      compareAtPrice: null,
      availableForSale: true,
    },
  ],
  stackWith: ['omega-3', 'iron-c'],
  crossSells: [
    {
      handle: 'omega-3',
      reason: {
        en: 'Pair two oil-based formulas for daily lipid coverage.',
        tr: 'Günlük yağ asidi kapsamı için iki yağ bazlı formülü eşleyin.',
        de: 'Kombinieren Sie zwei ölbasierte Formeln für die tägliche Lipidabdeckung.',
        ru: 'Сочетайте две масляные формулы для ежедневного покрытия липидами.',
      },
    },
    {
      handle: 'iron-c',
      reason: {
        en: 'Add iron and vitamin C for energy and immune coverage.',
        tr: 'Enerji ve bağışıklık için demir ve C vitamini ekleyin.',
        de: 'Ergänzen Sie mit Eisen und Vitamin C für Energie und Immunität.',
        ru: 'Добавьте железо и витамин C для энергии и иммунитета.',
      },
    },
  ],
  relatedHandles: ['omega-3', 'iron-c', 'ginkgo-biloba'],
}

/** Elemental demir + C vitamini kapsülü. */
export const ironC: Product = {
  id: 'gid://shopify/Product/13',
  handle: 'iron-c',
  vendor: 'Vitaself',
  title: { en: 'Iron-C', tr: 'Demir-C', de: 'Eisen-C', ru: 'Железо-C' },
  subtitle: {
    en: '17 mg elemental iron + 500 mg vitamin C. 60 capsules.',
    tr: '17 mg elemental demir + 500 mg C vitamini. 60 kapsül.',
    de: '17 mg elementares Eisen + 500 mg Vitamin C. 60 Kapseln.',
    ru: '17 мг элементарного железа + 500 мг витамина C. 60 капсул.',
  },
  description: {
    en: 'Elemental iron at 17 mg with 500 mg vitamin C to support absorption — gluten-free, sugar-free, 60 capsules. Formulated for people who need iron without a full multivitamin.',
    tr: 'Emilimi desteklemek için 17 mg elemental demir ve 500 mg C vitamini — glutensiz, şekersiz, 60 kapsül. Tam multivitamin istemeyenler için demir formülü.',
    de: '17 mg elementares Eisen plus 500 mg Vitamin C für die Aufnahme — glutenfrei, zuckerfrei, 60 Kapseln. Für alle, die Eisen ohne ein vollständiges Multivitamin brauchen.',
    ru: '17 мг элементарного железа и 500 мг витамина C для усвоения — без глютена и сахара, 60 капсул. Для тех, кому нужно железо без полного мультивитамина.',
  },
  badge: { en: 'New', tr: 'Yeni', de: 'Neu', ru: 'Новинка' },
  category: { en: 'Minerals', tr: 'Mineraller', de: 'Mineralstoffe', ru: 'Минералы' },
  focus: [
    purpose(
      'Supports iron stores and oxygen transport',
      'Demir deposunu ve oksijen taşınmasını destekler',
      'Unterstützt Eisenspeicher und Sauerstofftransport',
      'Поддерживает запасы железа и транспорт кислорода',
    ),
    purpose(
      'Helps with tiredness linked to low iron',
      'Düşük demirle ilişkili yorgunlukta destek',
      'Hilft bei Müdigkeit im Zusammenhang mit niedrigem Eisen',
      'Помогает при усталости, связанной с низким железом',
    ),
    purpose(
      'Vitamin C to aid iron absorption',
      'Demir emilimi için C vitamini',
      'Vitamin C zur Unterstützung der Eisenaufnahme',
      'Витамин C для усвоения железа',
    ),
  ],
  highlights: [
    {
      en: '17 mg elemental iron per serving',
      tr: 'Serviste 17 mg elemental demir',
      de: '17 mg elementares Eisen pro Portion',
      ru: '17 мг элементарного железа на порцию',
    },
    {
      en: '500 mg vitamin C for absorption',
      tr: 'Emilim için 500 mg C vitamini',
      de: '500 mg Vitamin C für die Aufnahme',
      ru: '500 мг витамина C для усвоения',
    },
    {
      en: 'Gluten-free and sugar-free',
      tr: 'Glutensiz ve şekersiz',
      de: 'Glutenfrei und zuckerfrei',
      ru: 'Без глютена и сахара',
    },
    {
      en: '60 capsules',
      tr: '60 kapsül',
      de: '60 Kapseln',
      ru: '60 капсул',
    },
  ],
  composition: [
    {
      name: { en: 'Elemental iron', tr: 'Elemental demir', de: 'Elementares Eisen', ru: 'Элементарное железо' },
      dose: doseLabel('17 mg'),
      note: {
        en: 'A measured iron dose for people who need iron without a full multi.',
        tr: 'Tam multi olmadan demir ihtiyacı olanlar için ölçülü doz.',
        de: 'Eine dosierte Eisenmenge für alle, die Eisen ohne ein volles Multi brauchen.',
        ru: 'Отмеренная доза железа для тех, кому оно нужно без полного мультивитамина.',
      },
    },
    {
      name: { en: 'Vitamin C', tr: 'C Vitamini', de: 'Vitamin C', ru: 'Витамин C' },
      dose: doseLabel('500 mg'),
      note: {
        en: 'Included to support non-heme iron absorption.',
        tr: 'Hem olmayan demir emilimini desteklemek için eklendi.',
        de: 'Enthalten, um die Aufnahme von Nicht-Häm-Eisen zu unterstützen.',
        ru: 'Добавлен для поддержки усвоения негемового железа.',
      },
    },
  ],
  activesCount: 2,
  featuredImage: {
    url: '/iron-c/hero.png',
    altText: 'Vitaself Iron-C kutusu — 17 mg demir, 500 mg C vitamini',
  },
  images: [
    { url: '/iron-c/hero.png', altText: 'Vitaself Iron-C ürün görseli' },
    { url: '/iron-c/packshot.png', altText: 'Vitaself Iron-C kutu packshot' },
    { url: '/iron-c/lifestyle.png', altText: 'Vitaself Iron-C lifestyle çekimi' },
  ],
  rating: { value: 4.7, count: 193 },
  servingsPerContainer: 60,
  variants: [
    {
      id: 'gid://shopify/ProductVariant/132',
      title: 'Default',
      price: { usd: 27, try: 750 },
      compareAtPrice: null,
      availableForSale: true,
    },
  ],
  stackWith: ['multivitamin-women', 'vitamin-d3-k2'],
  crossSells: [
    {
      handle: 'multivitamin-women',
      reason: {
        en: 'Cover folate, biotin, and the rest of the daily baseline.',
        tr: 'Folat, biotin ve günlük temel ihtiyacın kalanını tamamlayın.',
        de: 'Decken Sie Folat, Biotin und den Rest der Tagesgrundlage ab.',
        ru: 'Закройте фолат, биотин и остальные ежедневные основы.',
      },
    },
    {
      handle: 'vitamin-d3-k2',
      reason: {
        en: 'Add D3 and K2 for bone and immune signalling.',
        tr: 'Kemik ve bağışıklık sinyali için D3 ve K2 ekleyin.',
        de: 'Ergänzen Sie mit D3 und K2 für Knochen- und Immunsignale.',
        ru: 'Добавьте D3 и K2 для костной и иммунной сигнализации.',
      },
    },
  ],
  relatedHandles: ['multivitamin-women', 'vitamin-d3-k2', 'black-cumin-seed-oil'],
}

/** Katalogdaki tüm ürünler (vitrin sırası). */
export const products: Product[] = [
  dailyFoundation,
  sleepDepth,
  algalOmega,
  magnesium,
  omega3,
  multivitaminMen,
  multivitaminWomen,
  glucosamineComplex,
  vitaminD3K2,
  ginkgoBiloba,
  blackCuminSeedOil,
  ironC,
  essentialsTrio,
]

/** Şimdilik UI’da gösterilmeyen ürün handle’ları. */
export const HIDDEN_PRODUCT_HANDLES = new Set([
  'daily-foundation',
  'sleep-depth',
  'algal-omega',
  'essentials-trio',
])

/** Ürünün vitrinde görünür olup olmadığını döner. */
export function isProductVisible(handle: string): boolean {
  return !HIDDEN_PRODUCT_HANDLES.has(handle)
}

/** Görünür ürünleri filtreler. */
export function filterVisibleProducts(catalog: Product[]): Product[] {
  return catalog.filter((product) => isProductVisible(product.handle))
}

/** UI’da listelenen statik ürünler. */
export const visibleProducts = filterVisibleProducts(products)

/** Handle ile ürün bulur; yoksa null döner. */
export function getProduct(handle: string, catalog: Product[] = products): Product | null {
  return catalog.find((product) => product.handle === handle) ?? null
}

/** Ürünün ilişkili / cross-sell listesini döner (gizli ürünler hariç). */
export function getRelatedProducts(product: Product, catalog: Product[] = products): Product[] {
  return product.relatedHandles
    .map((handle) => getProduct(handle, catalog))
    .filter((item): item is Product => item !== null && isProductVisible(item.handle))
}

/** Stack / FBT önerisi ürünlerini döner (gizli ürünler hariç). */
export function getStackProducts(product: Product): Product[] {
  return product.stackWith
    .map((handle) => getProduct(handle))
    .filter((item): item is Product => item !== null && isProductVisible(item.handle))
}

export type CrossSellOffer = {
  product: Product
  reason: LocaleCopy
}

/** Cross-sell add-on listesini ürün + neden metniyle döner (gizli ürünler hariç). */
export function getCrossSellOffers(
  product: Product,
  catalog: Product[] = products,
): CrossSellOffer[] {
  return product.crossSells
    .map((entry) => {
      const offer = getProduct(entry.handle, catalog)
      if (!offer || !isProductVisible(offer.handle)) return null
      return { product: offer, reason: entry.reason }
    })
    .filter((item): item is CrossSellOffer => Boolean(item))
}

/** Ürünün formül aktiflerini döner; tanımsızsa boş dizi. */
export function getComposition(product: Product): FormulaActive[] {
  return product.composition ?? []
}

/** Ürünün varsayılan (tek) varyantını döndürür. */
export function defaultVariant(product: Product): ProductVariant {
  return product.variants[0]
}

export type ResolvedVariant = {
  product: Product
  variant: ProductVariant
}

/** Variant GID ile ürün + varyant çözümler. */
export function findVariantById(
  variantId: string,
  catalog: Product[] = products,
): ResolvedVariant | null {
  for (const product of catalog) {
    const variant = product.variants.find((item) => item.id === variantId)
    if (variant) {
      return { product, variant }
    }
  }
  return null
}

/**
 * Sepet satırını çözümler: önce variantId, yoksa handle ile varsayılan varyant.
 * Shopify merge sonrası GID’ler değişince eski/yeni ID uyumsuzluğunu yumuşatır.
 */
export function resolveCartLine(
  line: { variantId: string; handle?: string },
  catalog: Product[] = products,
): ResolvedVariant | null {
  const byId = findVariantById(line.variantId, catalog)
  if (byId) return byId
  if (!line.handle) return null
  const product = getProduct(line.handle, catalog)
  if (!product) return null
  return { product, variant: defaultVariant(product) }
}

/** Flat shipping ücreti (eşik altı). */
export const FLAT_SHIPPING: Money = { usd: 8, try: 149 }

/** Ücretsiz kargo eşiği (dil bağımsız Money). */
export const FREE_SHIPPING_THRESHOLD: Money = { usd: 60, try: 1500 }

/** Yasal ve pazarlama metinlerinde TRY tutarı: 1.500 ₺ / 149 ₺. */
export function formatTryAmount(amount: number): string {
  return `${amount.toLocaleString('tr-TR')} ₺`
}

/** Stack için varsayılan indirim yüzdesi. */
export const STACK_DISCOUNT_PERCENT = 12

/** Miktar bazlı indirim yüzdesi (PDP ve sepet ortak). */
export function quantityDiscountPercent(quantity: number): number {
  if (quantity >= 3) return 12
  if (quantity >= 2) return 8
  return 0
}

/** Satır toplamını miktar indirimiyle hesaplar. */
export function lineTotal(price: Money, quantity: number): Money {
  const raw = multiplyMoney(price, quantity)
  const percent = quantityDiscountPercent(quantity)
  return percent > 0 ? discountMoney(raw, percent) : raw
}

/** Miktar indiriminden elde edilen tasarrufu para birimi olarak döndürür. */
export function quantitySavingsAmount(price: Money, quantity: number): Money {
  const percent = quantityDiscountPercent(quantity)
  if (percent === 0) return { usd: 0, try: 0 }
  const raw = multiplyMoney(price, quantity)
  const discounted = discountMoney(raw, percent)
  return {
    usd: Math.round((raw.usd - discounted.usd) * 100) / 100,
    try: Math.round(raw.try - discounted.try),
  }
}

/** Sepet satırlarından ara toplam hesaplar (miktar indirimli). */
export function cartSubtotal(
  lines: { variantId: string; quantity: number; handle?: string }[],
  catalog: Product[] = products,
): Money {
  return lines.reduce(
    (sum, line) => {
      const resolved = resolveCartLine(line, catalog)
      if (!resolved) return sum
      return addMoney(sum, lineTotal(resolved.variant.price, line.quantity))
    },
    { usd: 0, try: 0 },
  )
}

/** Ara toplama göre kargo tutarını hesaplar. */
export function shippingForSubtotal(subtotal: Money): Money {
  if (subtotal.usd >= FREE_SHIPPING_THRESHOLD.usd || subtotal.try >= FREE_SHIPPING_THRESHOLD.try) {
    return { usd: 0, try: 0 }
  }
  return FLAT_SHIPPING
}
