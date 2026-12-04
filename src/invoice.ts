export interface LineItem {
  id: string
  description: string
  quantity: number
  rate: number
}

export interface Party {
  name: string
  email: string
  address: string
}

export interface Invoice {
  id: string
  number: string
  issueDate: string
  dueDate: string
  currency: string
  from: Party
  to: Party
  items: LineItem[]
  taxPercent: number
  discount: number
  discountType: 'percent' | 'fixed'
  notes: string
  logo: string | null
  accent: string
  status: 'draft' | 'sent' | 'paid'
  updatedAt: string
}

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'PKR', 'AED', 'SAR', 'DKK', 'INR', 'CAD', 'AUD'] as const

export const ACCENTS = ['#0d9488', '#2563eb', '#7c3aed', '#db2777', '#ea580c', '#0f172a'] as const

const uid = () => crypto.randomUUID()

const isoDate = (d: Date) => d.toISOString().slice(0, 10)

export function newItem(): LineItem {
  return { id: uid(), description: '', quantity: 1, rate: 0 }
}

export function newInvoice(previous?: Invoice[]): Invoice {
  const today = new Date()
  const due = new Date(today)
  due.setDate(due.getDate() + 14)

  const last = previous?.[0]
  return {
    id: uid(),
    number: nextNumber(previous ?? []),
    issueDate: isoDate(today),
    dueDate: isoDate(due),
    currency: last?.currency ?? 'USD',
    // Re-use the sender details from the latest invoice: you're usually the same business.
    from: last?.from ?? { name: '', email: '', address: '' },
    to: { name: '', email: '', address: '' },
    items: [newItem()],
    taxPercent: last?.taxPercent ?? 0,
    discount: 0,
    discountType: 'percent',
    notes: last?.notes ?? 'Thank you for your business!',
    logo: last?.logo ?? null,
    accent: last?.accent ?? ACCENTS[0],
    status: 'draft',
    updatedAt: today.toISOString(),
  }
}

function nextNumber(invoices: Invoice[]): string {
  const year = new Date().getFullYear()
  const max = invoices
    .map((i) => /^INV-(\d{4})-(\d+)$/.exec(i.number))
    .filter((m): m is RegExpExecArray => m !== null && Number(m[1]) === year)
    .reduce((acc, m) => Math.max(acc, Number(m[2])), 0)
  return `INV-${year}-${String(max + 1).padStart(4, '0')}`
}

export interface Totals {
  subtotal: number
  discount: number
  tax: number
  total: number
}

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100

export function lineTotal(item: LineItem): number {
  return round2((item.quantity || 0) * (item.rate || 0))
}

export function totals(inv: Invoice): Totals {
  const subtotal = round2(inv.items.reduce((sum, i) => sum + lineTotal(i), 0))
  const rawDiscount = inv.discountType === 'percent' ? (subtotal * (inv.discount || 0)) / 100 : inv.discount || 0
  const discount = round2(Math.min(Math.max(rawDiscount, 0), subtotal))
  const tax = round2(((subtotal - discount) * (inv.taxPercent || 0)) / 100)
  return { subtotal, discount, tax, total: round2(subtotal - discount + tax) }
}

export function money(amount: number, currency: string): string {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount)
}

export function isOverdue(inv: Invoice): boolean {
  return inv.status !== 'paid' && inv.dueDate < isoDate(new Date())
}

// ---- persistence ----
const KEY = 'invoice-creator:v1'

export function loadInvoices(): Invoice[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Invoice[]) : []
  } catch {
    return []
  }
}

export function saveInvoices(invoices: Invoice[]): void {
  localStorage.setItem(KEY, JSON.stringify(invoices))
}
