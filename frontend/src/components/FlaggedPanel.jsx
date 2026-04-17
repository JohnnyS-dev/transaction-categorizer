import { useState } from 'react'

const usd = amount =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)

export default function FlaggedPanel({ flaggedTransactions, onFlagDismiss }) {
  const [isOpen, setIsOpen] = useState(false)

  if (!flaggedTransactions.length) return null

  return (
    <div className="panel">
      <div className="panel__header" onClick={() => setIsOpen(prev => !prev)}>
        <span className="panel__title" style={{ color: 'var(--accent-amber)' }}>
          ⚠ Unusual Transactions ({flaggedTransactions.length})
        </span>
        <svg
          className={`panel__chevron ${isOpen ? 'panel__chevron--open' : ''}`}
          width="16" height="16" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth="2"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>

      {isOpen && (
        <div className="panel__body">
          {flaggedTransactions.map(t => (
            <div key={t.id} className="flagged-item">
              <div className="flagged-item__info">
                <div className="flagged-item__desc">{t.description}</div>
                <div className="flagged-item__meta">{t.date} · {t.category}</div>
              </div>

              <span className="flagged-item__amount">{usd(t.amount)}</span>

              <div className="flagged-item__actions">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => onFlagDismiss(t.id)}>
                  Looks Normal
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--accent-amber)', border: '1px solid rgba(245,158,11,0.3)' }}
                >
                  Keep Flag
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
