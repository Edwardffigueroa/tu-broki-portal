import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ApplicantProgressList, StepTaskList } from '../ops20-step-details'
import type { OwnerApplicantsSummary, OwnerStepTask } from '../types'

const summary: OwnerApplicantsSummary = {
  byStatus: [],
  total: 2,
  contacting: true,
  people: [
    { key: 'a0', name: 'Ana P.', label: 'En estudio', step: 3, total: 5, outcome: 'active', insurancePhaseLabel: 'Estudio' },
    { key: 'a1', name: 'Carla R.', label: 'Descartado', step: 0, total: 5, outcome: 'discarded' },
  ],
  more: 0,
}

const tasks: OwnerStepTask[] = [
  { id: 'pub-fr', label: 'Publicación en Finca Raíz', status: 'done', actor: 'tubroki', publication: { portalName: 'Finca Raíz', code: 'FR-1', link: 'https://fr.co/1' } },
  { id: 'pub-meta', label: 'Publicación en Meta', status: 'current', actor: 'tubroki' },
]

describe('ops-20 step details', () => {
  it('renders each applicant with a progress bar and the outcome chip', () => {
    const html = renderToStaticMarkup(createElement(ApplicantProgressList, { summary }))
    expect(html).toContain('2 interesados')
    expect(html).toContain('aria-valuenow="3"')
    expect(html).toContain('paso 3 de 5, En estudio')
    expect(html).toContain('Descartado')
    expect(html).toContain('Aseguradora: Estudio')
    expect(html).toContain('Estamos contactando a más interesados por ti.')
  })

  it('shows only the publications in the current step, with copy and open actions', () => {
    const html = renderToStaticMarkup(createElement(StepTaskList, { tasks, current: true }))
    expect(html).toContain('Copiar código')
    expect(html).toContain('Copiar link')
    expect(html).toContain('href="https://fr.co/1"')
    expect(html).toContain('rel="noopener noreferrer"')
    expect(html).not.toContain('Publicación en Meta')
    expect(html).toContain('href="#que-esta-pasando"')
  })

  it('collapses the tasks of a done step', () => {
    const closed = renderToStaticMarkup(createElement(StepTaskList, { tasks, current: false }))
    expect(closed).toContain('Ver 2 tareas')
    const open = renderToStaticMarkup(createElement(StepTaskList, { tasks, current: false, defaultOpen: true }))
    expect(open).toContain('Publicación en Meta')
  })
})
