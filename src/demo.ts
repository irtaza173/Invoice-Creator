import type { Invoice } from './invoice'

const iso = (offsetDays: number) => {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  return d.toISOString().slice(0, 10)
}

const from = { name: 'Nexora Solutions', email: 'billing@nexora.dev', address: 'Blue Area, Islamabad\nPakistan' }
const notes = 'Payment due within 14 days.\nBank transfer or card. Thank you for your business!'

function make(
  number: string,
  to: Invoice['to'],
  items: [string, number, number][],
  status: Invoice['status'],
  issuedDaysAgo: number,
  accent: string,
): Invoice {
  return {
    id: crypto.randomUUID(),
    number,
    issueDate: iso(-issuedDaysAgo),
    dueDate: iso(14 - issuedDaysAgo),
    currency: 'USD',
    from,
    to,
    items: items.map(([description, quantity, rate]) => ({ id: crypto.randomUUID(), description, quantity, rate })),
    taxPercent: 5,
    discount: 10,
    discountType: 'percent',
    notes,
    logo: null,
    accent,
    status,
    updatedAt: new Date().toISOString(),
  }
}

export function sampleInvoices(): Invoice[] {
  const year = new Date().getFullYear()
  return [
    make(`INV-${year}-0003`, { name: 'Acme Health Ltd.', email: 'accounts@acmehealth.com', address: '221 Harley Street\nLondon, UK' },
      [['Patient portal: appointment module', 1, 2400], ['REST API integration (lab reports)', 16, 65], ['Code review & QA support', 6, 55]],
      'sent', 0, '#0d9488'),
    make(`INV-${year}-0002`, { name: 'Nordic Retail ApS', email: 'finance@nordicretail.dk', address: 'Copenhagen, Denmark' },
      [['Checkout flow redesign', 1, 1800]], 'paid', 25, '#2563eb'),
    make(`INV-${year}-0001`, { name: 'Bright Labs', email: 'hello@brightlabs.io', address: 'Dubai, UAE' },
      [['Angular analytics dashboard', 1, 950]], 'sent', 60, '#7c3aed'),
  ]
}
