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
  type FichaStepId,
} from '@/web/features/inmuebles/ficha/ficha-steps'
import { issuesForStep, stepLooksComplete, type FichaIssue } from '@/web/features/inmuebles/schemas/ficha-form-schema'
import { fichaValuesFromSources, type FichaValues } from '@/web/features/inmuebles/ficha/ficha-values'
import { progressForProperty } from '@/web/features/inmuebles/ficha/ficha-progress'
import { useFichaSave } from '@/web/features/inmuebles/ficha/use-ficha-save'
import { dirtyFichaSteps } from '@/web/features/inmuebles/ficha/ficha-payload'
import {
  backupAge,
  changedValues,
  clearFichaBackup,
  fichaBackupKey,
  readFichaBackup,
  writeFichaBackup,
  type FichaBackup,
} from '@/web/features/inmuebles/ficha/ficha-backup'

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

/** Problems in fields the owner already filled (wrong format), not missing answers. */
function formatIssues(issues: FichaIssue[], values: FichaValues): FichaIssue[] {
  return issues.filter((issue) => {
    const value = values[issue.path as keyof FichaValues]
    if (Array.isArray(value)) return value.length > 0
    if (typeof value === 'string') return value.trim().length > 0
    return false
  })
}

/** Brings the first field with a problem into view and focuses it. */
function revealFirstIssue(issues: FichaIssue[]) {
  const first = issues.find((issue) => issue.path && issue.path !== 'images')
  if (!first) return
  window.requestAnimationFrame(() => {
    const box = document.getElementById(`ficha-${first.path}`)
    if (!box) return
    box.scrollIntoView({ behavior: 'smooth', block: 'center' })
    const focusable = box.querySelector<HTMLElement>('input, textarea, button, [role="combobox"]')
    focusable?.focus({ preventScroll: true })
  })
}

