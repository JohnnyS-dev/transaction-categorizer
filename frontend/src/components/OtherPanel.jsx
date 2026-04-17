import { useState } from 'react'

const usd = amount =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)

const EXPENSE_CATEGORIES = [
  'Food & Dining', 'Groceries', 'Transportation', 'Shopping',
  'Entertainment', 'Utilities', 'Healthcare', 'Subscriptions', 'Travel', 'Investments',
]

const INCOME_CATEGORIES = [
  'Paycheck / Direct Deposit', 'Freelance / Contract', 'Transfer In', 'Refund',
]

export default function OtherPanel({ otherTransactions, onCategoryChange }) {
  const [isOpen, setIsOpen] = useState(true)
  // Tracks each transaction's selected dropdown value by id
  const [selections, setSelections] = useState({})

  if (!otherTransactions.length) return null

  function handleSelectChange(id, value) {
    setSelections(prev => ({ ...prev, [id]: value }))
  }

  function handleApprove(transaction) {
    const chosen = selections[transaction.id]
    if (!chosen) return
    onCategoryChange(transaction.id, chosen)
    setSelections(prev => {
      const next = { ...prev }
      delete next[transaction.id]
      return next
    })
  }

  return (
    <div className="panel">
      <div className="panel__header" onClick={() => setIsOpen(prev => !prev)}>
        <span className="panel__title">
          Uncategorized Transactions ({otherTransactions.length}) — Help us sort these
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
          {otherTransactions.map(t => {
            const categories = t.type === 'EXPENSE' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES
            const selected = selections[t.id] || ''

            return (
              <div key={t.id} className="other-item">
                <div className="other-item__info">
                  <div className="flagged-item__desc">{t.description}</div>
                  <div className="flagged-item__meta">{t.date} · {usd(t.amount)}</div>
                </div>

                <select
                  className="other-item__select"
                  value={selected}
                  onChange={e => handleSelectChange(t.id, e.target.value)}
                >
                  <option value="" disabled>Select category…</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>

                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={!selected}
                  onClick={() => handleApprove(t)}
                >
                  Approve
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
