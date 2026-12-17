'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, useWatch, type FieldPath } from 'react-hook-form'
import { toast } from 'sonner'
import { Form } from '@/shared/components/ui/form'
import { BrandButton } from '@/shared/components/ui/brand-button'
import { Icon } from '@/shared/components/ui/icon'
import { Typography } from '@/shared/components/ui/typography'
import type { OwnerProperty, PortalUser } from '@/shared/types/portal'
import { checkoutErrorMessage } from '@/web/use-queries/hooks/use-checkout'
import { FichaPropertyCard } from '@/web/features/inmuebles/components/ficha-property-card'
import { FichaStepper } from '@/web/features/inmuebles/components/ficha-stepper'
import { FichaStepBody } from '@/web/features/inmuebles/components/ficha-step-body'
import {
  FICHA_STEPS,
  fichaPath,
  fichaStepMeta,
  nextFichaStep,
  prevFichaStep,
  stepAfterClick,
  type FichaStepId,
} from '@/web/features/inmuebles/ficha/ficha-steps'
import { issuesForStep, stepLooksComplete, type FichaIssue } from '@/web/features/inmuebles/schemas/ficha-form-schema'
import { fichaValuesFromSources, type FichaValues } from '@/web/features/inmuebles/ficha/ficha-values'
import { progressForProperty } from '@/web/features/inmuebles/ficha/ficha-progress'
import { useFichaSave } from '@/web/features/inmuebles/ficha/use-ficha-save'

function applyIssues(
  setError: (name: FieldPath<FichaValues>, error: { type: 'manual'; message: string }) => void,
  issues: FichaIssue[]
) {
  for (const issue of issues) {
    if (!issue.path || issue.path === 'images') {
      if (issue.path === 'images') toast.error(issue.message)
      continue
    }
    setError(issue.path as FieldPath<FichaValues>, { type: 'manual', message: issue.message })
  }
}

