export function exportToCsv(filename: string, rows: Record<string, string | number>[]) {
  if (rows.length === 0) return
  const headers = Object.keys(rows[0])
  const escape = (value: string | number) => {
    const str = String(value)
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str
  }
  const csv = [headers.join(','), ...rows.map((row) => headers.map((h) => escape(row[h])).join(','))].join('\n')
  downloadBlob(filename, new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8;' }))
}

// exceljs and jspdf are only needed when an admin actually clicks an export button,
// so they're dynamically imported here instead of sitting in the main bundle that
// every student downloads on first load.

export async function exportToExcel(
  filename: string,
  sheetName: string,
  rows: Record<string, string | number>[]
) {
  if (rows.length === 0) return
  const { default: ExcelJS } = await import('exceljs')
  const headers = Object.keys(rows[0])

  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'PKL DKV Portal'
  workbook.created = new Date()

  const sheet = workbook.addWorksheet(sheetName)
  sheet.columns = headers.map((h) => ({ header: h, key: h, width: Math.min(Math.max(h.length + 4, 14), 42) }))

  sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } }
  sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF5B8CFF' } }
  sheet.getRow(1).alignment = { vertical: 'middle' }

  rows.forEach((row) => sheet.addRow(row))
  sheet.eachRow((row) => {
    row.eachCell((cell) => {
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        bottom: { style: 'thin', color: { argb: 'FFE5E7EB' } },
      }
    })
  })

  const buffer = await workbook.xlsx.writeBuffer()
  downloadBlob(
    filename,
    new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  )
}

export async function exportToPdf(filename: string, title: string, rows: Record<string, string | number>[]) {
  if (rows.length === 0) return
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])
  const headers = Object.keys(rows[0])
  const doc = new jsPDF({ orientation: headers.length > 6 ? 'landscape' : 'portrait' })

  doc.setFontSize(14)
  doc.text(title, 14, 16)
  doc.setFontSize(9)
  doc.setTextColor(120)
  doc.text(`Diunduh ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`, 14, 22)

  autoTable(doc, {
    startY: 28,
    head: [headers],
    body: rows.map((row) => headers.map((h) => String(row[h] ?? ''))),
    styles: { fontSize: 8, cellPadding: 3 },
    headStyles: { fillColor: [91, 140, 255], textColor: 255 },
    alternateRowStyles: { fillColor: [245, 247, 250] },
  })

  doc.save(filename)
}

function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
