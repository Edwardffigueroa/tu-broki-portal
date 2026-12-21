'use client'

import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '@/shared/lib/api-request'
import type { OwnerProperty, PortalUser } from '@/shared/types/portal'
import { checkoutErrorMessage } from '@/web/use-queries/hooks/use-checkout'
import { useCreateProperty } from '@/web/use-queries/hooks/use-properties'
import { usePatchMe } from '@/web/use-queries/hooks/use-me'
import { queryKeys } from '@/web/use-queries/query-keys'
import {
  draftPayload,
  extraCreatePayload,
  payloadForStep,
  payloadForSteps,
  profilePatchFromFicha,
  standaloneCreatePayload,
} from './ficha-payload'
import type { FichaStepId } from './ficha-steps'
import type { FichaValues } from './ficha-values'

export function useFichaSave() {
  const qc = useQueryClient()
  const create = useCreateProperty()
  const patchMe = usePatchMe()
  const [saving, setSaving] = useState(false)

  async function putProperty(id: string, body: Record<string, unknown>) {
    if (Object.keys(body).length === 0) return
    const res = await apiRequest<OwnerProperty>(`/api/properties/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    })
    if (!res.success) throw new Error(checkoutErrorMessage(res.error))
    qc.setQueryData(queryKeys.property(id), res.data)
    void qc.invalidateQueries({ queryKey: queryKeys.properties })
    void qc.invalidateQueries({ queryKey: queryKeys.myServices })
  }

  async function createDraft(caseId: string | null, values: FichaValues, opts?: { replace?: boolean }) {
    setSaving(true)
    try {
      if (caseId) {
        const res = await apiRequest<{ propertyId: string }>(
          `/api/me/services/${encodeURIComponent(caseId)}/property-draft`,
          { method: 'POST', body: JSON.stringify(draftPayload(values, opts)) }
        )
        if (!res.success) throw new Error(checkoutErrorMessage(res.error))
        void qc.invalidateQueries({ queryKey: queryKeys.myServices })
        void qc.invalidateQueries({ queryKey: queryKeys.property(res.data.propertyId) })
        return res.data.propertyId
      }
      const created = await create.mutateAsync(standaloneCreatePayload(values))
      await putProperty(created.id, payloadForStep('ubicacion', values, 'create'))
      return created.id
    } finally {
      setSaving(false)
    }
  }

  async function saveCreateExtras(id: string, values: FichaValues, me: PortalUser | undefined) {
    setSaving(true)
    try {
      const extra = extraCreatePayload(values)
      if (Object.keys(extra).length > 0) await putProperty(id, extra)
      const profile = profilePatchFromFicha(values, me)
      if (profile) await patchMe.mutateAsync(profile)
    } finally {
      setSaving(false)
    }
  }

  /** Saves every changed step in one request (plus the owner profile if it changed). */
  async function saveSteps(id: string, steps: FichaStepId[], values: FichaValues, me: PortalUser | undefined) {
    setSaving(true)
    try {
      await putProperty(id, payloadForSteps(steps, values))
      if (!steps.includes('propietario')) return
      const profile = profilePatchFromFicha(values, me)
      if (profile) await patchMe.mutateAsync(profile)
    } finally {
      setSaving(false)
    }
  }

  return {
    createDraft,
    saveSteps,
    saveCreateExtras,
    pending: saving || create.isPending || patchMe.isPending,
  }
}
