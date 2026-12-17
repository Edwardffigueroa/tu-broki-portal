'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { PublicarGratisPage } from '@/web/features/inmuebles/publicar/publicar-gratis-page'

const ListingEmbedContext = createContext<{ open: () => void } | null>(null)

export function useListingEmbed() {
  return useContext(ListingEmbedContext)
}

export function ListingEmbedHost({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const value = useMemo(() => ({ open: () => setOpen(true) }), [])

  useEffect(() => {
    if (!open) return
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [open])

  if (open) {
    return <PublicarGratisPage onCancel={close} />
  }

  return <ListingEmbedContext.Provider value={value}>{children}</ListingEmbedContext.Provider>
}
