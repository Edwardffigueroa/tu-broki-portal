export type FichaOption = { value: string; label: string }

export const REGIME_OPTIONS: FichaOption[] = [
  { value: 'conjunto_residencial', label: 'Conjunto residencial' },
  { value: 'edificio', label: 'Edificio' },
  { value: 'propiedad_independiente', label: 'Propiedad independiente' },
  { value: 'copropiedad_casa_dividida', label: 'Copropiedad (casa dividida)' },
  { value: 'otro', label: 'Otro' },
]

export const ACCESS_OPTIONS: FichaOption[] = [
  { value: 'porteria_24h', label: 'Portería 24 horas' },
  { value: 'porteria_12h', label: 'Portería 12 horas' },
  { value: 'porteria_8h', label: 'Portería 8 horas' },
  { value: 'acceso_digital', label: 'Acceso digital' },
  { value: 'sin_porteria', label: 'Sin portería' },
  { value: 'independiente', label: 'Independiente' },
  { value: 'otro', label: 'Otro' },
]

export const USE_OPTIONS: FichaOption[] = [
  { value: 'residencial', label: 'Residencial' },
  { value: 'comercial', label: 'Comercial' },
  { value: 'mixto', label: 'Mixto' },
]

export const CONDITION_OPTIONS: FichaOption[] = [
  { value: 'nuevo', label: 'Nuevo' },
  { value: 'usado', label: 'Usado' },
  { value: 'remodelado', label: 'Remodelado' },
]

export const STRATUM_OPTIONS: FichaOption[] = [
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '3', label: '3' },
  { value: '4', label: '4' },
  { value: '5', label: '5' },
  { value: '6', label: '6' },
  { value: 'na', label: 'N/A' },
]

export const FLOOR_OPTIONS: FichaOption[] = [
  { value: 'Sótano', label: 'Sótano' },
  { value: 'Semisótano', label: 'Semisótano' },
  { value: '1', label: '1 (primer piso)' },
  ...Array.from({ length: 39 }, (_, index) => ({ value: String(index + 2), label: String(index + 2) })),
  { value: 'Más de 40', label: 'Más de 40' },
]

export const CONTRACT_MONTH_OPTIONS: FichaOption[] = [
  { value: '6', label: '6 meses' },
  { value: '12', label: '12 meses' },
  { value: '24', label: '24 meses' },
  { value: '36', label: '36 meses' },
]

export const AMENITY_OPTIONS: FichaOption[] = [
  { value: 'piscina', label: 'Piscina' },
  { value: 'gym', label: 'Gimnasio' },
  { value: 'salon_social', label: 'Salón social' },
  { value: 'zonas_verdes', label: 'Zonas verdes' },
  { value: 'parque_infantil', label: 'Parque infantil' },
  { value: 'ascensor', label: 'Ascensor' },
  { value: 'vigilancia', label: 'Vigilancia / Portería 24h' },
  { value: 'zona_bbq', label: 'Zona BBQ' },
  { value: 'lavanderia', label: 'Lavandería' },
  { value: 'deposito_basura', label: 'Depósito de basura' },
]

export const FEATURE_OPTIONS: FichaOption[] = [
  { value: 'balcon', label: 'Balcón' },
  { value: 'zona_lavanderia', label: 'Zona de lavandería' },
  { value: 'vestier_closet_amplio', label: 'Vestier o clóset amplio' },
  { value: 'calentador_agua', label: 'Calentador de agua' },
  { value: 'cocina_integral', label: 'Cocina integral' },
  { value: 'buena_iluminacion_natural', label: 'Buena iluminación natural' },
  { value: 'ventilacion_natural', label: 'Ventilación natural' },
  { value: 'aire_acondicionado', label: 'Aire acondicionado' },
  { value: 'terraza_patio', label: 'Terraza o patio' },
  { value: 'estudio_home_office', label: 'Estudio / espacio para home office' },
]

export const PARKING_USE_OPTIONS: FichaOption[] = [
  { value: 'independiente_paralelo', label: 'Independiente - Paralelo' },
  { value: 'lineal', label: 'Lineal' },
]

