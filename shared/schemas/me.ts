import { z } from 'zod'
import { isValidColombianPhone } from '@/shared/lib/phone'

export const patchMeSchema = z
  .object({
    name: z
      .string({ required_error: 'Escribe tu nombre' })
      .trim()
      .min(2, 'Nombre demasiado corto')
      .max(80, 'Nombre demasiado largo')
      .refine((v) => v !== '.', { message: 'Escribe tu nombre' }),
    lasname: z
      .string({ required_error: 'Escribe tu apellido' })
      .trim()
      .min(2, 'Apellido demasiado corto')
      .max(80, 'Apellido demasiado largo')
      .refine((v) => v !== '.', { message: 'Escribe tu apellido' }),
    phone: z
      .string({ required_error: 'Escribe tu celular' })
      .trim()
      .refine((v) => isValidColombianPhone(v), {
        message: 'Celular colombiano de 10 dígitos (empieza en 3)',
      }),
  })
  .strict()
