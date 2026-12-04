import { isOverdue, lineTotal, money, totals, type Invoice } from './invoice'

const fmtDate = (iso: string) =>
  iso ? new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

export function Preview({ invoice }: { invoice: Invoice }) {
  const t = totals(invoice)
  const m = (n: number) => money(n, invoice.currency)
  const stamp = invoice.status === 'paid' ? 'PAID' : isOverdue(invoice) ? 'OVERDUE' : null

  return (
    <article className="paper" aria-label="Invoice preview">
      {stamp && <div className={`stamp ${stamp.toLowerCase()}`}>{stamp}</div>}

      <header className="paper-head">
        <div>
          {invoice.logo ? <img className="paper-logo" src={invoice.logo} alt="Logo" /> : <div className="paper-name">{invoice.from.name || 'Your Business'}</div>}
        </div>
        <div className="paper-title">
          <h2>INVOICE</h2>
          <p>{invoice.number}</p>
        </div>
      </header>

      <section className="paper-meta">
        <div>
          <h3>From</h3>
          <strong>{invoice.from.name || 'Your Business'}</strong>
          {invoice.from.email && <span>{invoice.from.email}</span>}
          <span className="pre">{invoice.from.address}</span>
        </div>
        <div>
          <h3>Bill to</h3>
          <strong>{invoice.to.name || 'Client name'}</strong>
          {invoice.to.email && <span>{invoice.to.email}</span>}
          <span className="pre">{invoice.to.address}</span>
        </div>
        <div className="dates">
          <h3>Issued</h3>
          <span>{fmtDate(invoice.issueDate)}</span>
          <h3>Due</h3>
          <span>{fmtDate(invoice.dueDate)}</span>
        </div>
      </section>

      <table className="paper-table">
        <thead>
          <tr><th>Description</th><th>Qty</th><th>Rate</th><th>Amount</th></tr>
        </thead>
        <tbody>
          {invoice.items.map((i) => (
            <tr key={i.id}>
              <td>{i.description || <em className="muted">Item</em>}</td>
              <td>{i.quantity}</td>
              <td>{m(i.rate)}</td>
              <td>{m(lineTotal(i))}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <section className="paper-totals">
        <div><span>Subtotal</span><span>{m(t.subtotal)}</span></div>
        {t.discount > 0 && (
          <div><span>Discount{invoice.discountType === 'percent' ? ` (${invoice.discount}%)` : ''}</span><span>−{m(t.discount)}</span></div>
        )}
        {invoice.taxPercent > 0 && <div><span>Tax ({invoice.taxPercent}%)</span><span>{m(t.tax)}</span></div>}
        <div className="grand"><span>Total due</span><span>{m(t.total)}</span></div>
      </section>

      {invoice.notes && (
        <footer className="paper-notes">
          <h3>Notes</h3>
          <p className="pre">{invoice.notes}</p>
        </footer>
      )}
    </article>
  )
}
