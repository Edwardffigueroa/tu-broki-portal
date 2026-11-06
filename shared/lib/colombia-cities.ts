/** Common cities for owner forms — keep labels user-facing. */
export const COLOMBIA_CITIES = [
  'Cali',
  'Bogotá',
  'Medellín',
  'Barranquilla',
  'Cartagena',
  'Bucaramanga',
  'Pereira',
  'Manizales',
  'Armenia',
  'Ibagué',
  'Pasto',
  'Neiva',
  'Popayán',
  'Santa Marta',
  'Villavicencio',
  'Cúcuta',
  'Otra',
] as const

export type ColombiaCity = (typeof COLOMBIA_CITIES)[number]
