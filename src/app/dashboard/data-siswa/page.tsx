'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { DashboardLayout } from '@/components/dashboard-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { Users, Plus, Edit, Trash2, Search, User as UserIcon } from 'lucide-react'

interface Siswa {
  id: string
  nama: string
  jk: string
  namaAyah?: string
  pekerjaanAyah?: string
  namaIbu?: string
  pekerjaanIbu?: string
}

export default function DataSiswaPage() {
  const [siswa, setSiswa] = useState<Siswa[]>([])
  const [filteredSiswa, setFilteredSiswa] = useState<Siswa[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [formData, setFormData] = useState({
    nama: '',
    jk: '',
    namaAyah: '',
    pekerjaanAyah: '',
    namaIbu: '',
    pekerjaanIbu: '',
  })

  useEffect(() => {
    fetchSiswa()
  }, [])

  useEffect(() => {
    if (searchTerm) {
      const filtered = siswa.filter((s) =>
        s.nama.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredSiswa(filtered)
    } else {
      setFilteredSiswa(siswa)
    }
  }, [searchTerm, siswa])

  const fetchSiswa = async () => {
    try {
      const response = await fetch('/api/siswa')
      const data = await response.json()
      setSiswa(data.siswa)
      setFilteredSiswa(data.siswa)
    } catch (error) {
      toast.error('Gagal memuat data siswa')
    } finally {
      setIsLoading(false)
    }
  }

  const handleOpenDialog = (siswa?: Siswa) => {
    if (siswa) {
      setEditingId(siswa.id)
      setFormData({
        nama: siswa.nama,
        jk: siswa.jk,
        namaAyah: siswa.namaAyah || '',
        pekerjaanAyah: siswa.pekerjaanAyah || '',
        namaIbu: siswa.namaIbu || '',
        pekerjaanIbu: siswa.pekerjaanIbu || '',
      })
    } else {
      setEditingId(null)
      setFormData({
        nama: '',
        jk: '',
        namaAyah: '',
        pekerjaanAyah: '',
        namaIbu: '',
        pekerjaanIbu: '',
      })
    }
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const method = editingId ? 'PUT' : 'POST'
      const response = await fetch('/api/siswa', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(editingId && { id: editingId }),
          ...formData,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Gagal menyimpan data')
      }

      toast.success(editingId ? 'Data berhasil diperbarui' : 'Siswa berhasil ditambahkan')
      setIsDialogOpen(false)
      fetchSiswa()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Terjadi kesalahan')
    }
  }

  const handleDelete = async (id: string, nama: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus ${nama}?`)) return

    try {
      const response = await fetch(`/api/siswa?id=${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Gagal menghapus siswa')
      }

      toast.success('Siswa berhasil dihapus')
      fetchSiswa()
    } catch (error) {
      toast.error('Gagal menghapus siswa')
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
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-blue-900 mb-2">Data Siswa</h1>
            <p className="text-blue-600">
              Kelola data siswa dengan pengurutan otomatis A-Z
            </p>
          </div>
          <Button
            onClick={() => handleOpenDialog()}
            className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg"
          >
            <Plus className="w-4 h-4 mr-2" />
            Tambah Siswa
          </Button>
        </div>

        {/* Stats Card */}
        <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-md">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-3xl font-bold text-blue-900">{siswa.length}</p>
                <p className="text-sm text-blue-600">Total Siswa Terdaftar</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Search & Table */}
        <Card className="border-2 border-blue-100 shadow-lg">
          <CardHeader>
            <CardTitle className="text-blue-900">Daftar Siswa</CardTitle>
            <CardDescription className="text-blue-600">
              Data siswa diurutkan secara alfabetis
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Search */}
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-blue-400" />
                <Input
                  placeholder="Cari nama siswa..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 border-blue-200 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Table */}
            <div className="rounded-md border border-blue-200 overflow-x-auto max-h-96 overflow-y-auto">
              <Table>
                <TableHeader className="bg-blue-50 sticky top-0">
                  <TableRow>
                    <TableHead className="text-blue-900">No</TableHead>
                    <TableHead className="text-blue-900">Nama Siswa</TableHead>
                    <TableHead className="text-blue-900">L/P</TableHead>
                    <TableHead className="text-blue-900">Nama Orang Tua</TableHead>
                    <TableHead className="text-blue-900">Pekerjaan</TableHead>
                    <TableHead className="text-blue-900 text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        <div className="flex items-center justify-center gap-2 text-blue-600">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" />
                          <p>Memuat data...</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : filteredSiswa.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-blue-600">
                        <UserIcon className="w-12 h-12 mx-auto mb-2 text-blue-300" />
                        <p>{searchTerm ? 'Tidak ada hasil ditemukan' : 'Belum ada data siswa'}</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    <AnimatePresence>
                      {filteredSiswa.map((s, index) => (
                        <motion.tr
                          key={s.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="hover:bg-blue-50 transition-colors"
                        >
                          <TableCell className="font-medium text-blue-900">{index + 1}</TableCell>
                          <TableCell className="font-medium text-blue-900">{s.nama}</TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              s.jk === 'L' ? 'bg-blue-100 text-blue-700' : 'bg-pink-100 text-pink-700'
                            }`}>
                              {s.jk}
                            </span>
                          </TableCell>
                          <TableCell className="text-blue-700">
                            {s.namaAyah && s.namaIbu ? (
                              <div className="text-xs space-y-1">
                                <div>Ayah: {s.namaAyah}</div>
                                <div>Ibu: {s.namaIbu}</div>
                              </div>
                            ) : s.namaAyah ? (
                              s.namaAyah
                            ) : s.namaIbu ? (
                              s.namaIbu
                            ) : (
                              '-'
                            )}
                          </TableCell>
                          <TableCell className="text-blue-700">
                            {s.pekerjaanAyah && s.pekerjaanIbu ? (
                              <div className="text-xs space-y-1">
                                <div>Ayah: {s.pekerjaanAyah}</div>
                                <div>Ibu: {s.pekerjaanIbu}</div>
                              </div>
                            ) : s.pekerjaanAyah ? (
                              s.pekerjaanAyah
                            ) : s.pekerjaanIbu ? (
                              s.pekerjaanIbu
                            ) : (
                              '-'
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleOpenDialog(s)}
                                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(s.id, s.nama)}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-blue-900">
              {editingId ? 'Edit Siswa' : 'Tambah Siswa Baru'}
            </DialogTitle>
            <DialogDescription className="text-blue-600">
              Lengkapi data siswa di bawah ini
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nama" className="text-blue-700">
                Nama Siswa <span className="text-red-500">*</span>
              </Label>
              <Input
                id="nama"
                value={formData.nama}
                onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                placeholder="Masukkan nama lengkap siswa"
                className="border-blue-200 focus:border-blue-500"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="jk" className="text-blue-700">
                Jenis Kelamin <span className="text-red-500">*</span>
              </Label>
              <Select value={formData.jk} onValueChange={(value) => setFormData({ ...formData, jk: value })}>
                <SelectTrigger className="border-blue-200 focus:border-blue-500">
                  <SelectValue placeholder="Pilih jenis kelamin" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="L">Laki-laki</SelectItem>
                  <SelectItem value="P">Perempuan</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="namaAyah" className="text-blue-700">Nama Ayah (Opsional)</Label>
              <Input
                id="namaAyah"
                value={formData.namaAyah}
                onChange={(e) => setFormData({ ...formData, namaAyah: e.target.value })}
                placeholder="Nama ayah"
                className="border-blue-200 focus:border-blue-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pekerjaanAyah" className="text-blue-700">Pekerjaan Ayah (Opsional)</Label>
              <Input
                id="pekerjaanAyah"
                value={formData.pekerjaanAyah}
                onChange={(e) => setFormData({ ...formData, pekerjaanAyah: e.target.value })}
                placeholder="Pekerjaan ayah"
                className="border-blue-200 focus:border-blue-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="namaIbu" className="text-blue-700">Nama Ibu (Opsional)</Label>
              <Input
                id="namaIbu"
                value={formData.namaIbu}
                onChange={(e) => setFormData({ ...formData, namaIbu: e.target.value })}
                placeholder="Nama ibu"
                className="border-blue-200 focus:border-blue-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pekerjaanIbu" className="text-blue-700">Pekerjaan Ibu (Opsional)</Label>
              <Input
                id="pekerjaanIbu"
                value={formData.pekerjaanIbu}
                onChange={(e) => setFormData({ ...formData, pekerjaanIbu: e.target.value })}
                placeholder="Pekerjaan ibu"
                className="border-blue-200 focus:border-blue-500"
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
                {editingId ? 'Simpan' : 'Tambah'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
