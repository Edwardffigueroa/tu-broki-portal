'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { BrandButton } from '@/shared/components/ui/brand-button'
import { Typography } from '@/shared/components/ui/typography'
import { safeNextPath } from '@/shared/lib/safe-next-path'
import { useMe } from '@/web/use-queries/hooks/use-me'
import { useProperty, usePropertyPhotos } from '@/web/use-queries/hooks/use-properties'
import { InmuebleFichaForm } from '@/web/features/inmuebles/inmueble-ficha-form'
import { fichaLocationMatches, fichaPath, resolveFichaStep } from '@/web/features/inmuebles/ficha/ficha-steps'

export function InmuebleFichaPage({ propertyId }: { propertyId?: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const caseId = searchParams.get('caseId')
  const replace = searchParams.get('replace') === '1'
  const volver = safeNextPath(searchParams.get('volver'))
  const pasoRaw = searchParams.get('paso')
  const seccion = searchParams.get('seccion')
  const step = resolveFichaStep(pasoRaw, seccion)
  const me = useMe()
  const propertyQuery = useProperty(propertyId ?? '')
  const photos = usePropertyPhotos(propertyId ?? '')

  useEffect(() => {
    const next = { propertyId, paso: step, caseId, volver, replace }
    if (fichaLocationMatches({ pathname, searchParams }, next)) return
    router.replace(fichaPath(next))
  }, [pathname, searchParams, propertyId, step, caseId, volver, replace, router])

  if (me.isLoading || (propertyId && propertyQuery.isLoading)) {
    return (
      <div className="mx-auto w-full max-w-lg space-y-4 lg:max-w-none" aria-busy="true">
        <Skeleton className="h-28 w-full rounded-3xl" />
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    )
  }

  if (propertyId && (propertyQuery.isError || !propertyQuery.data)) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl bg-card p-8 text-center shadow-sm">
        <Typography as="h1" variant="h3">
          No encontramos este inmueble
        </Typography>
        <Typography variant="muted" className="mt-2">
          Puede que ya no esté en tu cuenta.
        </Typography>
        <div className="mt-4 flex justify-center gap-2">
          <Link
            href="/mis-inmuebles"
            className="inline-flex h-9 items-center rounded-md border border-brand-primary px-4 text-sm font-medium text-brand-primary"
          >
            Volver a la lista
          </Link>
          {propertyQuery.isError ? (
            <BrandButton type="button" onClick={() => void propertyQuery.refetch()}>
              Reintentar
            </BrandButton>
          ) : null}
        </div>
      </div>
    )
  }

  return (
    <InmuebleFichaForm
      key={propertyId ?? `nuevo-${caseId ?? 'x'}`}
      propertyId={propertyId ?? null}
      property={propertyQuery.data ?? null}
      me={me.data}
      photoCount={photos.data?.length ?? 0}
      step={step}
      caseId={caseId}
      replace={replace}
      volver={volver}
    />
  )
}
