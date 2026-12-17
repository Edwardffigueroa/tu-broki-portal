/** $629.000 COP — COP with dot thousands separator (brand rule). */
export function formatCop(value: number): string {
  const rounded = Math.round(value)
  const withDots = String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return `$${withDots} COP`
}
