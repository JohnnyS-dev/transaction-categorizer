import { useState } from 'react'
import { exportPdf } from '../services/pdfExport'

export default function ExportButton({ transactions, categoryResults, totals, chartRef }) {
  const [isExporting, setIsExporting] = useState(false)

  async function handleExport() {
    setIsExporting(true)
    try {
      await exportPdf({ transactions, categoryResults, totals, chartRef })
    } catch (err) {
      console.error('PDF export failed:', err)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <button type="button" className="btn btn-ghost" disabled={isExporting} onClick={handleExport}>
      {isExporting ? (
        <><span className="spinner" style={{ borderTopColor: 'var(--accent-blue)' }} /> Generating…</>
      ) : (
        <>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Export PDF
        </>
      )}
    </button>
  )
}
