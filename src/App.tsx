import { useEffect, useMemo, useState } from 'react'
import { Editor } from './Editor'
import { Preview } from './Preview'
import { sampleInvoices } from './demo'
import { isOverdue, loadInvoices, money, newInvoice, saveInvoices, totals, type Invoice } from './invoice'

// Visiting with ?demo pre-fills sample invoices (used for screenshots and first-time visitors).
function initialInvoices(): Invoice[] {
  const stored = loadInvoices()
  return stored.length === 0 && new URLSearchParams(location.search).has('demo') ? sampleInvoices() : stored
}

export default function App() {
  const [saved, setSaved] = useState<Invoice[]>(initialInvoices)
  const [invoice, setInvoice] = useState<Invoice>(() => saved[0] ?? newInvoice())
  const [tab, setTab] = useState<'edit' | 'preview'>('edit')
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => saveInvoices(saved), [saved])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2200)
    return () => clearTimeout(t)
  }, [toast])

  const isSaved = saved.some((i) => i.id === invoice.id)

  const save = () => {
    const stamped = { ...invoice, updatedAt: new Date().toISOString() }
    setInvoice(stamped)
    setSaved((list) => [stamped, ...list.filter((i) => i.id !== stamped.id)])
    setToast(isSaved ? 'Invoice updated' : 'Invoice saved')
  }

  const remove = (id: string) => {
    if (!confirm('Delete this invoice?')) return
    setSaved((list) => list.filter((i) => i.id !== id))
    if (id === invoice.id) setInvoice(newInvoice(saved.filter((i) => i.id !== id)))
  }

  const duplicate = () => {
    const copy = { ...newInvoice(saved), from: invoice.from, to: invoice.to, items: invoice.items.map((i) => ({ ...i, id: crypto.randomUUID() })) }
    setInvoice(copy)
    setToast('Duplicated as a new draft')
  }

  const stats = useMemo(() => {
    const outstanding = saved.filter((i) => i.status !== 'paid')
    return {
      count: saved.length,
      overdue: saved.filter(isOverdue).length,
      outstanding: outstanding.reduce((sum, i) => sum + totals(i).total, 0),
      currency: saved[0]?.currency ?? invoice.currency,
    }
  }, [saved, invoice.currency])

  return (
    <div className="app" style={{ ['--accent' as string]: invoice.accent }}>
      <header className="topbar no-print">
        <div className="brand">
          <span className="logo-mark">INV</span>
          <div>
            <h1>Invoice Creator</h1>
            <p>Create, save and export professional invoices in seconds</p>
          </div>
        </div>
        <div className="actions">
          <button className="ghost" onClick={() => setInvoice(newInvoice(saved))}>＋ New</button>
          <button className="ghost" onClick={duplicate}>⧉ Duplicate</button>
          <button className="ghost" onClick={save}>💾 {isSaved ? 'Update' : 'Save'}</button>
          <button className="primary" onClick={() => window.print()}>⬇ Export PDF</button>
        </div>
      </header>

      <div className="layout">
        <aside className="sidebar no-print">
          <div className="stats">
            <div><strong>{stats.count}</strong><span>invoices</span></div>
            <div><strong>{stats.overdue}</strong><span>overdue</span></div>
            <div><strong>{money(stats.outstanding, stats.currency)}</strong><span>outstanding</span></div>
          </div>
          <h2>Saved invoices</h2>
          {saved.length === 0 && (
            <>
              <p className="muted">Nothing saved yet. Your invoices are stored in this browser.</p>
              <button
                className="ghost small"
                onClick={() => {
                  const samples = sampleInvoices()
                  setSaved(samples)
                  setInvoice(samples[0])
                }}
              >
                Load sample invoices
              </button>
            </>
          )}
          <ul className="saved-list">
            {saved.map((inv) => (
              <li key={inv.id} className={inv.id === invoice.id ? 'active' : ''}>
                <button className="saved-item" onClick={() => setInvoice(inv)}>
                  <span className="num">{inv.number}</span>
                  <span className="who">{inv.to.name || 'Unnamed client'}</span>
                  <span className="amt">{money(totals(inv).total, inv.currency)}</span>
                  <span className={`badge ${isOverdue(inv) ? 'overdue' : inv.status}`}>
                    {isOverdue(inv) ? 'overdue' : inv.status}
                  </span>
                </button>
                <button className="icon" aria-label={`Delete ${inv.number}`} onClick={() => remove(inv.id)}>✕</button>
              </li>
            ))}
          </ul>
        </aside>

        <main className="workspace">
          <div className="tabs no-print">
            <button className={tab === 'edit' ? 'on' : ''} onClick={() => setTab('edit')}>Edit</button>
            <button className={tab === 'preview' ? 'on' : ''} onClick={() => setTab('preview')}>Preview</button>
          </div>
          <div className={`panes show-${tab}`}>
            <section className="pane editor-pane no-print">
              <Editor invoice={invoice} onChange={setInvoice} />
            </section>
            <section className="pane preview-pane">
              <Preview invoice={invoice} />
            </section>
          </div>
        </main>
      </div>

      {toast && <div className="toast no-print" role="status">{toast}</div>}
    </div>
  )
}
