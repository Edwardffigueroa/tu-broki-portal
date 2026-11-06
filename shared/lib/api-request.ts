import { z } from 'zod'

const apiResponseSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  error: z.string().or(z.array(z.any())).optional(),
})

export type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: string }

export async function apiRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const isForm = options.body instanceof FormData
    const response = await fetch(url, {
      credentials: 'include',
      ...options,
      headers: isForm
        ? { ...options.headers }
        : {
            'Content-Type': 'application/json',
            ...options.headers,
          },
    })

    const result = await response.json()
    const parsed = apiResponseSchema.safeParse(result)

    if (!parsed.success) {
      return { success: false, error: 'Respuesta inválida del servidor' }
    }

    if (!parsed.data.success) {
      return {
        success: false,
        error:
          typeof parsed.data.error === 'string'
            ? parsed.data.error
            : 'No pudimos completar esto. Inténtalo otra vez.',
      }
    }

    return { success: true, data: parsed.data.data as T }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'No pudimos conectar. Revisa tu red.',
    }
  }
}
