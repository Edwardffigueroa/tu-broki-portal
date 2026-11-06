import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-surface px-5 text-center">
      <h1 className="text-[22px] font-bold text-on-surface">Página no encontrada</h1>
      <p className="mt-2 text-[14px] text-on-surface-variant">Ese enlace no existe en el portal.</p>
      <Link
        href="/login"
        className="mt-6 rounded-full bg-primary px-6 py-2.5 text-[13px] font-bold text-white"
      >
        Ir al inicio de sesión
      </Link>
    </main>
  )
}
