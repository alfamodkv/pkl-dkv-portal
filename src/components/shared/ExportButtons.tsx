import { useState } from 'react'
import { toast } from 'sonner'
import { FileDown, FileSpreadsheet, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { exportToCsv, exportToExcel, exportToPdf } from '@/lib/export'

interface ExportButtonsProps {
  filenamePrefix: string
  sheetName: string
  pdfTitle: string
  getRows: () => Record<string, string | number>[]
}

export function ExportButtons({ filenamePrefix, sheetName, pdfTitle, getRows }: ExportButtonsProps) {
  const [exporting, setExporting] = useState<'excel' | 'pdf' | null>(null)
  const today = new Date().toISOString().slice(0, 10)

  function handleCsv() {
    const rows = getRows()
    if (rows.length === 0) return toast.error('Tidak ada data untuk diekspor')
    exportToCsv(`${filenamePrefix}-${today}.csv`, rows)
    toast.success('CSV berhasil diunduh')
  }

  async function handleExcel() {
    const rows = getRows()
    if (rows.length === 0) return toast.error('Tidak ada data untuk diekspor')
    setExporting('excel')
    try {
      await exportToExcel(`${filenamePrefix}-${today}.xlsx`, sheetName, rows)
      toast.success('Excel berhasil diunduh')
    } finally {
      setExporting(null)
    }
  }

  async function handlePdf() {
    const rows = getRows()
    if (rows.length === 0) return toast.error('Tidak ada data untuk diekspor')
    setExporting('pdf')
    try {
      await exportToPdf(`${filenamePrefix}-${today}.pdf`, pdfTitle, rows)
      toast.success('PDF berhasil diunduh')
    } finally {
      setExporting(null)
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={handleCsv}>
        <FileDown className="h-4 w-4" /> CSV
      </Button>
      <Button variant="outline" onClick={handleExcel} disabled={exporting === 'excel'}>
        <FileSpreadsheet className="h-4 w-4" /> {exporting === 'excel' ? 'Menyiapkan...' : 'Excel'}
      </Button>
      <Button variant="outline" onClick={handlePdf} disabled={exporting === 'pdf'}>
        <FileText className="h-4 w-4" /> {exporting === 'pdf' ? 'Menyiapkan...' : 'PDF'}
      </Button>
    </div>
  )
}
