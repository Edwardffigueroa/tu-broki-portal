'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Form } from '@/shared/components/ui/form'
import { FormInputField } from '@/shared/components/form'
import { BrandButton } from '@/shared/components/ui/brand-button'
import { Badge } from '@/shared/components/ui/badge'
import { SectionCard } from '@/web/features/inmuebles/components/section-card'
import { QueryBlock, asArray, text } from '@/web/features/inmuebles/components/list-state'
import { HorariosSection } from '@/web/features/inmuebles/components/horarios-section'
import { FotosSection } from '@/web/features/inmuebles/components/fotos-section'
import {
  useAddBankAccount,
  useAddContact,
  useAddEncargado,
  useAppointments,
  useBankAccounts,
  useCasos,
  useContacts,
  useContracts,
  useDocuments,
  useInsurance,
  useMessages,
  usePropertyStaff,
  usePropertyStats,
  usePublications,
  useUploadDocument,
} from '@/web/use-queries/hooks/use-properties'
import type { OwnerProperty } from '@/shared/types/portal'

function Row({ title, meta }: { title: string; meta?: string }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-xl border border-border/70 px-4 py-3">
      <div>
        <p className="font-medium">{title}</p>
        {meta ? <p className="text-sm text-muted-foreground">{meta}</p> : null}
      </div>
    </div>
  )
}

export function MensajesSection({ propertyId }: { propertyId: string }) {
  const q = useMessages(propertyId)
  const items = asArray(q.data)
  return (
    <SectionCard
      title="Mensajes"
      description="Historial con TuBroki. Tu asesor te escribe por aquí; si necesitas algo ya, escríbenos por WhatsApp."
    >
      <QueryBlock
        loading={q.isLoading}
        error={q.isError}
        empty={items.length === 0}
        emptyTitle="Todavía no hay mensajes"
        emptyDescription="Cuando tu asesor te escriba, lo ves aquí."
        onRetry={() => q.refetch()}
      >
        <div className="space-y-2">
          {items.map((m, i) => (
            <Row
              key={text(m.id, String(i))}
              title={text(m.body ?? m.content ?? m.templateKey, 'Mensaje')}
              meta={text(m.createdAt ?? m.sentAt, '')}
            />
          ))}
        </div>
      </QueryBlock>
      <a
        className="mt-4 inline-flex text-sm font-medium text-brand-primary"
        href="https://wa.me/573150949989"
        target="_blank"
        rel="noreferrer"
      >
        Hablar con soporte por WhatsApp
      </a>
    </SectionCard>
  )
}

export function CasosSection({ propertyId }: { propertyId: string }) {
  const q = useCasos(propertyId)
  const items = asArray(q.data)
  return (
    <SectionCard
      title="Casos / Operaciones"
      description="Seguimiento de lo que TuBroki está ejecutando para este inmueble."
    >
      <QueryBlock
        loading={q.isLoading}
        error={q.isError}
        empty={items.length === 0}
        emptyTitle="Sin casos todavía"
        emptyDescription="Cuando contrates un servicio, el estado aparece aquí."
        onRetry={() => q.refetch()}
      >
        <div className="space-y-2">
          {items.map((c, i) => (
            <Row
              key={text(c.id, String(i))}
              title={text(c.title ?? c.itemName ?? c.status, 'Caso')}
              meta={text(c.status)}
            />
          ))}
        </div>
      </QueryBlock>
    </SectionCard>
  )
}

export function SegurosSection({ propertyId }: { propertyId: string }) {
  const q = useInsurance(propertyId)
  const items = asArray(q.data)
  return (
    <SectionCard
      title="Seguros"
      description="Pólizas y solicitudes ligadas a este inmueble. La póliza se paga a SURA."
    >
      <QueryBlock
        loading={q.isLoading}
        error={q.isError}
        empty={items.length === 0}
        emptyTitle="Aún no tienes póliza"
        emptyDescription="Cuando pidas el seguro, ves el estado aquí. Tu asesor te acompaña."
        onRetry={() => q.refetch()}
      >
        <div className="space-y-2">
          {items.map((s, i) => (
            <Row
              key={text(s.id, String(i))}
              title={text(s.phase ?? s.status, 'Solicitud')}
              meta={text(s.provider ?? s.createdAt, '')}
            />
          ))}
        </div>
      </QueryBlock>
    </SectionCard>
  )
}

