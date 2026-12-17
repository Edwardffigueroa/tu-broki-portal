import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { CATALOG_SECTIONS, getCatalogSection } from '@/web/features/servicios/catalog-sections'
import { ServicioSeccionPage } from '@/web/features/servicios/servicio-seccion-page'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return CATALOG_SECTIONS.map((section) => ({ slug: section.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const section = getCatalogSection((await params).slug)
  return {
    title: section?.title ?? 'Servicios',
    robots: { index: false, follow: false },
  }
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  if (!getCatalogSection(slug)) notFound()

  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-4" aria-busy="true">
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      }
    >
      <ServicioSeccionPage slug={slug} />
    </Suspense>
  )
}
