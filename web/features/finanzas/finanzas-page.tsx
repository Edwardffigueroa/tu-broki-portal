'use client'

import { Icon } from '@/shared/components/ui/icon'
import { FadeIn } from '@/web/features/shell/fade-in'

export function FinanzasPage() {
  return (
    <FadeIn>
      <div className="relative overflow-hidden rounded-3xl bg-white p-8 text-center bubble-shadow lg:p-14">
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-[320px] w-[320px] rounded-full bg-gradient-to-b from-primary-fixed/30 to-transparent opacity-50 blur-3xl" />
        </div>
        <div className="relative z-10 flex flex-col items-center">
          <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-primary-fixed/40">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-[0_10px_25px_-5px_rgba(79,70,229,0.18)]">
              <Icon name="account_balance_wallet" className="text-primary" size={28} />
            </div>
          </div>
          <h1 className="mb-2 text-[26px] font-extrabold tracking-tight text-on-surface">
            Finanzas del portafolio
          </h1>
          <p className="mb-6 max-w-md text-[14px] text-on-surface-variant">
            Aquí verás cánones, administración y pagos cuando actives Te Cuida o tengas contratos
            bajo gestión. Mientras tanto, cotiza con nosotros por WhatsApp.
          </p>
          <a
            href="https://wa.me/573150949989"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-primary-container px-8 py-3.5 text-[14px] font-bold text-white shadow-[0_16px_36px_-6px_rgba(79,70,229,0.4)]"
          >
            <Icon name="support_agent" size={20} />
            Hablar con soporte
          </a>
        </div>
      </div>
    </FadeIn>
  )
}
