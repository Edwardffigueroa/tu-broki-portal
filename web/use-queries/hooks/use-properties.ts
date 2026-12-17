'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '@/shared/lib/api-request'
import type { AvailabilitySlot, OwnerProperty, PropertyPhoto } from '@/shared/types/portal'
import { queryKeys } from '@/web/use-queries/query-keys'

export function useProperties() {
  return useQuery({
    queryKey: queryKeys.properties,
    queryFn: async () => {
      const res = await apiRequest<OwnerProperty[]>('/api/properties')
      if (!res.success) throw new Error(res.error)
      return res.data
    },
  })
}

export function useProperty(id: string) {
  return useQuery({
    queryKey: queryKeys.property(id),
    queryFn: async () => {
      const res = await apiRequest<OwnerProperty>(`/api/properties/${id}`)
      if (!res.success) throw new Error(res.error)
      return res.data
    },
    enabled: Boolean(id),
    staleTime: 15_000,
  })
}

export function useCreateProperty() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      const res = await apiRequest<OwnerProperty>('/api/properties', {
        method: 'POST',
        body: JSON.stringify(body),
      })
      if (!res.success) throw new Error(res.error)
      return res.data
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.properties })
      void qc.invalidateQueries({ queryKey: ['portal', 'checkout'] })
    },
  })
}

export function useCreateListing() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      const res = await apiRequest<OwnerProperty>('/api/properties/listing', {
        method: 'POST',
        body: JSON.stringify(body),
      })
      if (!res.success) throw new Error(res.error)
      return res.data
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.properties })
      void qc.invalidateQueries({ queryKey: ['portal', 'checkout'] })
    },
  })
}

export function useUpdateProperty(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      const res = await apiRequest<OwnerProperty>(`/api/properties/${id}`, {
        method: 'PUT',
        body: JSON.stringify(body),
      })
      if (!res.success) throw new Error(res.error)
      return res.data
    },
    onSuccess: (data) => {
      qc.setQueryData(queryKeys.property(id), data)
      qc.invalidateQueries({ queryKey: queryKeys.properties })
      qc.invalidateQueries({ queryKey: queryKeys.myServices })
    },
  })
}

export function usePublicarProperty(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      const res = await apiRequest<OwnerProperty>(`/api/properties/${id}/publicar`, {
        method: 'POST',
        body: JSON.stringify({}),
      })
      if (!res.success) throw new Error(res.error)
      return res.data
    },
    onSuccess: (data) => {
      qc.setQueryData(queryKeys.property(id), data)
      qc.invalidateQueries({ queryKey: queryKeys.properties })
      void qc.invalidateQueries({ queryKey: queryKeys.myServices })
    },
  })
}

export function usePropertyPhotos(propertyId: string) {
  return useQuery({
    queryKey: queryKeys.photos(propertyId),
    queryFn: async () => {
      const res = await apiRequest<PropertyPhoto[]>(`/api/properties/${propertyId}/photos`)
      if (!res.success) throw new Error(res.error)
      return res.data ?? []
    },
    enabled: Boolean(propertyId),
  })
}

export function useUploadPhoto(propertyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: { file: File; title?: string }) => {
      const form = new FormData()
      form.append('file', input.file)
      if (input.title) form.append('title', input.title)
      const res = await apiRequest<PropertyPhoto>(`/api/properties/${propertyId}/photos`, {
        method: 'POST',
        body: form,
      })
      if (!res.success) throw new Error(res.error)
      return res.data
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.photos(propertyId) })
      void qc.invalidateQueries({ queryKey: queryKeys.myServices })
      void qc.invalidateQueries({ queryKey: queryKeys.property(propertyId) })
    },
  })
}

export function useUpdatePhotoTitle(propertyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: { photoId: string; title: string }) => {
      const res = await apiRequest<PropertyPhoto>(
        `/api/properties/${propertyId}/photos/${input.photoId}`,
        { method: 'PATCH', body: JSON.stringify({ title: input.title }) }
      )
      if (!res.success) throw new Error(res.error)
      return res.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.photos(propertyId) }),
  })
}

export function useDeletePhoto(propertyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (photoId: string) => {
      const res = await apiRequest<null>(
        `/api/properties/${propertyId}/photos/${photoId}`,
        { method: 'DELETE' }
      )
      if (!res.success) throw new Error(res.error)
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.photos(propertyId) })
      void qc.invalidateQueries({ queryKey: queryKeys.myServices })
      void qc.invalidateQueries({ queryKey: queryKeys.property(propertyId) })
    },
  })
}

export function useReorderPhotos(propertyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (order: { id: string; order: number }[]) => {
      const res = await apiRequest<unknown>(`/api/properties/${propertyId}/photos/reorder`, {
        method: 'PUT',
        body: JSON.stringify({ order }),
      })
      if (!res.success) throw new Error(res.error)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.photos(propertyId) }),
  })
}