export function AgendamientosSection({ propertyId }: { propertyId: string }) {
  const q = useAppointments(propertyId)
  const items = asArray(q.data)
  return (
    <div className="space-y-4">
      <HorariosSection propertyId={propertyId} />
      <SectionCard title="Visitas agendadas" description="Citas que ya están en el calendario.">
        <QueryBlock
          loading={q.isLoading}
          error={q.isError}
          empty={items.length === 0}
          emptyTitle="No hay visitas"
          emptyDescription="Cuando alguien agende, lo ves aquí."
          onRetry={() => q.refetch()}
        >
          <div className="space-y-2">
            {items.map((a, i) => (
              <Row
                key={text(a.id, String(i))}
                title={text(a.title, 'Visita')}
                meta={`${text(a.date)} ${text(a.time)} · ${text(a.status)}`}
              />
            ))}
          </div>
        </QueryBlock>
      </SectionCard>
    </div>
  )
}

const contactSchema = z.object({
  firstName: z.string().trim().min(1, 'Nombre'),
  lastName: z.string().trim().min(1, 'Apellido'),
  phone: z.string().trim().min(7, 'Celular'),
  email: z.string().trim().email().optional().or(z.literal('')),
})

export function InteresadosSection({ propertyId }: { propertyId: string }) {
  const q = useContacts(propertyId)
  const stats = usePropertyStats(propertyId)
  const add = useAddContact(propertyId)
  const items = asArray(q.data)
  const form = useForm<z.infer<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
    defaultValues: { firstName: '', lastName: '', phone: '', email: '' },
  })

  const onSubmit = async (values: z.infer<typeof contactSchema>) => {
    try {
      await add.mutateAsync({
        firstName: values.firstName,
        lastName: values.lastName,
        phone: values.phone,
        email: values.email,
        sourceType: 'referido',
        sourceDetail: 'Portal propietario',
      })
      toast.success('Interesado agregado')
      form.reset()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No pudimos agregar')
    }
  }

  const st = (stats.data ?? {}) as Record<string, unknown>

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        {(
          [
            ['Contactados', st.personasContactadas],
            ['Agendados', st.personasAgendadas],
            ['Estudiados', st.personasEstudiadas],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-card p-4 shadow-[var(--shadow-soft)]">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="mt-1 text-2xl font-semibold">{text(value, '0')}</p>
          </div>
        ))}
      </div>
      <SectionCard title="Agregar interesado">
        <Form {...form}>
          <form className="grid gap-3 sm:grid-cols-2" onSubmit={form.handleSubmit(onSubmit)}>
            <FormInputField name="firstName" label="Nombre" required />
            <FormInputField name="lastName" label="Apellido" required />
            <FormInputField name="phone" label="Celular" required />
            <FormInputField name="email" label="Correo" type="email" />
            <div className="sm:col-span-2">
              <BrandButton type="submit" loading={add.isPending}>
                Guardar interesado
              </BrandButton>
            </div>
          </form>
        </Form>
      </SectionCard>
      <SectionCard title="Lista">
        <QueryBlock
          loading={q.isLoading}
          error={q.isError}
          empty={items.length === 0}
          emptyTitle="Nadie ha escrito todavía"
          emptyDescription="Cuando alguien se interese, lo agregas aquí."
          onRetry={() => q.refetch()}
        >
          <div className="space-y-2">
            {items.map((c, i) => (
              <Row
                key={text(c.id, String(i))}
                title={text(c.name ?? `${c.firstName ?? ''} ${c.lastName ?? ''}`.trim(), 'Interesado')}
                // ops-19: readable status and, for insurance tenants, the insurer phase.
                meta={[text(c.phone ?? c.email), text(c.statusLabel ?? c.status), c.insurancePhaseLabel ? `Aseguradora: ${text(c.insurancePhaseLabel)}` : null]
                  .filter(Boolean)
                  .join(' · ')}
              />
            ))}
          </div>
        </QueryBlock>
      </SectionCard>
    </div>
  )
}

