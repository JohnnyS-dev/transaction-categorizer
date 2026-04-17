import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import html2canvas from 'html2canvas'

const GREEN = [16, 185, 129]
const RED   = [239, 68, 68]
const GREY  = [100, 116, 139]
const BLACK = [30, 30, 30]
const LIGHT = [248, 250, 252]

const usd = amount =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)

export async function exportPdf({ transactions, categoryResults, totals, chartRef }) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const pageW = doc.internal.pageSize.getWidth()
  let y = 20

  // Header
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.setTextColor(...BLACK)
  doc.text('Financial Summary Report', pageW / 2, y, { align: 'center' })
  y += 8

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(...GREY)
  const dateRange = totals.dateRangeStart && totals.dateRangeEnd
    ? `${totals.dateRangeStart} — ${totals.dateRangeEnd}`
    : 'All Transactions'
  doc.text(`Period: ${dateRange}`, pageW / 2, y, { align: 'center' })
  y += 5
  doc.text(`Generated: ${new Date().toLocaleDateString('en-US', { dateStyle: 'long' })}`, pageW / 2, y, { align: 'center' })
  y += 12

  // Summary boxes
  const summaryItems = [
    { label: 'Total Income',   value: usd(totals.totalIncome),   color: GREEN },
    { label: 'Total Expenses', value: usd(totals.totalExpenses), color: RED },
    { label: 'Net Cash Flow',  value: usd(totals.netCashFlow),   color: totals.netCashFlow >= 0 ? GREEN : RED },
  ]

  const boxW = (pageW - 30) / 3
  summaryItems.forEach((item, i) => {
    const x = 15 + i * (boxW + 5)
    doc.setFillColor(...LIGHT)
    doc.roundedRect(x, y, boxW, 18, 2, 2, 'F')
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(...GREY)
    doc.text(item.label, x + boxW / 2, y + 6, { align: 'center' })
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(13)
    doc.setTextColor(...item.color)
    doc.text(item.value, x + boxW / 2, y + 13, { align: 'center' })
  })
  y += 26

  // Chart — html2canvas screenshots the DOM node and embeds it as an image
  if (chartRef?.current) {
    try {
      const canvas = await html2canvas(chartRef.current, { scale: 2, backgroundColor: '#ffffff', useCORS: true })
      const imgData = canvas.toDataURL('image/png')
      const imgW = 80
      const imgH = (canvas.height / canvas.width) * imgW
      doc.addImage(imgData, 'PNG', (pageW - imgW) / 2, y, imgW, imgH)
      y += imgH + 10
    } catch {
      y += 4
    }
  }

  // Expenses table
  const expenseResults = categoryResults.filter(cr => cr.type === 'EXPENSE')
  if (expenseResults.length) {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.setTextColor(...BLACK)
    doc.text('Expenses by Category', 15, y)
    y += 4

    autoTable(doc, {
      startY: y,
      head: [['Category', 'Total', '% of Expenses', 'Transactions']],
      body: expenseResults.map(cr => [cr.category, usd(cr.total), `${cr.percentage.toFixed(1)}%`, cr.count]),
      headStyles: { fillColor: [30, 45, 74], textColor: [255, 255, 255], fontSize: 9 },
      bodyStyles: { fontSize: 9, textColor: BLACK },
      alternateRowStyles: { fillColor: LIGHT },
      columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'center' } },
      margin: { left: 15, right: 15 },
    })
    y = doc.lastAutoTable.finalY + 10
  }

  // Income table
  const incomeResults = categoryResults.filter(cr => cr.type === 'INCOME')
  if (incomeResults.length) {
    if (y > 220) { doc.addPage(); y = 20 }

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.setTextColor(...BLACK)
    doc.text('Income by Category', 15, y)
    y += 4

    autoTable(doc, {
      startY: y,
      head: [['Category', 'Total', '% of Income', 'Transactions']],
      body: incomeResults.map(cr => [cr.category, usd(cr.total), `${cr.percentage.toFixed(1)}%`, cr.count]),
      headStyles: { fillColor: [16, 60, 40], textColor: [255, 255, 255], fontSize: 9 },
      bodyStyles: { fontSize: 9, textColor: BLACK },
      alternateRowStyles: { fillColor: LIGHT },
      columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'center' } },
      margin: { left: 15, right: 15 },
    })
    y = doc.lastAutoTable.finalY + 10
  }

  // Flagged transactions
  const stillFlagged = transactions.filter(t => t.flagged)
  if (stillFlagged.length) {
    if (y > 220) { doc.addPage(); y = 20 }

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.setTextColor(...BLACK)
    doc.text('Flagged Unusual Transactions', 15, y)
    y += 4

    autoTable(doc, {
      startY: y,
      head: [['Date', 'Description', 'Category', 'Amount']],
      body: stillFlagged.map(t => [t.date, t.description, t.category, usd(t.amount)]),
      headStyles: { fillColor: [120, 53, 15], textColor: [255, 255, 255], fontSize: 9 },
      bodyStyles: { fontSize: 9, textColor: BLACK },
      alternateRowStyles: { fillColor: [255, 251, 235] },
      columnStyles: { 3: { halign: 'right', textColor: [180, 83, 9] } },
      margin: { left: 15, right: 15 },
    })
  }

  // Footer on every page
  const pageCount = doc.internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7)
    doc.setTextColor(...GREY)
    doc.text(
      'Generated by Transaction Categorizer — Data not stored or transmitted',
      pageW / 2,
      doc.internal.pageSize.getHeight() - 8,
      { align: 'center' }
    )
    doc.text(`Page ${i} of ${pageCount}`, pageW - 15, doc.internal.pageSize.getHeight() - 8, { align: 'right' })
  }

  doc.save(`financial-summary-${new Date().toISOString().slice(0, 10)}.pdf`)
}
