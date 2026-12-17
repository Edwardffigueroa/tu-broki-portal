/** Mock finance data — UI-only until billing APIs exist. */

export type MockProperty = {
  id: string
  label: string
}

export type TxStatus = 'pagada' | 'pendiente' | 'programada' | 'fallida'

export type MockTransaction = {
  id: string
  concept: string
  kind: 'servicio' | 'suscripcion' | 'poliza' | 'ajuste'
  amount: number
  status: TxStatus
  paidAt?: string
  dueAt?: string
  propertyId: string
  propertyLabel: string
  method?: string
  invoiceNumber?: string
  notes?: string
}

export type MockIncome = {
  id: string
  type: 'canon' | 'venta'
  amount: number
  receivedAt: string
  propertyId: string
  propertyLabel: string
  contractRef: string
  payerName: string
  payerId: string
  proofLabel: string
  notes?: string
}

export type MockBankAccount = {
  bankName: string
  accountType: 'ahorros' | 'corriente'
  accountNumber: string
  holderName: string
  holderDocType: 'CC' | 'NIT' | 'CE'
  holderDocNumber: string
  isPrimary: boolean
}

export const MOCK_FINANCE_PROPERTIES: MockProperty[] = [
  { id: 'mock-prop-calle2', label: 'Calle 2 · Cali' },
  { id: 'mock-prop-norte', label: 'Apto Norte · Bogotá' },
  { id: 'mock-prop-poblado', label: 'Loft Poblado · Medellín' },
]

export const MOCK_TRANSACTIONS: MockTransaction[] = [
  {
    id: 'tx-1001',
    concept: 'Publicación + atención a interesados',
    kind: 'servicio',
    amount: 499_000,
    status: 'pagada',
    paidAt: '2026-03-12',
    propertyId: 'mock-prop-calle2',
    propertyLabel: 'Calle 2 · Cali',
    method: 'Wompi · tarjeta',
    invoiceNumber: 'TB-FV-2026-0312',
    notes: 'Pago único. Sin comisión porcentual.',
  },
  {
    id: 'tx-1002',
    concept: 'TuBroki Te Cuida — marzo 2026',
    kind: 'suscripcion',
    amount: 59_000,
    status: 'pagada',
    paidAt: '2026-03-01',
    propertyId: 'mock-prop-calle2',
    propertyLabel: 'Calle 2 · Cali',
    method: 'Débito automático',
    invoiceNumber: 'TB-FV-2026-0301',
  },
  {
    id: 'tx-1003',
    concept: 'Validación de antecedentes (2 personas)',
    kind: 'servicio',
    amount: 78_000,
    status: 'pendiente',
    dueAt: '2026-03-20',
    propertyId: 'mock-prop-norte',
    propertyLabel: 'Apto Norte · Bogotá',
    notes: 'Pendiente de confirmación Wompi.',
  },
  {
    id: 'tx-1004',
    concept: 'TuBroki Te Cuida — abril 2026',
    kind: 'suscripcion',
    amount: 59_000,
    status: 'programada',
    dueAt: '2026-04-01',
    propertyId: 'mock-prop-calle2',
    propertyLabel: 'Calle 2 · Cali',
    method: 'Débito automático',
  },
  {
    id: 'tx-1005',
    concept: 'Todo para arrendar',
    kind: 'servicio',
    amount: 629_000,
    status: 'pagada',
    paidAt: '2026-02-18',
    propertyId: 'mock-prop-poblado',
    propertyLabel: 'Loft Poblado · Medellín',
    method: 'PSE',
    invoiceNumber: 'TB-FV-2026-0218',
  },
  {
    id: 'tx-1006',
    concept: 'TuBroki Te Cuida — febrero 2026',
    kind: 'suscripcion',
    amount: 59_000,
    status: 'fallida',
    dueAt: '2026-02-01',
    propertyId: 'mock-prop-calle2',
    propertyLabel: 'Calle 2 · Cali',
    method: 'Débito automático',
    notes: 'Tarjeta rechazada. Reintentamos el 3 de feb.',
  },
]

export const MOCK_INCOMES: MockIncome[] = [
  {
    id: 'inc-2001',
    type: 'canon',
    amount: 2_100_000,
    receivedAt: '2026-03-05',
    propertyId: 'mock-prop-calle2',
    propertyLabel: 'Calle 2 · Cali',
    contractRef: 'CTR-ARR-8841',
    payerName: 'Camila Ríos',
    payerId: 'CC 1.024.556.778',
    proofLabel: 'Comprobante Bancolombia · ref 8841203',
    notes: 'Canon marzo. Transferencia el día 5.',
  },
  {
    id: 'inc-2002',
    type: 'canon',
    amount: 2_100_000,
    receivedAt: '2026-02-05',
    propertyId: 'mock-prop-calle2',
    propertyLabel: 'Calle 2 · Cali',
    contractRef: 'CTR-ARR-8841',
    payerName: 'Camila Ríos',
    payerId: 'CC 1.024.556.778',
    proofLabel: 'Comprobante Bancolombia · ref 8841190',
  },
  {
    id: 'inc-2003',
    type: 'canon',
    amount: 3_450_000,
    receivedAt: '2026-03-03',
    propertyId: 'mock-prop-norte',
    propertyLabel: 'Apto Norte · Bogotá',
    contractRef: 'CTR-ARR-9120',
    payerName: 'Andrés Molina',
    payerId: 'CC 79.445.221',
    proofLabel: 'Comprobante Nequi · ref NQ-33102',
  },
  {
    id: 'inc-2004',
    type: 'venta',
    amount: 12_500_000,
    receivedAt: '2026-01-22',
    propertyId: 'mock-prop-poblado',
    propertyLabel: 'Loft Poblado · Medellín',
    contractRef: 'CTR-VTA-441',
    payerName: 'Inversiones Andina SAS',
    payerId: 'NIT 901.223.441',
    proofLabel: 'Transferencia Davivienda · ref DV-77821',
    notes: 'Anticipo de separación (mock).',
  },
]

/** Monthly projection bars (mock) — next 6 months of canon. */
export const MOCK_INCOME_PROJECTION = [
  { month: 'Abr', amount: 5_550_000 },
  { month: 'May', amount: 5_550_000 },
  { month: 'Jun', amount: 5_550_000 },
  { month: 'Jul', amount: 5_720_000 },
  { month: 'Ago', amount: 5_720_000 },
  { month: 'Sep', amount: 5_720_000 },
]

export const MOCK_BANK_DEFAULT: MockBankAccount = {
  bankName: 'Bancolombia',
  accountType: 'ahorros',
  accountNumber: '****4521',
  holderName: 'Andrea Restrepo',
  holderDocType: 'CC',
  holderDocNumber: '43.221.908',
  isPrimary: true,
}

export function txStatusLabel(status: TxStatus) {
  switch (status) {
    case 'pagada':
      return 'Pagada'
    case 'pendiente':
      return 'Pendiente'
    case 'programada':
      return 'Próximo pago'
    case 'fallida':
      return 'Fallida'
  }
}

export function txStatusTone(status: TxStatus) {
  switch (status) {
    case 'pagada':
      return 'bg-emerald-50 text-emerald-700'
    case 'pendiente':
      return 'bg-amber-50 text-amber-700'
    case 'programada':
      return 'bg-primary-fixed text-primary'
    case 'fallida':
      return 'bg-error-container text-destructive'
  }
}
