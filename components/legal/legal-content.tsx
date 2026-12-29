'use client'

import type { ReactNode } from 'react'
import { useLanguage } from '@/lib/i18n'

type LegalContentProps = {
  tr: ReactNode
  en: ReactNode
}

/** Yasal sayfa gövdesini aktif dile göre (TR veya EN) gösterir. */
export function LegalContent({ tr, en }: LegalContentProps) {
  const { lang } = useLanguage()
  return <>{lang === 'tr' ? tr : en}</>
}

type LegalSectionProps = {
  title: string
  children: ReactNode
  /** Menüden doğrudan bölüme gitmek için sayfa içi bağlantı. */
  id?: string
}

/** Yasal metin bölümü. */
export function LegalSection({ title, children, id }: LegalSectionProps) {
  return (
    <section id={id} className="scroll-mt-32 space-y-3">
      <h2 className="text-foreground text-base font-medium tracking-tight">{title}</h2>
      <div className="space-y-3">{children}</div>
    </section>
  )
}
