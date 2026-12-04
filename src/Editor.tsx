import type { ChangeEvent } from 'react'
import { ACCENTS, CURRENCIES, lineTotal, money, newItem, type Invoice, type LineItem, type Party } from './invoice'

interface Props {
  invoice: Invoice
  onChange: (invoice: Invoice) => void
}

export function Editor({ invoice, onChange }: Props) {
  const set = <K extends keyof Invoice>(key: K, value: Invoice[K]) => onChange({ ...invoice, [key]: value })

  const setParty = (side: 'from' | 'to', key: keyof Party, value: string) =>
    set(side, { ...invoice[side], [key]: value })

  const setItem = (id: string, patch: Partial<LineItem>) =>
    set('items', invoice.items.map((i) => (i.id === id ? { ...i, ...patch } : i)))

  const moveItem = (index: number, delta: number) => {
    const items = [...invoice.items]
    const target = index + delta
    if (target < 0 || target >= items.length) return
    ;[items[index], items[target]] = [items[target], items[index]]
    set('items', items)
  }

  const onLogo = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 500_000) {
      alert('Please choose a logo under 500 KB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => set('logo', reader.result as string)
    reader.readAsDataURL(file)
  }

  const num = (v: string) => (v === '' ? 0 : Number(v))

  return (
    <div className="editor">
      <fieldset className="card">
        <legend>Invoice</legend>
        <div className="grid-4">
          <label>Number<input value={invoice.number} onChange={(e) => set('number', e.target.value)} /></label>
          <label>Issue date<input type="date" value={invoice.issueDate} onChange={(e) => set('issueDate', e.target.value)} /></label>
          <label>Due date<input type="date" value={invoice.dueDate} min={invoice.issueDate} onChange={(e) => set('dueDate', e.target.value)} /></label>
          <label>Status
            <select value={invoice.status} onChange={(e) => set('status', e.target.value as Invoice['status'])}>
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="paid">Paid</option>
            </select>
          </label>
        </div>
      </fieldset>

      <div className="grid-2">
        {(['from', 'to'] as const).map((side) => (
          <fieldset className="card" key={side}>
            <legend>{side === 'from' ? 'From (you)' : 'Bill to'}</legend>
            <label>Name<input value={invoice[side].name} placeholder={side === 'from' ? 'Your business' : 'Client name'} onChange={(e) => setParty(side, 'name', e.target.value)} /></label>
            <label>Email<input type="email" value={invoice[side].email} onChange={(e) => setParty(side, 'email', e.target.value)} /></label>
            <label>Address<textarea rows={3} value={invoice[side].address} onChange={(e) => setParty(side, 'address', e.target.value)} /></label>
          </fieldset>
        ))}
      </div>

      <fieldset className="card">
        <legend>Line items</legend>
        <div className="items">
          <div className="items-head">
            <span>Description</span><span>Qty</span><span>Rate</span><span>Amount</span><span />
          </div>
          {invoice.items.map((item, index) => (
            <div className="item-row" key={item.id}>
              <input aria-label="Description" value={item.description} placeholder="Service or product" onChange={(e) => setItem(item.id, { description: e.target.value })} />
              <input aria-label="Quantity" type="number" min={0} step="any" value={item.quantity} onChange={(e) => setItem(item.id, { quantity: num(e.target.value) })} />
              <input aria-label="Rate" type="number" min={0} step="0.01" value={item.rate} onChange={(e) => setItem(item.id, { rate: num(e.target.value) })} />
              <span className="amount">{money(lineTotal(item), invoice.currency)}</span>
              <span className="row-actions">
                <button className="icon" aria-label="Move up" onClick={() => moveItem(index, -1)} disabled={index === 0}>↑</button>
                <button className="icon" aria-label="Move down" onClick={() => moveItem(index, 1)} disabled={index === invoice.items.length - 1}>↓</button>
                <button className="icon" aria-label="Remove line" onClick={() => set('items', invoice.items.filter((i) => i.id !== item.id))} disabled={invoice.items.length === 1}>✕</button>
              </span>
            </div>
          ))}
        </div>
        <button className="ghost add" onClick={() => set('items', [...invoice.items, newItem()])}>＋ Add line</button>
      </fieldset>

      <div className="grid-2">
        <fieldset className="card">
          <legend>Pricing</legend>
          <div className="grid-2">
            <label>Currency
              <select value={invoice.currency} onChange={(e) => set('currency', e.target.value)}>
                {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label>Tax %<input type="number" min={0} max={100} step="0.01" value={invoice.taxPercent} onChange={(e) => set('taxPercent', num(e.target.value))} /></label>
            <label>Discount<input type="number" min={0} step="0.01" value={invoice.discount} onChange={(e) => set('discount', num(e.target.value))} /></label>
            <label>Discount type
              <select value={invoice.discountType} onChange={(e) => set('discountType', e.target.value as Invoice['discountType'])}>
                <option value="percent">%</option>
                <option value="fixed">Fixed amount</option>
              </select>
            </label>
          </div>
        </fieldset>

        <fieldset className="card">
          <legend>Branding</legend>
          <label>Logo<input type="file" accept="image/*" onChange={onLogo} /></label>
          {invoice.logo && <button className="ghost small" onClick={() => set('logo', null)}>Remove logo</button>}
          <div className="swatches" role="radiogroup" aria-label="Accent colour">
            {ACCENTS.map((c) => (
              <button
                key={c}
                role="radio"
                aria-checked={invoice.accent === c}
                aria-label={c}
                className={`swatch ${invoice.accent === c ? 'on' : ''}`}
                style={{ background: c }}
                onClick={() => set('accent', c)}
              />
            ))}
          </div>
        </fieldset>
      </div>

      <fieldset className="card">
        <legend>Notes and payment terms</legend>
        <textarea rows={3} value={invoice.notes} onChange={(e) => set('notes', e.target.value)} />
      </fieldset>
    </div>
  )
}
