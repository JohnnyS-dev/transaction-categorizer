const usd = amount =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)

export default function SummaryCards({ totals }) {
  const { totalIncome, totalExpenses, netCashFlow, flaggedCount } = totals
  const netColor = netCashFlow >= 0 ? 'var(--accent-green)' : 'var(--accent-red)'

  return (
    <div className="summary-cards">
      <div className="summary-card">
        <p className="summary-card__label">Total Income</p>
        <p className="summary-card__value tabular" style={{ color: 'var(--accent-green)' }}>
          {usd(totalIncome)}
        </p>
      </div>

      <div className="summary-card">
        <p className="summary-card__label">Total Expenses</p>
        <p className="summary-card__value tabular" style={{ color: 'var(--accent-red)' }}>
          {usd(totalExpenses)}
        </p>
      </div>

      <div className="summary-card">
        <p className="summary-card__label">Net Cash Flow</p>
        <p className="summary-card__value tabular" style={{ color: netColor }}>
          {netCashFlow >= 0 ? '+' : ''}{usd(netCashFlow)}
        </p>
      </div>

      <div className="summary-card">
        <p className="summary-card__label">Flagged</p>
        <p className="summary-card__value tabular" style={{ color: 'var(--accent-amber)' }}>
          {flaggedCount}
          <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--text-secondary)', marginLeft: 6 }}>
            transactions
          </span>
        </p>
      </div>
    </div>
  )
}