export function useAvailabilitySlots(propertyId: string) {
  return useQuery({
    queryKey: queryKeys.slots(propertyId),
    queryFn: async () => {
      const res = await apiRequest<AvailabilitySlot[]>(
        `/api/properties/${propertyId}/availability-slots`
      )
      if (!res.success) throw new Error(res.error)
      return res.data ?? []
    },
    enabled: Boolean(propertyId),
  })
}

export function useAddSlot(propertyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: { day: string; startTime: string; endTime: string }) => {
      const res = await apiRequest<AvailabilitySlot>(
        `/api/properties/${propertyId}/availability-slots`,
        { method: 'POST', body: JSON.stringify(body) }
      )
      if (!res.success) throw new Error(res.error)
      return res.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.slots(propertyId) }),
  })
}

export function useDeleteSlot(propertyId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (slotId: string) => {
      const res = await apiRequest<null>(
        `/api/properties/${propertyId}/availability-slots/${slotId}`,
        { method: 'DELETE' }
      )
      if (!res.success) throw new Error(res.error)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.slots(propertyId) }),
  })
}

function useHubQuery<T>(key: readonly unknown[], path: string, enabled: boolean) {
  return useQuery({
    queryKey: key,
    queryFn: async () => {
      const res = await apiRequest<T>(path)
      if (!res.success) throw new Error(res.error)
      return res.data
    },
    enabled,
  })
}

export function useContacts(id: string) {
  return useHubQuery<unknown[]>(queryKeys.contacts(id), `/api/properties/${id}/contacts`, Boolean(id))
}

export function useAddContact(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      const res = await apiRequest(`/api/properties/${id}/contacts`, {
        method: 'POST',
        body: JSON.stringify(body),
      })
      if (!res.success) throw new Error(res.error)
      return res.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.contacts(id) })
      qc.invalidateQueries({ queryKey: queryKeys.stats(id) })
    },
  })
}

export function useAppointments(id: string) {
  return useHubQuery<unknown[]>(
    queryKeys.appointments(id),
    `/api/properties/${id}/appointments`,
    Boolean(id)
  )
}

export function usePropertyStats(id: string) {
  return useHubQuery<Record<string, unknown>>(
    queryKeys.stats(id),
    `/api/properties/${id}/stats`,
    Boolean(id)
  )
}

export function useDocuments(id: string) {
  return useHubQuery<unknown[]>(
    queryKeys.documents(id),
    `/api/properties/${id}/documents`,
    Boolean(id)
  )
}

export function useUploadDocument(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: { file: File; name?: string }) => {
      const form = new FormData()
      form.append('file', input.file)
      if (input.name) form.append('name', input.name)
      const res = await apiRequest(`/api/properties/${id}/documents`, {
        method: 'POST',
        body: form,
      })
      if (!res.success) throw new Error(res.error)
      return res.data
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.documents(id) })
      void qc.invalidateQueries({ queryKey: queryKeys.myServices })
      void qc.invalidateQueries({ queryKey: queryKeys.property(id) })
    },
  })
}

export function usePublications(id: string) {
  return useHubQuery<unknown>(
    queryKeys.publications(id),
    `/api/properties/${id}/publications`,
    Boolean(id)
  )
}

export function usePropertyStaff(id: string) {
  return useHubQuery<unknown[]>(queryKeys.staff(id), `/api/properties/${id}/staff`, Boolean(id))
}

export function useAddEncargado(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      const res = await apiRequest(`/api/properties/${id}/staff/contacts`, {
        method: 'POST',
        body: JSON.stringify({ ...body, role: 'encargado_visitas' }),
      })
      if (!res.success) throw new Error(res.error)
      return res.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.staff(id) }),
  })
}

export function useBankAccounts(id: string) {
  return useHubQuery<unknown[]>(
    queryKeys.bank(id),
    `/api/properties/${id}/bank-accounts`,
    Boolean(id)
  )
}

export function useAddBankAccount(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      const res = await apiRequest(`/api/properties/${id}/bank-accounts`, {
        method: 'POST',
        body: JSON.stringify(body),
      })
      if (!res.success) throw new Error(res.error)
      return res.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.bank(id) }),
  })
}

export function useContracts(id: string) {
  return useHubQuery<unknown[]>(
    queryKeys.contracts(id),
    `/api/properties/${id}/contracts`,
    Boolean(id)
  )
}

export function useMessages(id: string) {
  return useHubQuery<unknown[]>(
    queryKeys.messages(id),
    `/api/properties/${id}/whatsapp-messages`,
    Boolean(id)
  )
}

export function useInsurance(id: string) {
  return useHubQuery<unknown>(
    queryKeys.insurance(id),
    `/api/properties/${id}/seguros`,
    Boolean(id)
  )
}

export function useCasos(id: string) {
  return useHubQuery<unknown>(queryKeys.casos(id), `/api/properties/${id}/casos`, Boolean(id))
}