export function RecursosSection({ property }: { property: OwnerProperty }) {
  const docs = useDocuments(property.id)
  const upload = useUploadDocument(property.id)
  const items = asArray(docs.data)

  return (
    <div className="space-y-4">
      <FotosSection propertyId={property.id} />
      <SectionCard title="Documentos" description="Sube CTL, contratos o lo que quieras tener a la mano.">
        <input
          type="file"
          className="mb-4 block text-sm"
          onChange={async (e) => {
            const file = e.target.files?.[0]
            if (!file) return
            try {
              await upload.mutateAsync({ file, name: file.name })
              toast.success('Documento subido')
            } catch (err) {
              toast.error(err instanceof Error ? err.message : 'No pudimos subir')
            }
            e.target.value = ''
          }}
        />
        <QueryBlock
          loading={docs.isLoading}
          error={docs.isError}
          empty={items.length === 0}
          emptyTitle="Sin documentos"
          emptyDescription="Cuando subas uno, queda guardado con el inmueble."
          onRetry={() => docs.refetch()}
        >
          <div className="space-y-2">
            {items.map((d, i) => (
              <Row key={text(d.id, String(i))} title={text(d.name ?? d.title, 'Documento')} />
            ))}
          </div>
        </QueryBlock>
      </SectionCard>
      {(property.videoLink || property.tour360) && (
        <SectionCard title="Multimedia">
          {property.videoLink ? (
            <a className="text-sm text-brand-primary" href={property.videoLink} target="_blank" rel="noreferrer">
              Ver video
            </a>
          ) : null}
        </SectionCard>
      )}
    </div>
  )
}

export function ContratosSection({ propertyId }: { propertyId: string }) {
  const q = useContracts(propertyId)
  const items = asArray(q.data)
  return (
    <SectionCard title="Contratos" description="Contratos y actas de este inmueble.">
      <QueryBlock
        loading={q.isLoading}
        error={q.isError}
        empty={items.length === 0}
        emptyTitle="Sin contratos"
        emptyDescription="Cuando haya uno, lo ves aquí con su estado."
        onRetry={() => q.refetch()}
      >
        <div className="space-y-2">
          {items.map((c, i) => (
            <Row
              key={text(c.id, String(i))}
              title={text(c.name ?? c.title, 'Contrato')}
              meta={text(c.status ?? c.statusName)}
            />
          ))}
        </div>
      </QueryBlock>
    </SectionCard>
  )
}

const bankSchema = z.object({
  bankName: z.enum(['bancolombia', 'davivienda', 'nequi', 'daviplata', 'otro']),
  accountType: z.enum(['ahorros', 'corriente']),
  accountNumber: z.string().trim().min(4),
  holderName: z.string().trim().min(1),
  holderDocType: z.enum(['CC', 'CE', 'NIT', 'Pasaporte']),
  holderDocNumber: z.string().trim().min(4),
})

export function FinancierosSection({ propertyId }: { propertyId: string }) {
  const q = useBankAccounts(propertyId)
  const add = useAddBankAccount(propertyId)
  const items = asArray(q.data)
  const form = useForm<z.infer<typeof bankSchema>>({
    resolver: zodResolver(bankSchema),
    defaultValues: {
      bankName: 'bancolombia',
      accountType: 'ahorros',
      accountNumber: '',
      holderName: '',
      holderDocType: 'CC',
      holderDocNumber: '',
    },
  })

  return (
    <div className="space-y-4">
      <SectionCard title="Cuentas para el canon" description="Solo tú y TuBroki ven estos datos.">
        <QueryBlock
          loading={q.isLoading}
          error={q.isError}
          empty={items.length === 0}
          emptyTitle="Sin cuentas"
          emptyDescription="Agrega la cuenta donde quieres recibir el arriendo."
          onRetry={() => q.refetch()}
        >
          <div className="space-y-2">
            {items.map((b, i) => (
              <Row
                key={text(b.id, String(i))}
                title={text(b.bankName)}
                meta={`${text(b.accountType)} · ****${String(b.accountNumber ?? '').slice(-4)}`}
              />
            ))}
          </div>
        </QueryBlock>
      </SectionCard>
      <SectionCard title="Agregar cuenta">
        <Form {...form}>
          <form
            className="grid gap-3 sm:grid-cols-2"
            onSubmit={form.handleSubmit(async (values) => {
              try {
                await add.mutateAsync(values)
                toast.success('Cuenta guardada')
                form.reset()
              } catch (e) {
                toast.error(e instanceof Error ? e.message : 'No pudimos guardar')
              }
            })}
          >
            <FormInputField name="holderName" label="Titular" required />
            <FormInputField name="holderDocNumber" label="Documento" required />
            <FormInputField name="accountNumber" label="Número de cuenta" required />
            <BrandButton type="submit" loading={add.isPending} className="sm:col-span-2">
              Guardar cuenta
            </BrandButton>
          </form>
        </Form>
      </SectionCard>
    </div>
  )
}

