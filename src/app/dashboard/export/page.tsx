'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { DashboardLayout } from '@/components/dashboard-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { FileSpreadsheet, Download, Database, Calendar, CheckCircle } from 'lucide-react'

interface ExportData {
  No: number
  'Nama Siswa': string
  'Jenis Kelamin': string
  'Nama Ayah': string
  'Pekerjaan Ayah': string
  'Nama Ibu': string
  'Pekerjaan Ibu': string
  PAI: string | number
  PKN: string | number
  'Bahasa Indonesia': string | number
  Matematika: string | number
  IPS: string | number
  IPA: string | number
  Seni: string | number
  PJOK: string | number
  'Bahasa Inggris': string | number
  Informatika: string | number
  'Bahasa Jawa': string | number
  Sakit: number
  Izin: number
  Alpa: number
}

export default function ExportPage() {
  const [semester, setSemester] = useState('Ganjil')
  const [isLoading, setIsLoading] = useState(false)
  const [exportData, setExportData] = useState<ExportData[]>([])

  const handleFetchData = async () => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/export?semester=${semester}&tahunAjaran=2025/2026`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Gagal mengambil data')
      }

      setExportData(data.data)
      toast.success('Data berhasil dimuat!')
    } catch (error) {
      toast.error('Gagal mengambil data')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownloadCSV = () => {
    if (exportData.length === 0) {
      toast.error('Belum ada data untuk diunduh')
      return
    }

    const headers = Object.keys(exportData[0])
    const csvContent = [
      headers.join(','),
      ...exportData.map((row) =>
        headers.map((header) => {
          const value = row[header as keyof ExportData]
          return typeof value === 'string' && value.includes(',') ? `"${value}"` : value
        }).join(',')
      ),
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `ADS-Cyber-System_${semester}_2025-2026.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    toast.success('File berhasil diunduh!')
  }

  const stats = {
    totalSiswa: exportData.length,
    totalPresensi: exportData.reduce((sum, s) => sum + s.Sakit + s.Izin + s.Alpa, 0),
  }

  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-6"
      >
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-blue-900 mb-2">Ekspor Data</h1>
          <p className="text-blue-600">
            Unduh data lengkap siswa, nilai, dan rekap absen dalam format spreadsheet
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-md">
                  <Database className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-blue-600">Total Siswa</p>
                  <p className="text-2xl font-bold text-blue-900">{exportData.length || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center shadow-md">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-orange-600">Rekap Absen</p>
                  <p className="text-2xl font-bold text-orange-900">{stats.totalPresensi}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center shadow-md">
                  <FileSpreadsheet className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-green-600">Format Ekspor</p>
                  <p className="text-2xl font-bold text-green-900">CSV</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Controls */}
        <Card className="border-2 border-blue-100 shadow-lg">
          <CardHeader>
            <CardTitle className="text-blue-900">Konfigurasi Ekspor</CardTitle>
            <CardDescription className="text-blue-600">
              Pilih periode dan unduh data
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end">
              <div className="flex-1 w-full">
                <label className="text-sm font-medium text-blue-700 mb-2 block">Semester</label>
                <Select value={semester} onValueChange={setSemester}>
                  <SelectTrigger className="border-blue-200 focus:border-blue-500">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ganjil">Ganjil (Juli-Desember)</SelectItem>
                    <SelectItem value="Genap">Genap (Januari-Juni)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleFetchData}
                disabled={isLoading}
                variant="outline"
                className="border-blue-200 text-blue-600 hover:bg-blue-50"
              >
                {isLoading ? 'Memuat...' : 'Muat Data'}
              </Button>

              <Button
                onClick={handleDownloadCSV}
                disabled={exportData.length === 0 || isLoading}
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg"
              >
                <Download className="w-4 h-4 mr-2" />
                Unduh CSV
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Info Card */}
        {exportData.length > 0 && (
          <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-blue-900 mb-2">Data Siap Diunduh!</h3>
                  <p className="text-sm text-blue-700 mb-2">
                    Data berisi informasi lengkap untuk {exportData.length} siswa, termasuk:
                  </p>
                  <ul className="text-sm text-blue-700 space-y-1">
                    <li>• Biodata siswa (Nama, JK, Orang Tua)</li>
                    <li>• Nilai raport untuk semua mata pelajaran</li>
                    <li>• Rekap absensi (Sakit, Izin, Alpa)</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Preview Table */}
        {exportData.length > 0 && (
          <Card className="border-2 border-blue-100 shadow-lg">
            <CardHeader>
              <CardTitle className="text-blue-900">Pratinjau Data (5 Pertama)</CardTitle>
              <CardDescription className="text-blue-600">
                {exportData.length} baris data akan diekspor
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto max-h-96 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="bg-blue-50 sticky top-0">
                    <tr>
                      {Object.keys(exportData[0]).map((key) => (
                        <th
                          key={key}
                          className="px-4 py-2 text-left font-semibold text-blue-900 border-b border-blue-200"
                        >
                          {key}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {exportData.slice(0, 5).map((row, index) => (
                      <tr key={index} className="hover:bg-blue-50">
                        {Object.values(row).map((value, cellIndex) => (
                          <td
                            key={cellIndex}
                            className="px-4 py-2 text-blue-700 border-b border-blue-100"
                          >
                            {value}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </motion.div>
    </DashboardLayout>
  )
}
