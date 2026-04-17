import { useState, useRef } from 'react'
import UploadScreen from './components/UploadScreen'
import Dashboard from './components/Dashboard'
import { uploadCsv } from './services/api'
import { mockTransactions, mockCategoryResults, mockTotals } from './services/mockData'

export default function App() {
  const [view, setView] = useState('upload')
  const [transactions, setTransactions] = useState([])
  const [categoryResults, setCategoryResults] = useState([])
  const [totals, setTotals] = useState({ totalIncome: 0, totalExpenses: 0, netCashFlow: 0, flaggedCount: 0, dateRangeStart: '', dateRangeEnd: '' })
  const [activeTab, setActiveTab] = useState('expenses')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [demoMode, setDemoMode] = useState(false)

  // Ref passed to CategoryChart so html2canvas can screenshot it for PDF export
  const chartRef = useRef(null)

  async function handleUpload(file) {
    setError(null)
    setIsLoading(true)
    try {
      const response = await uploadCsv(file)
      setTransactions(response.transactions)
      setCategoryResults(response.categoryResults)
      setTotals({
        totalIncome:    response.totalIncome,
        totalExpenses:  response.totalExpenses,
        netCashFlow:    response.netCashFlow,
        flaggedCount:   response.flaggedCount,
        dateRangeStart: response.dateRangeStart,
        dateRangeEnd:   response.dateRangeEnd,
      })
      setView('dashboard')
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  function handleDemoMode() {
    setTransactions(mockTransactions)
    setCategoryResults(mockCategoryResults)
    setTotals(mockTotals)
    setDemoMode(true)
    setView('dashboard')
  }

  // Map over the array and return a new one — never mutate state directly
  function handleFlagDismiss(id) {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, flagged: false } : t))
    setTotals(prev => ({ ...prev, flaggedCount: Math.max(0, prev.flaggedCount - 1) }))
  }

  function handleCategoryChange(id, newCategory) {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, category: newCategory } : t))
  }

  function handleNewFile() {
    setView('upload')
    setTransactions([])
    setCategoryResults([])
    setTotals({ totalIncome: 0, totalExpenses: 0, netCashFlow: 0, flaggedCount: 0, dateRangeStart: '', dateRangeEnd: '' })
    setError(null)
    setDemoMode(false)
    setActiveTab('expenses')
  }

  return view === 'upload'
    ? (
      <UploadScreen
        onUpload={handleUpload}
        onDemoMode={handleDemoMode}
        isLoading={isLoading}
        error={error}
      />
    )
    : (
      <Dashboard
        transactions={transactions}
        categoryResults={categoryResults}
        totals={totals}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onFlagDismiss={handleFlagDismiss}
        onCategoryChange={handleCategoryChange}
        onNewFile={handleNewFile}
        demoMode={demoMode}
        chartRef={chartRef}
      />
    )
}
