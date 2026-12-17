'use client'

import { createContext, useContext, useMemo } from 'react'
import { useRouter } from 'next/navigation'

const ListingEmbedContext = createContext<{ open: () => void } | null>(null)

export function useListingEmbed() {
  return useContext(ListingEmbedContext)
}

export function ListingEmbedHost({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const value = useMemo(
    () => ({
      open: () => router.push('/mis-inmuebles/nuevo'),
    }),
    [router]
  )

  return <ListingEmbedContext.Provider value={value}>{children}</ListingEmbedContext.Provider>
}
