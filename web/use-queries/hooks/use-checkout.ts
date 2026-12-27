'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '@/shared/lib/api-request'
import { queryKeys } from '@/web/use-queries/query-keys'
import type { OwnerServiceTrack } from '@/web/features/servicios/types'
import {
  checkoutPollInterval,
  type CheckoutStatusCode,
} from '@/web/features/checkout/link-property-helpers'

export { checkoutPollInterval }

/** portal-contratacion-autogestionada: self-service checkout + services without property. */

export type CheckoutOffer = {
  offer: {
    id: string
    title: string
    includes: string[]
    excludes: string[]
    priceCop: number
    selfService: boolean
  }
  properties: Array<{ id: string; label: string; eligible: boolean; reason: string | null }>
  account: {
    name: string
    lasname: string
    email: string | null
    phone: string | null
    documentType: string | null
    documentNumber: string | null
  }
}

export type CheckoutPayer = {
  sameAsAccount: boolean
  name: string
  lasname: string
  documentType: string
  documentNumber: string
  email: string
  phone: string
}

export type CheckoutStatus = {
  orderId: string
  status: CheckoutStatusCode
  priceCop: number
  caseId: string | null
  caseStatus: string | null
  agent: { name: string; whatsapp: string | null } | null
  propertyLinked: boolean
}

export type OwnerFichaProgress = {
  percent: number
  blocks: Array<{ id: string; label: string; ready: boolean; missingHint?: string | null }>
}

export type OwnerCaseInfo = {
  trackId: string
  caseId: string
  orderId: string
  propertyId: string | null
  status: string
  agent: { name: string; whatsapp: string | null } | null
  /** Self-service offer of the purchase (null for products bought another way). */
  offerId?: string | null
  itemId?: string
  propertyProgress?: OwnerFichaProgress
  canChangeProperty?: boolean
  changePropertyUntil?: string | null
}

export type MyServices = { unlinked: OwnerServiceTrack[]; cases: OwnerCaseInfo[] }

export function useCheckoutOffer(offerId: string, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: queryKeys.checkoutOffer(offerId),
    enabled: (options.enabled ?? true) && Boolean(offerId),
    queryFn: async () => {
      const res = await apiRequest<CheckoutOffer>(`/api/checkout/${encodeURIComponent(offerId)}`)
      if (!res.success) throw new Error(res.error)
      return res.data
    },
    staleTime: 60_000,
  })
}

export function useCreateCheckout() {
  return useMutation({
    mutationFn: async (input: {
      offerId: string
      propertyId: string | null
      payer: CheckoutPayer
      acceptedTerms: true
      acceptedDataPolicy: true
    }) => {
      const res = await apiRequest<{ orderId: string; checkoutUrl: string; reused: boolean }>('/api/checkout', {
        method: 'POST',
        body: JSON.stringify(input),
      })
      if (!res.success) throw new Error(res.error)
      return res.data
    },
  })
}

export function useCheckoutStatus(orderId: string | null, wompiId: string | null, startedAt: number) {
  return useQuery({
    queryKey: queryKeys.checkoutOrder(orderId ?? ''),
    enabled: Boolean(orderId),
    queryFn: async () => {
      const qs = wompiId ? `?wompiId=${encodeURIComponent(wompiId)}` : ''
      const res = await apiRequest<CheckoutStatus>(`/api/checkout/orders/${encodeURIComponent(orderId!)}${qs}`)
      if (!res.success) throw new Error(res.error)
      return res.data
    },
    refetchInterval: (query) => checkoutPollInterval(query.state.data as CheckoutStatus | undefined, startedAt),
  })
}

/**
 * Retry a pending/declined portal payment. The order id goes per call
 * (`mutateAsync(orderId)`) so one hook serves a list of purchases; passing it
 * at creation still works for single-order screens.
 */
export function useRetryCheckout(defaultOrderId?: string) {
  return useMutation({
    mutationFn: async (orderId?: string) => {
      const id = orderId ?? defaultOrderId
      if (!id) throw new Error('ORDER_REQUIRED')
      const res = await apiRequest<{ orderId: string; checkoutUrl: string }>(
        `/api/checkout/orders/${encodeURIComponent(id)}/retry`,
        { method: 'POST' }
      )
      if (!res.success) throw new Error(res.error)
      return res.data
    },
  })
}

