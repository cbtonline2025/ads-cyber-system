'use client'

import { useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useAuthStore } from '@/stores/auth-store'
import { DashboardLayout } from '@/components/dashboard-layout'
import {
  Users,
  CalendarCheck,
  User,
  BookOpen,
  TrendingUp,
  ArrowRight,
  GraduationCap,
} from 'lucide-react'
import Link from 'next/link'

export default function DashboardPage() {
  const { guru } = useAuthStore()
  const [stats, setStats] = useState({
    totalSiswa: 0,
    kehadiranHarian: 0,
    totalJurnal: 0,
  })

  const fetchDashboardStats = useCallback(async () => {
    try {
      const [siswaRes, presensiRes, jurnalRes] = await Promise.all([
        fetch('/api/siswa/count'),
        fetch('/api/presensi/kehadiran-harian'),
        fetch('/api/jurnal/count'),
      ])

      const siswaData = await siswaRes.json()
      const presensiData = await presensiRes.json()
      const jurnalData = await jurnalRes.json()

      setStats({
        totalSiswa: siswaData.count || 0,
        kehadiranHarian: presensiData.percentage || 0,
        totalJurnal: jurnalData.count || 0,
      })
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }, [])

  // Fetch dashboard statistics
  useEffect(() => {
    fetchDashboardStats()
  }, [])

  const shortcuts = [
    {
      title: 'Data Siswa',
      description: 'Kelola data siswa',
      icon: Users,
      href: '/dashboard/data-siswa',
      color: 'from-blue-500 to-blue-600',
    },
    {
      title: 'Presensi',
      description: 'Input kehadiran',
      icon: CalendarCheck,
      href: '/dashboard/presensi',
      color: 'from-green-500 to-green-600',
    },
    {
      title: 'Jurnal Mengajar',
      description: 'Catat kegiatan',
      icon: BookOpen,
      href: '/dashboard/jurnal',
      color: 'from-purple-500 to-purple-600',
    },
    {
      title: 'Nilai & Mapel',
      description: 'Input nilai siswa',
      icon: TrendingUp,
      href: '/dashboard/nilai',
      color: 'from-orange-500 to-orange-600',
    },
  ]

  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-6"
      >
        {/* Welcome Banner */}
        <Card className="bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 text-white border-0 shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold mb-2">
                  Selamat Datang, {guru?.nama || 'Guru'}!
                </h1>
                <p className="text-blue-100">
                  Aplikasi Digital SPEGSAKU - SMP PGRI 1 Kuwarasan
                </p>
                <Badge variant="secondary" className="mt-3 bg-white/20 text-white border-white/30">
                  Tahun Ajaran 2025/2026
                </Badge>
              </div>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                className="hidden md:block"
              >
                <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <GraduationCap className="w-12 h-12 text-white" />
                </div>
              </motion.div>
            </div>
          </CardContent>
        </Card>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-blue-700">
                  Total Siswa
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-3xl font-bold text-blue-900">{stats.totalSiswa}</p>
                    <p className="text-sm text-blue-600 mt-1">Siswa terdaftar</p>
                  </div>
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-md">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-green-700">
                  Kehadiran Hari Ini
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-3xl font-bold text-green-900">
                      {stats.kehadiranHarian.toFixed(1)}%
                    </p>
                    <p className="text-sm text-green-600 mt-1">Tingkat kehadiran</p>
                  </div>
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center shadow-md">
                    <CalendarCheck className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-purple-700">
                  Total Jurnal
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-3xl font-bold text-purple-900">{stats.totalJurnal}</p>
                    <p className="text-sm text-purple-600 mt-1">Catatan mengajar</p>
                  </div>
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
                    <BookOpen className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <div>
          <h3 className="text-lg font-semibold text-blue-900 mb-4">Akses Cepat</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {shortcuts.map((shortcut, index) => (
              <Link key={shortcut.title} href={shortcut.href}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  whileHover={{ scale: 1.05 }}
                  className="group"
                >
                  <Card className="hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-blue-200">
                    <CardContent className="p-6">
                      <div className="flex flex-col items-center text-center space-y-3">
                        <div className={`w-14 h-14 bg-gradient-to-br ${shortcut.color} rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow`}>
                          <shortcut.icon className="w-7 h-7 text-white" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-blue-900 group-hover:text-blue-600 transition-colors">
                            {shortcut.title}
                          </h4>
                          <p className="text-sm text-blue-600">{shortcut.description}</p>
                        </div>
                        <ArrowRight className="w-5 h-5 text-blue-400 group-hover:translate-x-2 transition-transform" />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>

        {/* Guru Biodata Widget */}
        <Card className="bg-gradient-to-br from-slate-50 to-slate-100 border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-blue-900 flex items-center gap-2">
              <User className="w-5 h-5 text-blue-600" />
              Profil Guru
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-blue-600 mb-1">Nama Lengkap</p>
                <p className="font-medium text-blue-900">{guru?.nama || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-blue-600 mb-1">NIP</p>
                <p className="font-medium text-blue-900">{guru?.nip || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-blue-600 mb-1">Jabatan</p>
                <p className="font-medium text-blue-900">{guru?.jabatan || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-blue-600 mb-1">Tempat, Tanggal Lahir</p>
                <p className="font-medium text-blue-900">{guru?.ttl || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-blue-600 mb-1">No. Kontak</p>
                <p className="font-medium text-blue-900">{guru?.noKontak || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-blue-600 mb-1">Email</p>
                <p className="font-medium text-blue-900">{guru?.email || '-'}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-sm text-blue-600 mb-1">Alamat</p>
                <p className="font-medium text-blue-900">{guru?.alamat || '-'}</p>
              </div>
              <div className="md:col-span-3">
                <p className="text-sm text-blue-600 mb-1">Motto</p>
                <p className="font-medium text-blue-900 italic">"{guru?.motto || '-'}"</p>
              </div>
            </div>
            <Separator className="my-4" />
            <Link href="/dashboard/biodata-guru">
              <Button variant="outline" className="border-blue-200 text-blue-600 hover:bg-blue-50">
                Edit Profil
              </Button>
            </Link>
          </CardContent>
        </Card>
      </motion.div>
    </DashboardLayout>
  )
}
