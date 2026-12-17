import { redirect } from 'next/navigation'

/** `/servicios/productos` no es una pantalla: sin esto lo atraparía `[trackId]`. */
export default function Page() {
  redirect('/servicios')
}
