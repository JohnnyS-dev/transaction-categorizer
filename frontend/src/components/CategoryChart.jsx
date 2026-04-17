import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

const COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
  '#06b6d4', '#f97316', '#84cc16', '#ec4899', '#a78bfa',
]

const usd = amount =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)

// Rendered as an SVG <g> inside the donut hole via Recharts' label prop
function CentreLabel({ cx, cy, total }) {
  return (
    <g>
      <text x={cx} y={cy - 6} textAnchor="middle" fill="#94a3b8" fontSize={11} fontFamily="Inter,sans-serif">
        Total
      </text>
      <text x={cx} y={cy + 12} textAnchor="middle" fill="#e2e8f0" fontSize={15} fontWeight="700" fontFamily="Inter,sans-serif">
        {usd(total)}
      </text>
    </g>
  )
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const { category, total, percentage } = payload[0].payload
  return (
    <div style={{
      background: '#141d35',
      border: '1px solid #1e2d4a',
      borderRadius: 8,
      padding: '10px 14px',
      fontSize: 12,
      color: '#e2e8f0',
    }}>
      <div style={{ fontWeight: 600, marginBottom: 4 }}>{category}</div>
      <div style={{ color: '#94a3b8' }}>{usd(total)} · {percentage.toFixed(1)}%</div>
    </div>
  )
}

export default function CategoryChart({ categoryResults, activeTab, totals, chartRef }) {
  const filtered = categoryResults.filter(
    cr => cr.type === (activeTab === 'expenses' ? 'EXPENSE' : 'INCOME')
  )

  const total = activeTab === 'expenses' ? totals.totalExpenses : totals.totalIncome

  const chartData = filtered.map(cr => ({
    name:       cr.category,
    value:      cr.total,
    category:   cr.category,
    total:      cr.total,
    percentage: cr.percentage,
  }))

  if (!chartData.length) {
    return (
      <div className="chart-card" ref={chartRef} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 280 }}>
        <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No data for this view</p>
      </div>
    )
  }

  return (
    <div className="chart-card" ref={chartRef}>
      <p className="chart-card__title">
        {activeTab === 'expenses' ? 'Expenses' : 'Income'} by Category
      </p>

      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={70}
            outerRadius={110}
            dataKey="value"
            paddingAngle={2}
            label={false}
          >
            {chartData.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="transparent" />
            ))}
            <CentreLabel cx={0} cy={0} total={total} />
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
