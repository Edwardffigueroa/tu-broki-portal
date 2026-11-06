import { createSupabaseServerClient } from '@/shared/lib/supabase/server'
import { fetchCoreMe } from '@/shared/lib/portal-auth'
import { jsonFail, jsonOk } from '@/shared/lib/api-response'
import { isProfileComplete } from '@/shared/lib/utils'

export async function GET() {
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user?.email) {
    return jsonFail('No autenticado', 401)
  }

  const {
    data: { session },
  } = await supabase.auth.getSession()
  const token = session?.access_token

  let appUserId: string | null = null
  let profileComplete = false

  if (token) {
    const me = await fetchCoreMe(token)
    if (me) {
      appUserId = me.id
      profileComplete = isProfileComplete(me)
    }
  }

  return jsonOk({
    email: user.email,
    appUserId,
    profileComplete,
  })
}
