const COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
  '#06b6d4', '#f97316', '#84cc16', '#ec4899', '#a78bfa',
]

const usd = amount =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)

export default function CategoryCards({ categoryResults, activeTab }) {
  const filtered = categoryResults
    .filter(cr => cr.type === (activeTab === 'expenses' ? 'EXPENSE' : 'INCOME'))
    .sort((a, b) => b.total - a.total)

  const maxTotal = filtered[0]?.total ?? 1

  if (!filtered.length) {
    return (
      <div className="category-cards">
        <p style={{ color: 'var(--text-muted)', fontSize: 13, padding: '12px 0' }}>
          No categories for this view.
        </p>
      </div>
    )
  }

  return (
    <div className="category-cards">
      {filtered.map((cr, index) => {
        const barWidth = Math.round((cr.total / maxTotal) * 100)
        const color = COLORS[index % COLORS.length]

        return (
          <div key={cr.category} className="category-card">
            <div className="category-card__top">
              <span className="category-card__name">{cr.category}</span>
              <span className="category-card__amount tabular" style={{ color }}>
                {usd(cr.total)}
              </span>
            </div>

            <div className="category-card__meta">
              <span>{cr.count} transaction{cr.count !== 1 ? 's' : ''}</span>
              <span>{cr.percentage.toFixed(1)}% of {activeTab === 'expenses' ? 'expenses' : 'income'}</span>
            </div>

            <div className="category-card__bar-track">
              <div
                className="category-card__bar-fill"
                style={{ width: `${barWidth}%`, background: color }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