export function InmuebleFichaForm({
  propertyId,
  property,
  me,
  photoCount,
  step,
  caseId,
  replace = false,
  volver,
}: {
  propertyId: string | null
  property: OwnerProperty | null
  me: PortalUser | undefined
  photoCount: number
  step: FichaStepId
  caseId: string | null
  replace?: boolean
  volver: string | null
}) {
  const router = useRouter()
  const save = useFichaSave()
  const [saving, setSaving] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const defaults = useMemo(() => fichaValuesFromSources(property, me), [property, me])
  const form = useForm<FichaValues>({
    defaultValues: defaults,
    mode: 'onBlur',
  })
  const values = useWatch({ control: form.control }) as FichaValues
  const meta = fichaStepMeta(step)
  const complete = useMemo(
    () =>
      Object.fromEntries(FICHA_STEPS.map((item) => [item.id, stepLooksComplete(item.id, values, photoCount)])) as Record<
        FichaStepId,
        boolean
      >,
    [values, photoCount]
  )

  useEffect(() => {
    headingRef.current?.focus()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [step])

  function goUrl(next: FichaStepId, id = propertyId) {
    router.replace(fichaPath({ propertyId: id, paso: next, caseId, volver, replace }))
  }

  async function persistCurrent(current: FichaStepId) {
    if (!propertyId) return
    await save.saveStep(propertyId, current, form.getValues(), me)
  }

  async function createAndContinue(dest: FichaStepId) {
    const current = form.getValues()
    const id = await save.createDraft(caseId, current, { replace })
    await save.saveCreateExtras(id, current, me)
    toast.success(
      caseId
        ? 'Guardamos el borrador y lo dejamos en tu servicio.'
        : 'Borrador listo. Sigue con los detalles cuando quieras.'
    )
    if (!caseId && volver) {
      const sep = volver.includes('?') ? '&' : '?'
      router.replace(`${volver}${sep}vincular=${encodeURIComponent(id)}`)
      return
    }
    router.replace(fichaPath({ propertyId: id, paso: dest, caseId, volver, replace }))
  }

  async function onSelectStep(target: FichaStepId) {
    const next = stepAfterClick(target)
    if (next === step) return
    if (propertyId) {
      try {
        await persistCurrent(step)
      } catch (error) {
        toast.error(error instanceof Error ? checkoutErrorMessage(error.message) : 'No pudimos guardar')
      }
    }
    goUrl(next)
  }

  async function onNext() {
    const currentValues = form.getValues()
    const issues = issuesForStep(step, currentValues, {
      photoCount,
      requirePhotos: Boolean(propertyId),
    })
    if (issues.length > 0) {
      applyIssues(form.setError, issues)
      toast.error(issues[0]?.message ?? 'Revisa este paso')
      return
    }
    setSaving(true)
    try {
      if (!propertyId) {
        if (step === 'tipo') {
          goUrl('ubicacion')
          return
        }
        if (step !== 'ubicacion' && issuesForStep('ubicacion', currentValues).length > 0) {
          toast.error('Completa la dirección, el complemento y la ciudad para guardar el borrador.')
          goUrl('ubicacion')
          return
        }
        await createAndContinue(nextFichaStep(step) ?? 'detalles')
        return
      }
      await persistCurrent(step)
      const next = nextFichaStep(step)
      if (next) goUrl(next)
      else toast.success('Guardamos este paso.')
    } catch (error) {
      toast.error(error instanceof Error ? checkoutErrorMessage(error.message) : 'No pudimos guardar')
    } finally {
      setSaving(false)
    }
  }

  function onBack() {
    const prev = prevFichaStep(step)
    if (prev) {
      goUrl(prev)
      return
    }
    router.push(volver ?? '/mis-inmuebles')
  }

  const progress = progressForProperty(property, photoCount)
  const pending = saving || save.pending
  const nextLabel = nextFichaStep(step) ? 'Siguiente' : 'Guardar'

  const backLabel = prevFichaStep(step)
    ? 'Atrás'
    : volver?.startsWith('/servicios')
      ? 'Volver al servicio'
      : 'Inmuebles'

  return (
    <div className="relative mx-auto w-full max-w-lg pb-10">
      <button
        type="button"
        onClick={onBack}
        className="relative -ml-2 mb-4 flex items-center gap-1 rounded-full px-2 py-1 text-muted-foreground transition hover:text-primary"
      >
        <Icon name="arrow_back_ios" size={18} />
        <span className="text-[12px] font-semibold">{backLabel}</span>
      </button>

      {property ? (
        <FichaPropertyCard
          property={property}
          progress={progress}
          canPublish={property.status === 'pending' && !caseId}
          className="mb-5"
        />
      ) : null}

      <Typography as="p" variant="caption" className="mb-1 font-bold uppercase tracking-wider text-primary">
        {propertyId ? `Ficha · ${fichaStepMeta(step).label}` : `Alta de inmueble · ${FICHA_STEPS.findIndex((item) => item.id === step) + 1}/6`}
      </Typography>
      <h1 ref={headingRef} tabIndex={-1} className="text-[28px] font-extrabold tracking-tight text-foreground outline-none">
        {meta.title}
      </h1>
      <Typography variant="muted" className="mt-1 mb-4">
        {meta.subtitle}
      </Typography>

      <FichaStepper step={step} complete={complete} onSelect={(target) => void onSelectStep(target)} className="mb-5" />

      <Form {...form}>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            void onNext()
          }}
        >
          <div className="relative overflow-hidden rounded-[28px] bg-card p-5 shadow-sm sm:p-6">
            <FichaStepBody step={step} propertyId={propertyId} />
          </div>
          <div className="mt-5 flex flex-col gap-2.5">
            <BrandButton type="submit" fullWidth loading={pending} loadingText="Guardando…" disabled={pending}>
              {nextLabel}
              <Icon name="arrow_forward" size={18} />
            </BrandButton>
          </div>
        </form>
      </Form>
    </div>
  )
}
