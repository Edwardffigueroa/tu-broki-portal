'use client'

import { Icon } from '@/shared/components/ui/icon'
import { useMyServices } from '@/web/use-queries/hooks/use-checkout'
import { ServiceTrackCard } from './service-track-card'
import type { OwnerServiceTrack } from './types'

/**
 * Paid services that still have no property ("Lo agrego después").
 * portal-contratacion-autogestionada.
 */
export function UnlinkedServicesSection({ tracks: propTracks }: { tracks?: OwnerServiceTrack[] } = {}) {
  const { data } = useMyServices()
  const tracks = propTracks ?? (data?.unlinked ?? []).filter((t) => !t.isHistorical && !t.payment)
  if (tracks.length === 0) return null
  const agentByTrackId = new Map<string, string | null>()
  for (const c of data?.cases ?? []) {
    agentByTrackId.set(c.trackId, c.agent?.name ?? null)
  }
  return (
    <section className="flex flex-col gap-3" aria-labelledby="sin-inmueble">
      <div className="flex items-start gap-2 rounded-2xl border border-primary/30 bg-primary-fixed/30 px-4 py-3">
        <Icon name="home_work" className="mt-0.5 shrink-0 text-primary" size={20} />
        <div>
          <h3 id="sin-inmueble" className="text-[14px] font-bold text-on-surface">
            Sin inmueble vinculado
          </h3>
          <p className="text-[12px] text-on-surface-variant">
            Abre el servicio y vincula tu inmueble para que arranquemos con fotos, datos y visitas.
          </p>
        </div>
      </div>
      {tracks.map((track) => (
        <ServiceTrackCard
          key={track.id}
          track={track}
          propertyLabel="Sin inmueble vinculado"
          agentName={agentByTrackId.get(track.id) ?? null}
        />
      ))}
    </section>
  )
}
