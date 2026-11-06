'use client'

import { useEffect } from 'react'
import { Icon } from '@/shared/components/ui/icon'

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[portal]', error)
  }, [error])

  return (
    <div className="mx-auto flex max-w-md flex-col items-center rounded-3xl bg-white p-8 text-center bubble-shadow">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-error-container text-destructive">
        <Icon name="error" size={24} />
      </div>
      <h2 className="text-[18px] font-bold text-on-surface">Algo salió mal</h2>
      <p className="mt-1 text-[14px] text-on-surface-variant">
        No pudimos cargar esta vista. Intenta de nuevo.
      </p>
      <button
        type="button"
        onClick={reset}
        className="motion-press mt-5 rounded-full bg-primary px-6 py-2.5 text-[13px] font-bold text-white"
      >
        Reintentar
      </button>
    </div>
  )
}
