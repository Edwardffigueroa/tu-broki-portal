/** Colombian mobile: 10 digits starting with 3, or +57… */
export function isValidColombianPhone(input: string): boolean {
  const digits = input.replace(/\D/g, '')
  if (digits.length === 10 && digits.startsWith('3')) return true
  if (digits.length === 12 && digits.startsWith('57') && digits[2] === '3') return true
  return false
}

export function isValidColombianMobile(input: string): boolean {
  return isValidColombianPhone(input)
}
