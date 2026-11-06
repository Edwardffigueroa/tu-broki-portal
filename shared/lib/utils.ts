import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrencyCop(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

function meaningfulName(value?: string | null): boolean {
  const trimmed = value?.trim()
  return Boolean(trimmed && trimmed !== '.')
}

export function isProfileComplete(user: {
  name?: string | null
  lasname?: string | null
  phone?: string | null
}): boolean {
  return meaningfulName(user.name) && meaningfulName(user.lasname) && Boolean(user.phone?.trim())
}