export function useMyServices() {
  return useQuery({
    queryKey: queryKeys.myServices,
    queryFn: async () => {
      const res = await apiRequest<MyServices>('/api/me/services')
      if (!res.success) throw new Error(res.error)
      return res.data
    },
    staleTime: 30_000,
  })
}

export function useLinkServiceProperty() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ caseId, propertyId }: { caseId: string; propertyId: string | null }) => {
      const res = await apiRequest<{ propertyId: string | null }>(
        `/api/me/services/${encodeURIComponent(caseId)}/property`,
        {
          method: 'PATCH',
          body: JSON.stringify({ propertyId }),
        },
      )
      if (!res.success) throw new Error(res.error)
      return res.data
    },
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.myServices })
      if (data.propertyId) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.ownerTracks(data.propertyId) })
      }
      void queryClient.invalidateQueries({ queryKey: CHECKOUT_QUERY_PREFIX })
    },
  })
}

export function useCreatePropertyDraft(caseId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      const res = await apiRequest<{ propertyId: string; created: boolean }>(
        `/api/me/services/${encodeURIComponent(caseId)}/property-draft`,
        { method: 'POST', body: JSON.stringify(body) },
      )
      if (!res.success) throw new Error(res.error)
      return res.data
    },
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.myServices })
      void queryClient.invalidateQueries({ queryKey: queryKeys.property(data.propertyId) })
      void queryClient.invalidateQueries({ queryKey: queryKeys.properties })
    },
  })
}

/** Prefix of every checkout query (offers + order status), for invalidation. */
export const CHECKOUT_QUERY_PREFIX = ['portal', 'checkout'] as const

/** Where to send the browser after creating the checkout. */
export function resolveCheckoutRedirect(checkoutUrl: string, orderId: string): string {
  // The mock provider (no Wompi in local/test) returns a relative URL: go
  // straight to the result page, where the payment shows as pending.
  if (/^https?:\/\//.test(checkoutUrl)) return checkoutUrl
  return `/contratar/resultado?orden=${encodeURIComponent(orderId)}`
}

const ERROR_COPY: Record<string, string> = {
  SERVICE_ALREADY_ACTIVE_ON_PROPERTY: 'Ese inmueble ya tiene este servicio activo. Elige otro o agrégalo después.',
  PROPERTY_NOT_OWNED: 'Ese inmueble no está en tu cuenta.',
  BUSINESS_LINE_MISMATCH: 'Ese inmueble no es de arriendo. Elige otro o agrégalo después.',
  PROPERTY_ALREADY_LINKED: 'Este servicio ya tiene inmueble. Cámbialo desde el detalle.',
  PROPERTY_LINK_LOCKED: 'Ya pasaron 48 h. Si no es este inmueble, escríbele a tu agente.',
  DRAFT_ADDRESS_REQUIRED: 'Revisa la dirección y el complemento (apto, torre, interior).',
  CHECKOUT_DISABLED: 'Por ahora contratas con un asesor. Escríbenos por WhatsApp.',
  TERMS_REQUIRED: 'Acepta los términos y el tratamiento de datos para seguir.',
  ORDER_ALREADY_PAID: 'Este pago ya está aprobado.',
  PAYMENT_IN_PROGRESS:
    'Tu pago sigue en proceso. No pagues otra vez: te avisamos apenas se confirme, o vuelve a intentar en unos minutos.',
  TRANSACTION_ALREADY_TERMINAL: 'Este pago ya no se puede retomar. Contrata de nuevo el servicio.',
  ORDER_REQUIRED: 'No encontramos ese pago.',
}

export function checkoutErrorMessage(code: string | undefined): string {
  if (!code) return 'No pudimos completar esto. Intenta de nuevo.'
  return ERROR_COPY[code] ?? (code.length < 80 && !/^[A-Z_]+$/.test(code) ? code : 'No pudimos completar esto. Intenta de nuevo.')
}
