'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { DashboardLayout } from '@/components/dashboard-layout'
import { useAuthStore } from '@/stores/auth-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import { User, Mail, Phone, MapPin, Briefcase, IdCard, MessageSquare, Save } from 'lucide-react'

export default function BiodataGuruPage() {
  const { guru: authGuru, updateGuru } = useAuthStore()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    nama: '',
    ttl: '',
    nip: '',
    jabatan: '',
    noKontak: '',
    alamat: '',
    email: '',
    motto: '',
  })

  useEffect(() => {
    if (authGuru) {
      setFormData({
        nama: authGuru.nama || '',
        ttl: authGuru.ttl || '',
        nip: authGuru.nip || '',
        jabatan: authGuru.jabatan || '',
        noKontak: authGuru.noKontak || '',
        alamat: authGuru.alamat || '',
        email: authGuru.email || '',
        motto: authGuru.motto || '',
      })
    }
  }, [authGuru])

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!authGuru?.id) return

    setIsLoading(true)
    try {
      const response = await fetch('/api/guru', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: authGuru.id,
          ...formData,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Gagal menyimpan data')
      }

      updateGuru(formData)
      toast.success('Biodata berhasil diperbarui!')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Terjadi kesalahan')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto space-y-6"
      >
        <div>
          <h1 className="text-2xl font-bold text-blue-900 mb-2">Biodata Guru</h1>
          <p className="text-blue-600">
            Kelola informasi profil guru SMP PGRI 1 Kuwarasan
          </p>
        </div>

        <Card className="border-2 border-blue-100 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-900">
              <User className="w-5 h-5 text-blue-600" />
              Informasi Pribadi
            </CardTitle>
            <CardDescription className="text-blue-600">
              Lengkapi data diri Anda dengan benar
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Nama Lengkap */}
              <div className="space-y-2">
                <Label htmlFor="nama" className="text-blue-700">
                  Nama Lengkap <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-5 w-5 text-blue-400" />
                  <Input
                    id="nama"
                    value={formData.nama}
                    onChange={(e) => handleChange('nama', e.target.value)}
                    placeholder="Masukkan nama lengkap"
                    className="pl-10 border-blue-200 focus:border-blue-500"
                    required
                  />
                </div>
              </div>

              <Separator className="bg-blue-100" />

              {/* TTL & NIP */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="ttl" className="text-blue-700">
                    Tempat, Tanggal Lahir
                  </Label>
                  <Input
                    id="ttl"
                    value={formData.ttl}
                    onChange={(e) => handleChange('ttl', e.target.value)}
                    placeholder="Contoh: Kebumen, 01 Januari 1990"
                    className="border-blue-200 focus:border-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="nip" className="text-blue-700">
                    NIP
                  </Label>
                  <div className="relative">
                    <IdCard className="absolute left-3 top-3 h-5 w-5 text-blue-400" />
                    <Input
                      id="nip"
                      value={formData.nip}
                      onChange={(e) => handleChange('nip', e.target.value)}
                      placeholder="Masukkan NIP"
                      className="pl-10 border-blue-200 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Jabatan & No Kontak */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="jabatan" className="text-blue-700">
                    Jabatan
                  </Label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-3 h-5 w-5 text-blue-400" />
                    <Input
                      id="jabatan"
                      value={formData.jabatan}
                      onChange={(e) => handleChange('jabatan', e.target.value)}
                      placeholder="Contoh: Guru Mata Pelajaran"
                      className="pl-10 border-blue-200 focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="noKontak" className="text-blue-700">
                    No. Kontak
                  </Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-5 w-5 text-blue-400" />
                    <Input
                      id="noKontak"
                      value={formData.noKontak}
                      onChange={(e) => handleChange('noKontak', e.target.value)}
                      placeholder="Contoh: 081234567890"
                      className="pl-10 border-blue-200 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-blue-700">
                  Email
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-5 w-5 text-blue-400" />
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="contoh@email.com"
                    className="pl-10 border-blue-200 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Alamat */}
              <div className="space-y-2">
                <Label htmlFor="alamat" className="text-blue-700">
                  Alamat
                </Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-5 w-5 text-blue-400" />
                  <Textarea
                    id="alamat"
                    value={formData.alamat}
                    onChange={(e) => handleChange('alamat', e.target.value)}
                    placeholder="Masukkan alamat lengkap"
                    rows={3}
                    className="pl-10 border-blue-200 focus:border-blue-500 resize-none"
                  />
                </div>
              </div>

              <Separator className="bg-blue-100" />

              {/* Motto */}
              <div className="space-y-2">
                <Label htmlFor="motto" className="text-blue-700">
                  Motto
                </Label>
                <div className="relative">
                  <MessageSquare className="absolute left-3 top-3 h-5 w-5 text-blue-400" />
                  <Textarea
                    id="motto"
                    value={formData.motto}
                    onChange={(e) => handleChange('motto', e.target.value)}
                    placeholder="Tulis motto atau semangat Anda"
                    rows={2}
                    className="pl-10 border-blue-200 focus:border-blue-500 resize-none"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end pt-4">
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {isLoading ? 'Menyimpan...' : 'Simpan Perubahan'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </DashboardLayout>
  )
}
