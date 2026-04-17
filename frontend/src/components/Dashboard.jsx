import SummaryCards from './SummaryCards'
import ToggleSwitch from './ToggleSwitch'
import CategoryChart from './CategoryChart'
import CategoryCards from './CategoryCards'
import FlaggedPanel from './FlaggedPanel'
import OtherPanel from './OtherPanel'
import ExportButton from './ExportButton'

export default function Dashboard({
  transactions,
  categoryResults,
  totals,
  activeTab,
  onTabChange,
  onFlagDismiss,
  onCategoryChange,
  onNewFile,
  demoMode,
  chartRef,
}) {
  const flaggedTransactions = transactions.filter(t => t.flagged)
  const otherTransactions   = transactions.filter(
    t => t.category === 'Other Expenses' || t.category === 'Other Income'
  )

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div className="dashboard-header__title">
          Transaction Categorizer
          {demoMode && <span className="demo-badge">DEMO</span>}
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <ExportButton
            transactions={transactions}
            categoryResults={categoryResults}
            totals={totals}
            chartRef={chartRef}
          />
          <button className="btn btn-ghost" onClick={onNewFile} type="button">
            ← New File
          </button>
        </div>
      </header>

      <div className="dashboard-content">
        <SummaryCards totals={totals} />

        <div>
          <ToggleSwitch activeTab={activeTab} onTabChange={onTabChange} />
        </div>

        <div className="dashboard-main">
          <CategoryChart
            categoryResults={categoryResults}
            activeTab={activeTab}
            totals={totals}
            chartRef={chartRef}
          />
          <CategoryCards
            categoryResults={categoryResults}
            activeTab={activeTab}
            totals={totals}
          />
        </div>

        {flaggedTransactions.length > 0 && (
          <FlaggedPanel
            flaggedTransactions={flaggedTransactions}
            onFlagDismiss={onFlagDismiss}
          />
        )}

        {otherTransactions.length > 0 && (
          <OtherPanel
            otherTransactions={otherTransactions}
            onCategoryChange={onCategoryChange}
          />
        )}
      </div>
    </div>
  )
}
