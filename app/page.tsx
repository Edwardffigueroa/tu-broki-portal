import { redirect } from 'next/navigation'

/** `/` is handled by `proxy.ts`; this is a safe fallback for direct RSC renders. */
export default function Home() {
  redirect('/mis-inmuebles')
}
