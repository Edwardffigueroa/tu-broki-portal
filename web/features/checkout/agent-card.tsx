import { Icon } from '@/shared/components/ui/icon'
import { whatsappHref as waLink } from '@/web/features/servicios/catalog'

/** "Tu agente": who accompanies the client. Without an agent yet, says when one arrives. */
export function AgentCard({
  agent,
  serviceTitle,
}: {
  agent: { name: string; whatsapp: string | null } | null
  serviceTitle: string
}) {
  if (!agent) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-amber-100 bg-amber-50/70 p-4">
        <Icon name="schedule" className="mt-0.5 text-amber-700" size={22} />
        <div>
          <p className="text-[14px] font-semibold text-on-surface">
            Te asignamos tu agente en menos de 4 horas hábiles
          </p>
          <p className="text-[12px] text-on-surface-variant">Te escribe por WhatsApp para arrancar.</p>
        </div>
      </div>
    )
  }
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-indigo-50 bg-[#f1f3f9]/80 p-4">
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-[16px] font-bold text-white"
        aria-hidden
      >
        {agent.name.charAt(0).toUpperCase()}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">Tu agente</p>
        <p className="truncate text-[15px] font-semibold text-on-surface">{agent.name}</p>
        <p className="text-[12px] text-on-surface-variant">Te acompaña hasta la firma del contrato.</p>
      </div>
      {agent.whatsapp ? (
        <a
          href={waLink(agent.whatsapp, `Hola ${agent.name.split(' ')[0]}, te escribo por mi ${serviceTitle}.`)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-emerald-600 px-4 text-[13px] font-semibold text-white"
        >
          <Icon name="chat" size={16} />
          WhatsApp
        </a>
      ) : null}
    </div>
  )
}
