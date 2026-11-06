'use client'

import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Trash2 } from 'lucide-react'
import { Form } from '@/shared/components/ui/form'
import { Label } from '@/shared/components/ui/label'
import { Input } from '@/shared/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select'
import { BrandButton } from '@/shared/components/ui/brand-button'
import { Typography } from '@/shared/components/ui/typography'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { DAY_OPTIONS } from '@/shared/types/portal'
import {
  useAddSlot,
  useAvailabilitySlots,
  useDeleteSlot,
} from '@/web/use-queries/hooks/use-properties'

const schema = z
  .object({
    day: z.enum(DAY_OPTIONS),
    startTime: z.string().min(1),
    endTime: z.string().min(1),
  })
  .refine((d) => d.startTime < d.endTime, {
    message: 'La hora de fin tiene que ser después de la de inicio.',
    path: ['endTime'],
  })

type Values = z.infer<typeof schema>

export function HorariosSection({ propertyId }: { propertyId: string }) {
  const { data, isLoading, isError, refetch } = useAvailabilitySlots(propertyId)
  const add = useAddSlot(propertyId)
  const del = useDeleteSlot(propertyId)

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { day: 'Lunes', startTime: '09:00', endTime: '12:00' },
  })

  const onSubmit = async (values: Values) => {
    try {
      await add.mutateAsync(values)
      toast.success('Franja agregada.')
      form.reset({ ...values })
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No pudimos guardar el horario')
    }
  }

  if (isLoading) return <Skeleton className="h-40 w-full" />

  if (isError) {
    return (
      <div className="text-center">
        <Typography variant="muted">No pudimos cargar los horarios.</Typography>
        <BrandButton className="mt-3" onClick={() => refetch()}>
          Reintentar
        </BrandButton>
      </div>
    )
  }

  const slots = data ?? []

  return (
    <div className="space-y-8">
      <Form {...form}>
        <form className="grid max-w-md gap-3 sm:grid-cols-2" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-2 sm:col-span-2">
            <Label>Día</Label>
            <Controller
              control={form.control}
              name="day"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DAY_OPTIONS.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="start">Desde</Label>
            <Input id="start" type="time" {...form.register('startTime')} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="end">Hasta</Label>
            <Input id="end" type="time" {...form.register('endTime')} />
          </div>
          <BrandButton type="submit" className="sm:col-span-2" loading={add.isPending}>
            Agregar franja
          </BrandButton>
        </form>
      </Form>

      {slots.length === 0 ? (
        <Typography variant="muted">
          Aún no tienes horarios. Agrega cuándo se puede visitar el inmueble.
        </Typography>
      ) : (
        <ul className="space-y-2">
          {slots.map((slot) => (
            <li
              key={slot.id}
              className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-3"
            >
              <span className="text-sm font-medium">
                {slot.day}: {slot.startTime} – {slot.endTime}
              </span>
              <BrandButton
                size="icon"
                variant="ghost"
                aria-label="Quitar franja"
                onClick={async () => {
                  try {
                    await del.mutateAsync(slot.id)
                    toast.success('Franja quitada.')
                  } catch (e) {
                    toast.error(e instanceof Error ? e.message : 'No pudimos quitar')
                  }
                }}
              >
                <Trash2 className="size-4 text-destructive" />
              </BrandButton>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
