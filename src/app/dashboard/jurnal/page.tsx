'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { DashboardLayout } from '@/components/dashboard-layout'
import { useAuthStore } from '@/stores/auth-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { toast } from 'sonner'
import { BookOpen, ChevronDown, ChevronUp, Calendar as CalendarIcon, Plus, Trash2, Save } from 'lucide-react'
import { Calendar } from '@/components/ui/calendar'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

interface JurnalEntry {
  id: string
  guruId: string
  tanggal: string
  kelas: string
  mataPelajaran: string
  kegiatan: string
  semester: string
  guru: {
    nama: string
  }
}

const mapelOptions = [
  'PAI', 'PKN', 'Bahasa Indonesia', 'Matematika', 'IPS', 'IPA',
  'Seni (Budaya/Musik/Tari)', 'PJOK', 'Bahasa Inggris', 'Informatika (Koding & AI)', 'Mulok Bahasa Jawa'
]

const kelasOptions = ['7A', '7B', '8A', '8B', '9A', '9B']

export default function JurnalPage() {
  const { guru } = useAuthStore()
  const [jurnal, setJurnal] = useState<JurnalEntry[]>([])
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isCalendarExpanded, setIsCalendarExpanded] = useState(true)
  const [semester, setSemester] = useState('Ganjil')
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    kelas: '',
    mataPelajaran: '',
    kegiatan: '',
  })

  useEffect(() => {
    fetchJurnal()
  }, [selectedDate, semester])

  const fetchJurnal = async () => {
    const tanggal = format(selectedDate, 'yyyy-MM-dd')
    try {
      const response = await fetch(
        `/api/jurnal?tanggal=${tanggal}&semester=${semester}&tahunAjaran=2025/2026`
      )
      const data = await response.json()
      setJurnal(data.jurnal || [])
    } catch (error) {
      console.error('Error fetching jurnal:', error)
    }
  }

  const handleOpenDialog = () => {
    setFormData({
      kelas: '',
      mataPelajaran: '',
      kegiatan: '',
    })
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!guru?.id) return

    try {
      const response = await fetch('/api/jurnal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guruId: guru.id,
          tanggal: format(selectedDate, 'yyyy-MM-dd'),
          kelas: formData.kelas,
          mataPelajaran: formData.mataPelajaran,
          kegiatan: formData.kegiatan,
          semester,
          tahunAjaran: '2025/2026',
        }),
      })

      if (!response.ok) {
        throw new Error('Gagal menyimpan jurnal')
      }

      toast.success('Jurnal berhasil disimpan!')
      setIsDialogOpen(false)
      fetchJurnal()
    } catch (error) {
      toast.error('Gagal menyimpan jurnal')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus jurnal ini?')) return

    try {
      const response = await fetch(`/api/jurnal?id=${id}`, { method: 'DELETE' })
      if (!response.ok) {
        throw new Error('Gagal menghapus jurnal')
      }
      toast.success('Jurnal berhasil dihapus')
      fetchJurnal()
    } catch (error) {
      toast.error('Gagal menghapus jurnal')
    }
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
          <h1 className="text-2xl font-bold text-blue-900 mb-2">Jurnal Mengajar</h1>
          <p className="text-blue-600">
            Catat kegiatan mengajar harian per kelas
          </p>
        </div>

        {/* Calendar Card */}
        <Card className="border-2 border-blue-100 shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-blue-900 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-blue-600" />
                  Kalender Jurnal
                </CardTitle>
                <CardDescription className="text-blue-600">
                  Pilih tanggal untuk melihat dan menambah jurnal
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsCalendarExpanded(!isCalendarExpanded)}
                className="border-blue-200 text-blue-600"
              >
                {isCalendarExpanded ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </Button>
            </div>
          </CardHeader>
          <AnimatePresence>
            {isCalendarExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <CardContent className="pt-4">
                  <div className="flex flex-col md:flex-row gap-4 items-center justify-center">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={(date) => date && setSelectedDate(date)}
                      locale={id}
                      className="rounded-md border border-blue-200"
                    />
                  </div>
                </CardContent>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>

        {/* Selected Date & Add Button */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
                  <CalendarIcon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-purple-600">Tanggal Terpilih</p>
                  <p className="text-xl font-bold text-purple-900">
                    {format(selectedDate, 'EEEE, d MMMM yyyy', { locale: id })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-md">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-blue-600">Total Jurnal</p>
                  <p className="text-xl font-bold text-blue-900">{jurnal.length} Catatan</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Semester Selection & Add Button */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <Card className="flex-1 border-2 border-blue-100 shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <Label className="text-blue-700 font-medium">Semester:</Label>
                <Select value={semester} onValueChange={setSemester}>
                  <SelectTrigger className="w-48 border-blue-200 focus:border-blue-500">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ganjil">Ganjil (Juli-Des)</SelectItem>
                    <SelectItem value="Genap">Genap (Jan-Juni)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Button
            onClick={handleOpenDialog}
            className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg"
          >
            <Plus className="w-4 h-4 mr-2" />
            Tambah Jurnal
          </Button>
        </div>

        {/* Journal List */}
        <Card className="border-2 border-blue-100 shadow-lg">
          <CardHeader>
            <CardTitle className="text-blue-900">Daftar Jurnal</CardTitle>
            <CardDescription className="text-blue-600">
              Riwayat jurnal mengajar pada tanggal terpilih
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-h-96 overflow-y-auto space-y-3">
              {jurnal.length === 0 ? (
                <div className="text-center py-8 text-blue-600">
                  <BookOpen className="w-12 h-12 mx-auto mb-2 text-blue-300" />
                  <p>Belum ada jurnal untuk tanggal ini</p>
                </div>
              ) : (
                <AnimatePresence>
                  {jurnal.map((entry, index) => (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: index * 0.05 }}
                      className="p-4 rounded-lg bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-100 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                              {entry.kelas}
                            </span>
                            <span className="font-semibold text-blue-900">
                              {entry.mataPelajaran}
                            </span>
                          </div>
                          <p className="text-blue-700 text-sm">{entry.kegiatan}</p>
                          <p className="text-xs text-blue-500 mt-2">
                            Oleh: {entry.guru.nama}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(entry.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Add Journal Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-blue-900">Tambah Jurnal Baru</DialogTitle>
            <DialogDescription className="text-blue-600">
              Catat kegiatan mengajar untuk hari ini
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="kelas" className="text-blue-700">
                Kelas <span className="text-red-500">*</span>
              </Label>
              <Select value={formData.kelas} onValueChange={(value) => setFormData({ ...formData, kelas: value })}>
                <SelectTrigger className="border-blue-200 focus:border-blue-500">
                  <SelectValue placeholder="Pilih kelas" />
                </SelectTrigger>
                <SelectContent>
                  {kelasOptions.map((kelas) => (
                    <SelectItem key={kelas} value={kelas}>
                      {kelas}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="mataPelajaran" className="text-blue-700">
                Mata Pelajaran <span className="text-red-500">*</span>
              </Label>
              <Select value={formData.mataPelajaran} onValueChange={(value) => setFormData({ ...formData, mataPelajaran: value })}>
                <SelectTrigger className="border-blue-200 focus:border-blue-500">
                  <SelectValue placeholder="Pilih mata pelajaran" />
                </SelectTrigger>
                <SelectContent>
                  {mapelOptions.map((mapel) => (
                    <SelectItem key={mapel} value={mapel}>
                      {mapel}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="kegiatan" className="text-blue-700">
                Kegiatan <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="kegiatan"
                value={formData.kegiatan}
                onChange={(e) => setFormData({ ...formData, kegiatan: e.target.value })}
                placeholder="Deskripsikan kegiatan mengajar..."
                rows={4}
                className="border-blue-200 focus:border-blue-500 resize-none"
                required
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                className="border-blue-200 text-blue-600 hover:bg-blue-50"
              >
                Batal
              </Button>
              <Button
                type="submit"
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
              >
                <Save className="w-4 h-4 mr-2" />
                Simpan Jurnal
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
