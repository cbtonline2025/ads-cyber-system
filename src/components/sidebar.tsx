'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  LayoutDashboard,
  User,
  Users,
  CalendarCheck,
  BookOpen,
  GraduationCap,
  FileSpreadsheet,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
  { id: 'biodata-guru', label: 'Biodata Guru', icon: User, href: '/dashboard/biodata-guru' },
  { id: 'data-siswa', label: 'Data Siswa', icon: Users, href: '/dashboard/data-siswa' },
  { id: 'presensi', label: 'Presensi', icon: CalendarCheck, href: '/dashboard/presensi' },
  { id: 'jurnal', label: 'Jurnal Mengajar', icon: BookOpen, href: '/dashboard/jurnal' },
  { id: 'nilai', label: 'Nilai & Mapel', icon: GraduationCap, href: '/dashboard/nilai' },
  { id: 'export', label: 'Ekspor Data', icon: FileSpreadsheet, href: '/dashboard/export' },
]

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const pathname = usePathname()
  const { logout, guru } = useAuthStore()

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 80 : 280 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className={cn(
        'bg-white border-r border-blue-100 shadow-lg flex flex-col relative',
        collapsed ? 'w-20' : 'w-72'
      )}
    >
      {/* Header */}
      <div className="p-4 border-b border-blue-100">
        <div className="flex items-center justify-between">
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-3"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-md">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                  ADS-Cyber
                </h1>
                <p className="text-xs text-blue-600">SPEGSAKU</p>
              </div>
            </motion.div>
          )}
          {collapsed && (
            <div className="w-full flex justify-center">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-md">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCollapsed(!collapsed)}
            className="ml-auto hover:bg-blue-50"
          >
            {collapsed ? (
              <ChevronRight className="w-5 h-5 text-blue-600" />
            ) : (
              <ChevronLeft className="w-5 h-5 text-blue-600" />
            )}
          </Button>
        </div>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          {menuItems.map((item, index) => {
            const Icon = item.icon
            const isActive = pathname === item.href

            return (
              <Link key={item.id} href={item.href}>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Button
                    variant={isActive ? 'default' : 'ghost'}
                    className={cn(
                      'w-full justify-start gap-3 mb-1',
                      isActive
                        ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700'
                        : 'text-blue-700 hover:bg-blue-50',
                      collapsed && 'justify-center px-2'
                    )}
                  >
                    <Icon className={cn('w-5 h-5 flex-shrink-0', isActive && 'text-white')} />
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: 'auto' }}
                        exit={{ opacity: 0, width: 0 }}
                        className="whitespace-nowrap"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </Button>
                </motion.div>
              </Link>
            )
          })}
        </nav>
      </ScrollArea>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-blue-100">
        <Separator className="mb-3" />
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-3 px-2"
          >
            <p className="text-sm font-medium text-blue-900 truncate">
              {guru?.nama || 'Guru'}
            </p>
            <p className="text-xs text-blue-600">
              {guru?.jabatan || 'Guru SMP PGRI 1 Kuwarasan'}
            </p>
          </motion.div>
        )}
        <Button
          variant="outline"
          onClick={logout}
          className={cn(
            'w-full gap-2 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700',
            collapsed && 'justify-center px-2'
          )}
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span className="whitespace-nowrap">Keluar</span>}
        </Button>
      </div>
    </motion.aside>
  )
}
