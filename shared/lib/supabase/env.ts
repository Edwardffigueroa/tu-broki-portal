export function getSupabaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  if (!url) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL is not configured')
  }
  return url
}

export function getSupabaseAnonKey(): string {
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  if (!key) {
    throw new Error('NEXT_PUBLIC_SUPABASE_ANON_KEY is not configured')
  }
  return key
}

export function getCoreApiUrl(): string {
  const url =
    process.env.TUBROKI_CORE_API_URL?.trim() ||
    process.env.TU_BROKI_APP_URL?.trim()
  if (!url) {
    throw new Error('TUBROKI_CORE_API_URL is not configured')
  }
  return url.replace(/\/$/, '')
}