export function IntegracionesSection({ propertyId }: { propertyId: string }) {
  const q = usePublications(propertyId)
  const items = asArray(q.data)
  return (
    <SectionCard
      title="Integraciones"
      description="Dónde está publicado este inmueble. Los portales externos los gestiona TuBroki."
    >
      <QueryBlock
        loading={q.isLoading}
        error={q.isError}
        empty={items.length === 0}
        emptyTitle="Solo TuBroki por ahora"
        emptyDescription="Cuando se publique en otros portales, aparece el enlace aquí."
        onRetry={() => q.refetch()}
      >
        <div className="space-y-2">
          {items.map((p, i) => (
            <Row
              key={text(p.id ?? p.portal, String(i))}
              title={text(p.portal ?? p.name, 'Portal')}
              meta={text(p.url ?? p.code, '')}
            />
          ))}
        </div>
      </QueryBlock>
    </SectionCard>
  )
}

const encargadoSchema = z.object({
  firstName: z.string().trim().min(1),
  lastName: z.string().trim().min(1),
  whatsapp: z.string().trim().min(7),
  email: z.string().trim().email().optional().or(z.literal('')),
})

export function PersonalSection({ propertyId }: { propertyId: string }) {
  const q = usePropertyStaff(propertyId)
  const add = useAddEncargado(propertyId)
  const items = asArray(q.data)
  const form = useForm<z.infer<typeof encargadoSchema>>({
    resolver: zodResolver(encargadoSchema),
    defaultValues: { firstName: '', lastName: '', whatsapp: '', email: '' },
  })

  return (
    <div className="space-y-4">
      <SectionCard title="Equipo del inmueble" description="Quién te acompaña y quién muestra el apto.">
        <QueryBlock
          loading={q.isLoading}
          error={q.isError}
          empty={items.length === 0}
          emptyTitle="Sin personas extra"
          emptyDescription="Tú eres el propietario. Puedes agregar quien muestra el inmueble."
          onRetry={() => q.refetch()}
        >
          <div className="space-y-2">
            {items.map((s, i) => (
              <div
                key={text(s.id, String(i))}
                className="flex items-center justify-between rounded-xl border border-border/70 px-4 py-3"
              >
                <div>
                  <p className="font-medium">
                    {text(s.name ?? s.firstName ?? (s.user as { name?: string } | undefined)?.name, 'Persona')}
                  </p>
                  <p className="text-sm text-muted-foreground">{text(s.role)}</p>
                </div>
                <Badge variant="secondary">{text(s.role)}</Badge>
              </div>
            ))}
          </div>
        </QueryBlock>
      </SectionCard>
      <SectionCard title="Agregar encargado de visitas">
        <Form {...form}>
          <form
            className="grid gap-3 sm:grid-cols-2"
            onSubmit={form.handleSubmit(async (values) => {
              try {
                await add.mutateAsync(values)
                toast.success('Encargado agregado')
                form.reset()
              } catch (e) {
                toast.error(e instanceof Error ? e.message : 'No pudimos agregar')
              }
            })}
          >
            <FormInputField name="firstName" label="Nombre" required />
            <FormInputField name="lastName" label="Apellido" required />
            <FormInputField name="whatsapp" label="WhatsApp" required />
            <FormInputField name="email" label="Correo" type="email" />
            <BrandButton type="submit" loading={add.isPending} className="sm:col-span-2">
              Guardar encargado
            </BrandButton>
          </form>
        </Form>
      </SectionCard>
    </div>
  )
}
