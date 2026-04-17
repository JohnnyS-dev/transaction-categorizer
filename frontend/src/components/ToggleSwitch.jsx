export default function ToggleSwitch({ activeTab, onTabChange }) {
  return (
    <div className="toggle-switch" role="group" aria-label="View toggle">
      <button
        type="button"
        className={`toggle-switch__option ${activeTab === 'expenses' ? 'toggle-switch__option--active' : ''}`}
        onClick={() => onTabChange('expenses')}
      >
        Expenses
      </button>
      <button
        type="button"
        className={`toggle-switch__option ${activeTab === 'income' ? 'toggle-switch__option--active' : ''}`}
        onClick={() => onTabChange('income')}
      >
        Income
      </button>
    </div>
  )
}
