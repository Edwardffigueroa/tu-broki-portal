'use client'

import { useState } from 'react'
import { Icon } from '@/shared/components/ui/icon'
import { cn } from '@/shared/lib/utils'
import type { OwnerApplicantPerson, OwnerApplicantsSummary, OwnerPublication, OwnerStepTask } from './types'
import { useCopy } from './use-copy'

/** ops-20: code and link of a portal publication, ready to copy or open. */
export function PublicationRow({ taskId, publication }: { taskId: string; publication: OwnerPublication }) {
  const { copied, copy } = useCopy()
  const btn =
    'inline-flex items-center gap-1 rounded-full border border-indigo-100 bg-white px-2.5 py-1 text-[11px] font-semibold text-primary hover:bg-primary-fixed/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary'
  return (
    <div className="mt-1.5 space-y-1.5 rounded-xl bg-white px-2.5 py-2">
      {publication.code ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[12px] text-on-surface-variant">
            Código: <span className="break-all font-semibold text-on-surface">{publication.code}</span>
          </span>
          <button type="button" className={btn} onClick={() => void copy(`${taskId}:code`, publication.code ?? '')}>
            <Icon name={copied === `${taskId}:code` ? 'check' : 'content_copy'} size={14} />
            {copied === `${taskId}:code` ? 'Copiado' : 'Copiar código'}
          </button>
        </div>
      ) : null}
      {publication.link ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="min-w-0 flex-1 truncate text-[12px] text-on-surface-variant" title={publication.link}>
            {publication.link}
          </span>
          <div className="flex shrink-0 gap-1.5">
            <button type="button" className={btn} onClick={() => void copy(`${taskId}:link`, publication.link ?? '')}>
              <Icon name={copied === `${taskId}:link` ? 'check' : 'content_copy'} size={14} />
              {copied === `${taskId}:link` ? 'Copiado' : 'Copiar link'}
            </button>
            <a className={btn} href={publication.link} target="_blank" rel="noopener noreferrer">
              <Icon name="open_in_new" size={14} />
              Abrir
            </a>
          </div>
        </div>
      ) : null}
      <span aria-live="polite" className="sr-only">
        {copied ? 'Copiado' : ''}
      </span>
    </div>
  )
}

function TaskRow({ task }: { task: OwnerStepTask }) {
  const done = task.status === 'done'
  return (
    <li className="py-1">
      <div className="flex items-center gap-2">
        <Icon
          name={done ? 'check_circle' : task.status === 'current' ? 'progress_activity' : 'radio_button_unchecked'}
          size={16}
          className={done ? 'text-primary' : 'text-on-surface-variant'}
        />
        <span className={cn('text-[13px]', done ? 'text-on-surface' : 'text-on-surface-variant')}>{task.label}</span>
      </div>
      {task.publication ? <PublicationRow taskId={task.id} publication={task.publication} /> : null}
    </li>
  )
}

/**
 * ops-20: tasks inside a timeline step. Done steps list everything (collapsible); the current
 * step only shows portal publications, the rest lives in «Qué está pasando ahora».
 */
export function StepTaskList({
  tasks,
  current,
  defaultOpen = false,
}: {
  tasks: readonly OwnerStepTask[]
  current: boolean
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  if (current) {
    const published = tasks.filter((task) => task.publication)
    return (
      <div className="mt-2">
        {published.length > 0 ? (
          <ul aria-label="Portales publicados">
            {published.map((task) => (
              <TaskRow key={task.id} task={task} />
            ))}
          </ul>
        ) : null}
        <a href="#que-esta-pasando" className="mt-1 inline-block text-[12px] font-semibold text-primary underline-offset-2 hover:underline">
          Mira las tareas en «Qué está pasando ahora»
        </a>
      </div>
    )
  }
  if (tasks.length === 0) return null
  return (
    <div className="mt-2">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center gap-1 text-[12px] font-semibold text-primary"
      >
        <Icon name={open ? 'expand_less' : 'expand_more'} size={16} />
        {open ? 'Ocultar tareas' : `Ver ${tasks.length} ${tasks.length === 1 ? 'tarea' : 'tareas'}`}
      </button>
      {open ? (
        <ul className="mt-1">
          {tasks.map((task) => (
            <TaskRow key={task.id} task={task} />
          ))}
        </ul>
      ) : null}
    </div>
  )
}

const OUTCOME_CHIP: Record<OwnerApplicantPerson['outcome'], string | null> = {
  active: null,
  won: 'Inquilino',
  discarded: 'Descartado',
  withdrew: 'Desistió',
}

function ApplicantRow({ person }: { person: OwnerApplicantPerson }) {
  const closed = person.outcome === 'discarded' || person.outcome === 'withdrew'
  const chip = OUTCOME_CHIP[person.outcome]
  return (
    <li className="rounded-xl bg-white px-3 py-2">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[13px] font-semibold text-on-surface">{person.name}</span>
        {chip ? (
          <span
            className={cn(
              'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold',
              person.outcome === 'won' ? 'bg-emerald-100 text-emerald-800' : 'bg-[#e6e8ee] text-on-surface-variant',
            )}
          >
            {chip}
          </span>
        ) : (
          <span className="shrink-0 text-[11px] text-on-surface-variant">{person.label}</span>
        )}
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={person.total}
        aria-valuenow={person.step}
        aria-label={closed ? `${person.name}: ${person.label}` : `${person.name}: paso ${person.step} de ${person.total}, ${person.label}`}
        className="mt-1.5 grid gap-1"
        style={{ gridTemplateColumns: `repeat(${person.total}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: person.total }, (_, index) => (
          <span
            key={index}
            className={cn(
              'h-1.5 rounded-full',
              index < person.step ? (person.outcome === 'won' ? 'bg-emerald-500' : 'bg-primary') : 'bg-[#e6e8ee]',
            )}
          />
        ))}
      </div>
      {person.insurancePhaseLabel ? (
        <p className="mt-1 text-[11px] text-on-surface-variant">Aseguradora: {person.insurancePhaseLabel}</p>
      ) : null}
    </li>
  )
}

/** ops-20: every visible applicant with its step, under «En atención a interesados». */
export function ApplicantProgressList({ summary }: { summary: OwnerApplicantsSummary }) {
  const people = summary.people ?? []
  return (
    <div className="mt-2.5 space-y-1.5" aria-label="Tus interesados">
      <p className="text-[12px] font-semibold text-on-surface">
        {people.length + (summary.more ?? 0)} {people.length + (summary.more ?? 0) === 1 ? 'interesado' : 'interesados'}
      </p>
      {people.length > 0 ? (
        <ul className="flex flex-col gap-1.5">
          {people.map((person) => (
            <ApplicantRow key={person.key} person={person} />
          ))}
        </ul>
      ) : (
        <p className="text-[12px] text-on-surface-variant">
          Aún no hay interesados registrados. Te avisamos apenas llegue el primero.
        </p>
      )}
      {summary.more ? <p className="text-[12px] text-on-surface-variant">y {summary.more} interesados más</p> : null}
      {summary.contacting ? (
        <p className="flex items-center gap-1.5 text-[12px] text-on-surface-variant">
          <Icon name="support_agent" size={16} className="text-primary" />
          Estamos contactando a más interesados por ti.
        </p>
      ) : null}
    </div>
  )
}
