'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { DashboardLayout } from '@/components/dashboard-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { toast } from 'sonner'
import { GraduationCap, BookOpen, TrendingUp, Save, Calculator } from 'lucide-react'

interface NilaiEntry {
  id: string
  siswaId: string
  mapelId: string
  harian1: number | null
  harian2: number | null
  harian3: number | null
  mid: number | null
  pas: number | null
  nilaiRaport: number
  siswa: { id: string; nama: string; jk: string }
  mapel: { id: string; nama: string }
}

const mapelList = [
  'PAI', 'PKN', 'Bahasa Indonesia', 'Matematika', 'IPS', 'IPA',
  'Seni (Budaya/Musik/Tari)', 'PJOK', 'Bahasa Inggris', 'Informatika (Koding & AI)', 'Mulok Bahasa Jawa'
]

export default function NilaiPage() {
  const [siswa, setSiswa] = useState<any[]>([])
  const [nilai, setNilai] = useState<NilaiEntry[]>([])
  const [selectedMapel, setSelectedMapel] = useState<string>('')
  const [semester, setSemester] = useState('Ganjil')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    harian1: '',
    harian2: '',
    harian3: '',
    mid: '',
    pas: '',
  })

  useEffect(() => {
    fetchSiswa()
  }, [])

  useEffect(() => {
    if (selectedMapel) {
      fetchNilai()
    }
  }, [selectedMapel, semester])

  const fetchSiswa = async () => {
    try {
      const response = await fetch('/api/siswa')
      const data = await response.json()
      setSiswa(data.siswa)
    } catch (error) {
      toast.error('Gagal memuat data siswa')
    }
  }

  const fetchNilai = async () => {
    try {
      const response = await fetch(
        `/api/nilai?semester=${semester}&tahunAjaran=2025/2026`
      )
      const data = await response.json()
      setNilai(data.nilai.filter((n: NilaiEntry) => n.mapel.nama === selectedMapel))
    } catch (error) {
      console.error('Error fetching nilai:', error)
    }
  }

  const calculateRaport = () => {
    const harian1 = parseFloat(formData.harian1) || 0
    const harian2 = parseFloat(formData.harian2) || 0
    const harian3 = parseFloat(formData.harian3) || 0
    const mid = parseFloat(formData.mid) || 0
    const pas = parseFloat(formData.pas) || 0

    const harianValues = [harian1, harian2, harian3].filter((v) => v > 0)
    const rataHarian = harianValues.length > 0
      ? harianValues.reduce((sum, val) => sum + val, 0) / harianValues.length
      : 0

    const nilaiRaport = ((rataHarian * 2) + (mid * 1.5) + (pas * 1.5)) / 5
    return nilaiRaport.toFixed(2)
  }

  const handleOpenDialog = (entry?: NilaiEntry) => {
    if (entry) {
      setEditingId(entry.siswaId)
      setFormData({
        harian1: entry.harian1?.toString() || '',
        harian2: entry.harian2?.toString() || '',
        harian3: entry.harian3?.toString() || '',
        mid: entry.mid?.toString() || '',
        pas: entry.pas?.toString() || '',
      })
    } else {
      setEditingId(null)
      setFormData({
        harian1: '',
        harian2: '',
        harian3: '',
        mid: '',
        pas: '',
      })
    }
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!editingId) return

    try {
      const response = await fetch('/api/nilai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siswaId: editingId,
          mapelId: selectedMapel,
          harian1: formData.harian1 ? parseFloat(formData.harian1) : null,
          harian2: formData.harian2 ? parseFloat(formData.harian2) : null,
          harian3: formData.harian3 ? parseFloat(formData.harian3) : null,
          mid: formData.mid ? parseFloat(formData.mid) : null,
          pas: formData.pas ? parseFloat(formData.pas) : null,
          semester,
          tahunAjaran: '2025/2026',
        }),
      })

      if (!response.ok) {
        throw new Error('Gagal menyimpan nilai')
      }

      toast.success('Nilai berhasil disimpan!')
      setIsDialogOpen(false)
      fetchNilai()
    } catch (error) {
      toast.error('Gagal menyimpan nilai')
    }
  }

  const getNilaiForSiswa = (siswaId: string) => {
    return nilai.find((n) => n.siswaId === siswaId)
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
          <h1 className="text-2xl font-bold text-blue-900 mb-2">Nilai & Mata Pelajaran</h1>
          <p className="text-blue-600">
            Input dan kelola nilai siswa dengan perhitungan otomatis
          </p>
        </div>

        {/* Selection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="border-2 border-blue-100 shadow-lg">
            <CardHeader>
              <CardTitle className="text-blue-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                Mata Pelajaran
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={selectedMapel} onValueChange={setSelectedMapel}>
                <SelectTrigger className="border-blue-200 focus:border-blue-500">
                  <SelectValue placeholder="Pilih mata pelajaran" />
                </SelectTrigger>
                <SelectContent>
                  {mapelList.map((mapel) => (
                    <SelectItem key={mapel} value={mapel}>
                      {mapel}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <Card className="border-2 border-blue-100 shadow-lg">
            <CardHeader>
              <CardTitle className="text-blue-900">Semester</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={semester} onValueChange={setSemester}>
                <SelectTrigger className="border-blue-200 focus:border-blue-500">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Ganjil">Ganjil (Juli-Des)</SelectItem>
                  <SelectItem value="Genap">Genap (Jan-Juni)</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </div>

        {/* Formula Info */}
        {selectedMapel && (
          <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <Calculator className="w-6 h-6 text-blue-600 mt-1" />
                <div>
                  <h3 className="font-semibold text-blue-900 mb-2">Rumus Perhitungan Nilai Raport:</h3>
                  <p className="text-sm text-blue-700">
                    Nilai Raport = [(Rata-rata Harian × 2) + (MID × 1.5) + (PAS × 1.5)] ÷ 5
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Grade Table */}
        {selectedMapel && siswa.length > 0 && (
          <Card className="border-2 border-blue-100 shadow-lg">
            <CardHeader>
              <CardTitle className="text-blue-900">Daftar Nilai - {selectedMapel}</CardTitle>
              <CardDescription className="text-blue-600">
                Klik siswa untuk input nilai
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="max-h-96 overflow-y-auto">
                <div className="space-y-2">
                  {siswa.map((s, index) => {
                    const entry = getNilaiForSiswa(s.id)
                    return (
                      <motion.div
                        key={s.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.03 }}
                        onClick={() => handleOpenDialog(entry || undefined)}
                        className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-100 hover:shadow-md cursor-pointer transition-all hover:border-blue-300"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-8 text-sm font-medium text-blue-700">{index + 1}.</span>
                          <div>
                            <p className="font-medium text-blue-900">{s.nama}</p>
                            <span className={`px-2 py-0.5 rounded-full text-xs ${
                              s.jk === 'L' ? 'bg-blue-100 text-blue-700' : 'bg-pink-100 text-pink-700'
                            }`}>
                              {s.jk}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {entry ? (
                            <>
                              <TrendingUp className="w-4 h-4 text-green-600" />
                              <span className="px-3 py-1 rounded-full text-sm font-bold bg-green-100 text-green-700">
                                {entry.nilaiRaport.toFixed(2)}
                              </span>
                            </>
                          ) : (
                            <span className="text-sm text-blue-400">Belum dinilai</span>
                          )}
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Grade Input Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-blue-900">Input Nilai</DialogTitle>
              <DialogDescription className="text-blue-600">
                {selectedMapel} - {siswa.find((s) => s.id === editingId)?.nama}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="harian1" className="text-blue-700">Harian 1</Label>
                  <Input
                    id="harian1"
                    type="number"
                    min="0"
                    max="100"
                    value={formData.harian1}
                    onChange={(e) => setFormData({ ...formData, harian1: e.target.value })}
                    placeholder="0-100"
                    className="border-blue-200 focus:border-blue-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="harian2" className="text-blue-700">Harian 2</Label>
                  <Input
                    id="harian2"
                    type="number"
                    min="0"
                    max="100"
                    value={formData.harian2}
                    onChange={(e) => setFormData({ ...formData, harian2: e.target.value })}
                    placeholder="0-100"
                    className="border-blue-200 focus:border-blue-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="harian3" className="text-blue-700">Harian 3</Label>
                  <Input
                    id="harian3"
                    type="number"
                    min="0"
                    max="100"
                    value={formData.harian3}
                    onChange={(e) => setFormData({ ...formData, harian3: e.target.value })}
                    placeholder="0-100"
                    className="border-blue-200 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="mid" className="text-blue-700">Nilai MID</Label>
                  <Input
                    id="mid"
                    type="number"
                    min="0"
                    max="100"
                    value={formData.mid}
                    onChange={(e) => setFormData({ ...formData, mid: e.target.value })}
                    placeholder="0-100"
                    className="border-blue-200 focus:border-blue-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pas" className="text-blue-700">Nilai PAS</Label>
                  <Input
                    id="pas"
                    type="number"
                    min="0"
                    max="100"
                    value={formData.pas}
                    onChange={(e) => setFormData({ ...formData, pas: e.target.value })}
                    placeholder="0-100"
                    className="border-blue-200 focus:border-blue-500"
                  />
                </div>
              </div>

              <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-blue-900">Nilai Raport:</span>
                    <span className="text-2xl font-bold text-green-700">
                      {calculateRaport()}
                    </span>
                  </div>
                </CardContent>
              </Card>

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
                  Simpan Nilai
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </motion.div>
    </DashboardLayout>
  )
}
