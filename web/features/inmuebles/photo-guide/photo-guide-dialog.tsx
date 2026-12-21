'use client'

import { useMemo, useState } from 'react'
import { BrandButton } from '@/shared/components/ui/brand-button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { Icon } from '@/shared/components/ui/icon'
import { cn } from '@/shared/lib/utils'
import {
  INTRO_RULES,
  PROPERTY_TYPES,
  guideTypeFor,
  zonesForPropertyType,
  type PropertyTypeKey,
  type ResolvedGuideZone,
} from './guide-data'

function Example({ src, label, ok }: { src?: string; label: string; ok: boolean }) {
  return (
    <figure
      className={cn(
        'overflow-hidden rounded-2xl border bg-muted/40',
        ok ? 'border-emerald-200' : 'border-destructive/20'
      )}
    >
      <figcaption
        className={cn(
          'flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide',
          ok ? 'bg-emerald-50 text-emerald-700' : 'bg-destructive/10 text-destructive'
        )}
      >
        <Icon name={ok ? 'check_circle' : 'cancel'} size={14} />
        {ok ? 'Así sí' : 'Así no'}
      </figcaption>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- static examples, sized by the container
        <img
          src={src}
          alt={`${ok ? 'Ejemplo correcto' : 'Ejemplo a evitar'}: ${label}`}
          loading="lazy"
          className="aspect-[3/2] w-full object-cover"
        />
      ) : (
        <div className="flex aspect-[3/2] items-center justify-center p-4 text-center text-xs text-muted-foreground">
          Sin ejemplo para este tipo
        </div>
      )}
    </figure>
  )
}

function Tips({ items, ok }: { items: string[]; ok: boolean }) {
  return (
    <div className={cn('rounded-2xl p-3', ok ? 'bg-emerald-50' : 'bg-destructive/5')}>
      <p className={cn('mb-1.5 text-[11px] font-bold uppercase tracking-wide', ok ? 'text-emerald-700' : 'text-destructive')}>
        {ok ? 'Haz esto' : 'Evita esto'}
      </p>
      <ul className="space-y-1 text-sm text-foreground">
        {items.map((item) => (
          <li key={item} className="flex gap-1.5">
            <span aria-hidden="true">{ok ? '✓' : '✕'}</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Zone({ zone }: { zone: ResolvedGuideZone }) {
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Example src={zone.ok} label={zone.label} ok />
        <Example src={zone.bad} label={zone.label} ok={false} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Tips items={zone.tips.do} ok />
        <Tips items={zone.tips.dont} ok={false} />
      </div>
    </div>
  )
}

export function PhotoGuideDialog({
  open,
  onOpenChange,
  propertyType,
  onDone,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  propertyType: string
  onDone?: () => void
}) {
  const [picked, setPicked] = useState<PropertyTypeKey | null>(null)
  const type = picked ?? guideTypeFor(propertyType)
  const zones = useMemo(() => zonesForPropertyType(type), [type])
  const [active, setActive] = useState(0)
  const zone = zones[Math.min(active, zones.length - 1)]

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (!next) {
          setPicked(null)
          setActive(0)
        }
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Guía fotográfica</DialogTitle>
          <DialogDescription>
            Fotos que sí venden el arriendo, sin equipo profesional: celular, luz y orden. Revisa zona por zona.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-2xl bg-primary/5 p-4">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-primary">Antes de tomar las fotos</p>
          <ul className="space-y-1.5 text-sm text-foreground">
            {INTRO_RULES.map((rule) => (
              <li key={rule} className="flex gap-2">
                <span className="font-bold text-primary" aria-hidden="true">
                  •
                </span>
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wide text-on-surface-variant">Tipo de inmueble</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Tipo de inmueble para la guía">
            {PROPERTY_TYPES.map((item) => (
              <button
                key={item.key}
                type="button"
                role="radio"
                aria-checked={type === item.key}
                onClick={() => {
                  setPicked(item.key)
                  setActive(0)
                }}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-sm transition-colors',
                  type === item.key
                    ? 'border-primary bg-primary/10 font-semibold text-foreground'
                    : 'border-border text-muted-foreground hover:border-primary/50'
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Zonas">
            {zones.map((item, index) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={item.key === zone?.key}
                onClick={() => setActive(index)}
                className={cn(
                  'shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors',
                  item.key === zone?.key ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/70'
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
          {zone ? <Zone zone={zone} /> : null}
          <div className="flex items-center justify-between text-sm">
            <button
              type="button"
              className="flex items-center gap-1 font-semibold text-muted-foreground hover:text-primary disabled:opacity-40"
              disabled={active <= 0}
              onClick={() => setActive((value) => Math.max(0, value - 1))}
            >
              <Icon name="chevron_left" size={18} />
              Anterior
            </button>
            <span className="text-xs text-muted-foreground">
              {Math.min(active, zones.length - 1) + 1} de {zones.length}
            </span>
            <button
              type="button"
              className="flex items-center gap-1 font-semibold text-muted-foreground hover:text-primary disabled:opacity-40"
              disabled={active >= zones.length - 1}
              onClick={() => setActive((value) => Math.min(zones.length - 1, value + 1))}
            >
              Siguiente
              <Icon name="chevron_right" size={18} />
            </button>
          </div>
        </div>

        <BrandButton
          type="button"
          fullWidth
          onClick={() => {
            onOpenChange(false)
            onDone?.()
          }}
        >
          Ya entendí, subir mis fotos
        </BrandButton>
      </DialogContent>
    </Dialog>
  )
}