export function InmuebleFichaForm({
  propertyId,
  property,
  me,
  photoCount,
  step: stepFromUrl,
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
  // Changing step is local and instant; the URL follows without a navigation or a save.
  const [step, setStep] = useState<FichaStepId>(stepFromUrl)
  const pendingIssues = useRef<FichaIssue[] | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const defaults = useMemo(() => fichaValuesFromSources(property, me), [property, me])
  const form = useForm<FichaValues>({
    defaultValues: defaults,
    mode: 'onBlur',
  })
  const values = useWatch({ control: form.control }) as FichaValues
  const meta = fichaStepMeta(step)
  const unsavedSteps = dirtyFichaSteps(form.formState.dirtyFields as Record<string, unknown>)
  const hasUnsaved = unsavedSteps.length > 0
  const complete = useMemo(
    () =>
      Object.fromEntries(FICHA_STEPS.map((item) => [item.id, stepLooksComplete(item.id, values, photoCount)])) as Record<
        FichaStepId,
        boolean
      >,
    [values, photoCount]
  )

  // The browser's back/forward or a link can still change ?paso=; follow it.
  const [urlStep, setUrlStep] = useState(stepFromUrl)
  if (urlStep !== stepFromUrl) {
    setUrlStep(stepFromUrl)
    setStep(stepFromUrl)
  }

  // After a failed save, errors clear (or update) as the owner fixes each field.
  const errorKeys = Object.keys(form.formState.errors).join('|')
  useEffect(() => {
    if (!errorKeys) return
    const issues = issuesForStep(step, values, { photoCount, requirePhotos: false })
    const byPath = new Map(issues.map((issue) => [issue.path, issue.message]))
    for (const key of errorKeys.split('|')) {
      const message = byPath.get(key)
      const name = key as FieldPath<FichaValues>
      if (!message) form.clearErrors(name)
      else if (form.getFieldState(name).error?.message !== message) {
        form.setError(name, { type: 'manual', message })
      }
    }
  }, [values, errorKeys, step, photoCount, form])

  // Once you leave a filled field, its format is checked live (empty fields wait for "Guardar y continuar").
  const touchedKeys = Object.keys(form.formState.touchedFields).join('|')
  useEffect(() => {
    if (!touchedKeys) return
    const touched = new Set(touchedKeys.split('|'))
    const issues = formatIssues(issuesForStep(step, values, { photoCount, requirePhotos: false }), values)
    for (const issue of issues) {
      if (!touched.has(issue.path)) continue
      const name = issue.path as FieldPath<FichaValues>
      if (form.getFieldState(name).error?.message !== issue.message) {
        form.setError(name, { type: 'manual', message: issue.message })
      }
    }
  }, [touchedKeys, values, step, photoCount, form])

  // Local copy of unsaved changes, offered back on the next visit.
  const backupKey = fichaBackupKey(propertyId, caseId)
  const [backup, setBackup] = useState<FichaBackup | null>(() =>
    typeof window === 'undefined' ? null : readFichaBackup(backupKey)
  )
  useEffect(() => {
    if (backup) return
    if (!hasUnsaved) {
      clearFichaBackup(backupKey)
      return
    }
    const timer = window.setTimeout(() => {
      writeFichaBackup(backupKey, changedValues(values, form.formState.dirtyFields as Record<string, unknown>))
    }, 600)
    return () => window.clearTimeout(timer)
  }, [values, hasUnsaved, backup, backupKey, form])

  function restoreBackup() {
    if (!backup) return
    for (const [key, value] of Object.entries(backup.values)) {
      form.setValue(key as FieldPath<FichaValues>, value as never, { shouldDirty: true })
    }
    setBackup(null)
    toast.success('Recuperamos tus cambios. Recuerda guardarlos.')
  }

  function discardBackup() {
    clearFichaBackup(backupKey)
    setBackup(null)
  }

  useEffect(() => {
    form.clearErrors()
    const issues = pendingIssues.current
    pendingIssues.current = null
    if (issues) {
      applyIssues(form.setError, issues)
      revealFirstIssue(issues)
      return
    }
    headingRef.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [step, form])

  // Warn before closing the tab with unsaved changes.
  useEffect(() => {
    if (!hasUnsaved) return
    const onUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', onUnload)
    return () => window.removeEventListener('beforeunload', onUnload)
  }, [hasUnsaved])

  function goStep(next: FichaStepId) {
    if (next === step) return
    setStep(next)
    window.history.replaceState(window.history.state, '', fichaPath({ propertyId, paso: next, caseId, volver, replace }))
  }

  /** Shows the problems of `target`, moving there first if needed. Returns true when there were problems. */
  function stopOnIssues(target: FichaStepId, issues: FichaIssue[]): boolean {
    if (issues.length === 0) return false
    const label = fichaStepMeta(target).label
    toast.error(
      issues.length === 1
        ? (issues[0]?.message ?? 'Revisa este paso')
        : `Revisa ${issues.length} campos marcados en rojo${target === step ? '' : ` en ${label}`}`
    )
    if (target === step) {
      applyIssues(form.setError, issues)
      revealFirstIssue(issues)
    } else {
      pendingIssues.current = issues
      goStep(target)
    }
    return true
  }

  async function createAndContinue(dest: FichaStepId) {
    const current = form.getValues()
    const id = await save.createDraft(caseId, current, { replace })
    await save.saveCreateExtras(id, current, me)
    form.reset(current)
    clearFichaBackup(backupKey)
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

  /** Explicit save. `advance` also checks the current step in full and moves to the next one. */
  async function onSave(advance: boolean) {
    const current = form.getValues()
    const next = nextFichaStep(step)

    if (advance) {
      const own = issuesForStep(step, current, { photoCount, requirePhotos: Boolean(propertyId) })
      if (stopOnIssues(step, own)) return
    }

    // Other changed sections can be saved half-done; only badly written values stop the save.
    const dirty = dirtyFichaSteps(form.formState.dirtyFields as Record<string, unknown>)
    for (const target of dirty) {
      const issues = formatIssues(issuesForStep(target, current, { photoCount, requirePhotos: false }), current)
      if (stopOnIssues(target, issues)) return
    }

    setSaving(true)
    try {
      if (!propertyId) {
        if (advance && step === 'tipo') {
          goStep('ubicacion')
          return
        }
        if (stopOnIssues('ubicacion', issuesForStep('ubicacion', current))) return
        await createAndContinue(advance ? (next ?? step) : step === 'tipo' ? 'ubicacion' : step)
        return
      }
      if (dirty.length > 0) {
        await save.saveSteps(propertyId, dirty, current, me)
        form.reset(current)
        toast.success(
          dirty.length === 1 ? 'Guardamos tus cambios.' : `Guardamos tus cambios en ${dirty.length} secciones.`
        )
      } else if (!advance) {
        toast.message('No hay cambios por guardar.')
      }
      if (advance && next) goStep(next)
      else if (advance && dirty.length === 0) toast.success('Tu ficha está al día.')
    } catch (error) {
      toast.error(error instanceof Error ? checkoutErrorMessage(error.message) : 'No pudimos guardar')
    } finally {
      setSaving(false)
    }
  }

  function onBack() {
    const prev = prevFichaStep(step)
    if (prev) {
      goStep(prev)
      return
    }
    if (hasUnsaved && !window.confirm('Tienes cambios sin guardar. ¿Quieres salir sin guardarlos?')) return
    router.push(volver ?? '/mis-inmuebles')
  }

  const progress = progressForProperty(property, photoCount)
  const pending = saving || save.pending
  const next = nextFichaStep(step)
  const prev = prevFichaStep(step)
  const primaryLabel = !propertyId && step === 'tipo' ? 'Continuar' : next ? 'Guardar y continuar' : 'Guardar'

  const backLabel = prev
    ? 'Atrás'
    : volver?.startsWith('/servicios')
      ? 'Volver al servicio'
      : 'Inmuebles'

  return (
    <div className="relative mx-auto w-full max-w-lg pb-10 lg:max-w-none">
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
        {propertyId ? `Ficha · ${meta.label}` : `Alta de inmueble · ${FICHA_STEPS.findIndex((item) => item.id === step) + 1}/6`}
      </Typography>
      <h1 ref={headingRef} tabIndex={-1} className="text-[28px] font-extrabold tracking-tight text-foreground outline-none">
        {meta.title}
      </h1>
      <Typography variant="muted" className="mt-1 mb-4">
        {meta.subtitle}
      </Typography>

      {backup ? (
        <div
          className="mb-4 flex flex-col gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between"
          role="status"
        >
          <div className="flex items-start gap-2">
            <Icon name="history" size={20} className="mt-0.5 text-amber-700" />
            <p className="text-sm text-amber-900">
              Tienes cambios sin guardar de tu visita anterior ({backupAge(backup.savedAt)}).
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <BrandButton type="button" size="sm" onClick={restoreBackup}>
              Recuperar
            </BrandButton>
            <BrandButton type="button" size="sm" variant="ghost" onClick={discardBackup}>
              Descartar
            </BrandButton>
          </div>
        </div>
      ) : null}

      <FichaStepper step={step} complete={complete} unsaved={unsavedSteps} onSelect={goStep} className="mb-5" />

      <Form {...form}>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            void onSave(true)
          }}
        >
          <div className="relative overflow-hidden rounded-[28px] bg-card p-5 shadow-sm sm:p-6">
            <FichaStepBody step={step} propertyId={propertyId} me={me} />
          </div>

          {hasUnsaved ? (
            <p className="mt-4 flex items-center gap-2 text-xs font-semibold text-amber-700" role="status">
              <span className="h-2 w-2 shrink-0 rounded-full bg-amber-500" aria-hidden="true" />
              Cambios sin guardar en {unsavedSteps.map((item) => fichaStepMeta(item).label).join(', ')}
            </p>
          ) : null}

          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row-reverse">
            <BrandButton type="submit" fullWidth loading={pending} loadingText="Guardando…" disabled={pending}>
              {primaryLabel}
              {next ? <Icon name="arrow_forward" size={18} /> : null}
            </BrandButton>
            {hasUnsaved && (propertyId || step !== 'tipo') ? (
              <BrandButton
                type="button"
                variant="outline"
                fullWidth
                disabled={pending}
                onClick={() => void onSave(false)}
              >
                <Icon name="save" size={18} />
                Guardar cambios
              </BrandButton>
            ) : null}
          </div>

          <div className="mt-3 flex items-center justify-between text-sm">
            {prev ? (
              <button
                type="button"
                className="flex items-center gap-1 rounded-full px-2 py-1 font-semibold text-muted-foreground hover:text-primary"
                onClick={() => goStep(prev)}
              >
                <Icon name="chevron_left" size={18} />
                {fichaStepMeta(prev).label}
              </button>
            ) : (
              <span />
            )}
            {next ? (
              <button
                type="button"
                className="flex items-center gap-1 rounded-full px-2 py-1 font-semibold text-muted-foreground hover:text-primary"
                onClick={() => goStep(next)}
              >
                Ir a {fichaStepMeta(next).label} sin guardar
                <Icon name="chevron_right" size={18} />
              </button>
            ) : null}
          </div>
        </form>
      </Form>
    </div>
  )
}
