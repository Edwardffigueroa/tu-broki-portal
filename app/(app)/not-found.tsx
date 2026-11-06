import Link from 'next/link'
import { Icon } from '@/shared/components/ui/icon'

export default function AppNotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center rounded-3xl bg-white p-8 text-center bubble-shadow">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-fixed text-primary">
        <Icon name="search_off" size={24} />
      </div>
      <h2 className="text-[18px] font-bold text-on-surface">No encontramos esta página</h2>
      <p className="mt-1 text-[14px] text-on-surface-variant">
        Revisa el enlace o vuelve a tus inmuebles.
      </p>
      <Link
        href="/mis-inmuebles"
        className="motion-press mt-5 rounded-full bg-primary px-6 py-2.5 text-[13px] font-bold text-white"
      >
        Ir a inmuebles
      </Link>
    </div>
  )
}
