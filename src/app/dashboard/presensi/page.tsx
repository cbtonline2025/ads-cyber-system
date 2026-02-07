'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { DashboardLayout } from '@/components/dashboard-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Calendar } from '@/components/ui/calendar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { CalendarCheck, ChevronDown, ChevronUp, Users, Save } from 'lucide-react'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

interface PresensiRecord {
  id: string
  siswaId: string
  tanggal: string
  status: string
  siswa: {
    id: string
    nama: string
    jk: string
  }
}

export default function PresensiPage() {
  const [siswa, setSiswa] = useState<any[]>([])
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [presensiData, setPresensiData] = useState<PresensiRecord[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isCalendarExpanded, setIsCalendarExpanded] = useState(true)
  const [semester, setSemester] = useState('Ganjil')

  const statusOptions = [
    { value: '.', label: 'Hadir', color: 'bg-green-100 text-green-700 border-green-200' },
    { value: 'S', label: 'Sakit', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
    { value: 'I', label: 'Izin', color: 'bg-blue-100 text-blue-700 border-blue-200' },
    { value: 'A', label: 'Alpa', color: 'bg-red-100 text-red-700 border-red-200' },
  ]

  useEffect(() => {
    fetchSiswa()
  }, [])

  useEffect(() => {
    if (selectedDate) {
      fetchPresensi()
    }
  }, [selectedDate, semester])

  const fetchSiswa = async () => {
    try {
      const response = await fetch('/api/siswa')
      const data = await response.json()
      setSiswa(data.siswa)
    } catch (error) {
      toast.error('Gagal memuat data siswa')
    }
  }

  const fetchPresensi = async () => {
    const tanggal = format(selectedDate, 'yyyy-MM-dd')
    try {
      const response = await fetch(
        `/api/presensi?tanggal=${tanggal}&semester=${semester}&tahunAjaran=2025/2026`
      )
      const data = await response.json()
      setPresensiData(data.presensi || [])
    } catch (error) {
      console.error('Error fetching presensi:', error)
    }
  }

  const getStatus = (siswaId: string) => {
    const record = presensiData.find((p) => p.siswaId === siswaId)
    return record?.status || '.'
  }

  const handleStatusChange = (siswaId: string, status: string) => {
    setPresensiData((prev) => {
      const filtered = prev.filter((p) => p.siswaId !== siswaId)
      if (status !== '.') {
        const siswa = siswa.find((s) => s.id === siswaId)
        if (siswa) {
          filtered.push({
            id: 'temp-' + siswaId,
            siswaId,
            tanggal: format(selectedDate, 'yyyy-MM-dd'),
            status,
            siswa,
          })
        }
      }
      return filtered
    })
  }

  const handleSave = async () => {
    setIsLoading(true)
    try {
      const tanggal = format(selectedDate, 'yyyy-MM-dd')
      const presensiPayload = siswa.map((s) => ({
        siswaId: s.id,
        status: getStatus(s.id),
      }))

      const response = await fetch('/api/presensi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tanggal,
          semester,
          tahunAjaran: '2025/2026',
          presensiData: presensiPayload,
        }),
      })

      if (!response.ok) {
        throw new Error('Gagal menyimpan presensi')
      }

      toast.success('Presensi berhasil disimpan!')
      fetchPresensi()
    } catch (error) {
      toast.error('Gagal menyimpan presensi')
    } finally {
      setIsLoading(false)
    }
  }

  const getAttendanceStats = () => {
    const stats = {
      hadir: 0,
      sakit: 0,
      izin: 0,
      alpa: 0,
    }

    siswa.forEach((s) => {
      const status = getStatus(s.id)
      if (status === '.') stats.hadir++
      else if (status === 'S') stats.sakit++
      else if (status === 'I') stats.izin++
      else if (status === 'A') stats.alpa++
    })

    return stats
  }

  const stats = getAttendanceStats()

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
          <h1 className="text-2xl font-bold text-blue-900 mb-2">Presensi Siswa</h1>
          <p className="text-blue-600">
            Catat kehadiran siswa dengan mudah
          </p>
        </div>

        {/* Calendar Card */}
        <Card className="border-2 border-blue-100 shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-blue-900 flex items-center gap-2">
                  <CalendarCheck className="w-5 h-5 text-blue-600" />
                  Kalender Presensi
                </CardTitle>
                <CardDescription className="text-blue-600">
                  Pilih tanggal untuk input presensi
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

        {/* Selected Date & Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-md">
                  <CalendarCheck className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-blue-600">Tanggal Terpilih</p>
                  <p className="text-xl font-bold text-blue-900">
                    {format(selectedDate, 'EEEE, d MMMM yyyy', { locale: id })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center shadow-md">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-green-600">Total Siswa</p>
                  <p className="text-xl font-bold text-green-900">{siswa.length} Siswa</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Semester Selection */}
        <Card className="border-2 border-blue-100 shadow-lg">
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

        {/* Stats Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-green-900">{stats.hadir}</p>
              <p className="text-sm text-green-600">Hadir</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-yellow-900">{stats.sakit}</p>
              <p className="text-sm text-yellow-600">Sakit</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-blue-900">{stats.izin}</p>
              <p className="text-sm text-blue-600">Izin</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-red-900">{stats.alpa}</p>
              <p className="text-sm text-red-600">Alpa</p>
            </CardContent>
          </Card>
        </div>

        {/* Attendance Input */}
        <Card className="border-2 border-blue-100 shadow-lg">
          <CardHeader>
            <CardTitle className="text-blue-900">Input Kehadiran</CardTitle>
            <CardDescription className="text-blue-600">
              Klik status kehadiran untuk setiap siswa
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-h-96 overflow-y-auto space-y-2">
              {siswa.length === 0 ? (
                <div className="text-center py-8 text-blue-600">
                  <p>Belum ada data siswa</p>
                </div>
              ) : (
                <AnimatePresence>
                  {siswa.map((s, index) => {
                    const currentStatus = getStatus(s.id)
                    const statusInfo = statusOptions.find((opt) => opt.value === currentStatus)
                    return (
                      <motion.div
                        key={s.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex items-center justify-between p-3 rounded-lg bg-blue-50 border border-blue-100 hover:bg-blue-100 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-medium text-blue-700 w-8">{index + 1}.</span>
                          <span className="font-medium text-blue-900">{s.nama}</span>
                          <span className={`px-2 py-0.5 rounded-full text-xs ${
                            s.jk === 'L' ? 'bg-blue-100 text-blue-700' : 'bg-pink-100 text-pink-700'
                          }`}>
                            {s.jk}
                          </span>
                        </div>
                        <div className="flex gap-1">
                          {statusOptions.map((opt) => (
                            <Button
                              key={opt.value}
                              variant={currentStatus === opt.value ? 'default' : 'outline'}
                              size="sm"
                              onClick={() => handleStatusChange(s.id, opt.value)}
                              className={
                                currentStatus === opt.value
                                  ? opt.color
                                  : 'border-blue-200 text-blue-600 hover:bg-blue-50'
                              }
                            >
                              {opt.label[0]}
                            </Button>
                          ))}
                        </div>
                      </motion.div>
                    )
                  })}
                </AnimatePresence>
              )}
            </div>

            {/* Save Button */}
            {siswa.length > 0 && (
              <div className="flex justify-end mt-6 pt-4 border-t border-blue-200">
                <Button
                  onClick={handleSave}
                  disabled={isLoading}
                  className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {isLoading ? 'Menyimpan...' : 'Simpan Presensi'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Legend */}
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <p className="text-sm font-medium text-blue-900 mb-2">Keterangan:</p>
            <div className="flex flex-wrap gap-2 text-sm text-blue-700">
              <span>• = Hadir</span>
              <span>S = Sakit</span>
              <span>I = Izin</span>
              <span>A = Alpa</span>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </DashboardLayout>
  )
}
