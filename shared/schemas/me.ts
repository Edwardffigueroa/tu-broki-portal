import { z } from 'zod'
import { isValidColombianPhone } from '@/shared/lib/phone'

const personName = z
  .string()
  .trim()
  .min(2, 'Nombre demasiado corto')
  .max(80, 'Nombre demasiado largo')
  .refine((v) => v !== '.', { message: 'Escribe tu nombre' })

export const patchMeSchema = z
  .object({
    name: personName.optional(),
    lasname: personName.optional(),
    phone: z
      .string()
      .trim()
      .refine((v) => isValidColombianPhone(v), {
        message: 'Celular colombiano de 10 dígitos (empieza en 3)',
      })
      .optional(),
    documentType: z.enum(['CC', 'CE', 'NIT', 'PASAPORTE']).optional().nullable(),
    documentNumber: z.string().trim().max(32).optional().nullable(),
  })
  .strict()
  .refine((data) => Object.values(data).some((value) => value != null && String(value).trim() !== ''), {
    message: 'Nada para guardar',
  })