export const PARKING_TYPE_OPTIONS: FichaOption[] = [
  { value: 'uso_exclusivo', label: 'Uso exclusivo' },
  { value: 'comunitario', label: 'Comunitario' },
]

export const PARKING_LOCATION_OPTIONS: FichaOption[] = [
  { value: 'sotano', label: 'Sótano' },
  { value: 'semisotano', label: 'Semisótano' },
  { value: 'plataforma', label: 'Plataforma' },
  { value: 'primer_piso', label: 'Primer piso' },
]

export const PARKING_CONDITION_OPTIONS: FichaOption[] = [
  { value: 'cubierto', label: 'Cubierto' },
  { value: 'descubierto', label: 'Descubierto' },
]

export const YES_NO_OPTIONS: FichaOption[] = [
  { value: 'si', label: 'Sí' },
  { value: 'no', label: 'No' },
]

export const TRASH_LOCATION_OPTIONS: FichaOption[] = [
  { value: 'sotano', label: 'Sótano' },
  { value: 'nivel_apartamento', label: 'Nivel de apartamento' },
  { value: 'exterior', label: 'Exterior' },
  { value: 'otro', label: 'Otro' },
]

export const BILLING_OPTIONS: FichaOption[] = [
  { value: 'independientes', label: 'Independientes' },
  { value: 'compartidos', label: 'Compartidos' },
]

export const FURNISHED_OPTIONS: FichaOption[] = [
  { value: 'no', label: 'No' },
  { value: 'parcial', label: 'Parcial' },
  { value: 'total', label: 'Total' },
]

export const PET_OPTIONS: FichaOption[] = [
  { value: 'si', label: 'Sí' },
  { value: 'no', label: 'No' },
  { value: 'depende', label: 'Depende del tipo de mascota' },
]

export const INCLUDED_SERVICE_OPTIONS: FichaOption[] = [
  { value: 'agua', label: 'Agua' },
  { value: 'gas', label: 'Gas' },
  { value: 'energia', label: 'Energía' },
  { value: 'internet', label: 'Internet / TV Cable' },
]

export const SHOWING_OPTIONS: FichaOption[] = [
  { value: 'propietario', label: 'El propietario' },
  { value: 'familiar', label: 'Un familiar' },
  { value: 'porteria_administracion', label: 'Portería o administración' },
  { value: 'otra_persona', label: 'Otra persona' },
]

export const DOCUMENT_TYPE_OPTIONS: FichaOption[] = [
  { value: 'CC', label: 'Cédula de ciudadanía' },
  { value: 'CE', label: 'Cédula de extranjería' },
  { value: 'NIT', label: 'NIT' },
  { value: 'PASAPORTE', label: 'Pasaporte' },
]

export const VISIT_DAYS = [
  { value: 'lunes', label: 'Lunes' },
  { value: 'martes', label: 'Martes' },
  { value: 'miercoles', label: 'Miércoles' },
  { value: 'jueves', label: 'Jueves' },
  { value: 'viernes', label: 'Viernes' },
  { value: 'sabado', label: 'Sábado' },
  { value: 'domingo', label: 'Domingo' },
] as const

export const VISIT_SLOTS = [
  { value: '8_12', label: '8:00 a.m. – 12:00 p.m.' },
  { value: '2_5', label: '2:00 p.m. – 5:00 p.m.' },
  { value: '5_7', label: '5:00 p.m. – 7:00 p.m.' },
] as const

export const FICHA_DOCUMENTS = [
  { name: 'Cédula del propietario', hint: 'Cédula o NIT de quien arrienda, legible y a color.' },
  { name: 'Certificado de tradición', hint: 'Expedido hace máximo 60 días. PDF preferiblemente.' },
  { name: 'Paz y salvo predial', hint: 'Opcional.' },
  { name: 'Paz y salvo administración', hint: 'Opcional.' },
  { name: 'Escritura', hint: 'Opcional.' },
  { name: 'Contrato de servicios públicos', hint: 'Opcional.' },
  { name: 'Plano', hint: 'Plano del inmueble, si lo tienes.' },
  { name: 'Poder del propietario', hint: 'Solo si otra persona muestra el inmueble.' },
] as const
