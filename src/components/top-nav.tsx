'use client'

import { Bell, Settings, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

export function TopNav() {
  return (
    <header className="bg-white border-b border-blue-100 shadow-sm">
      <div className="flex items-center justify-between px-6 py-3">
        {/* Left - Breadcrumb or Title */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="lg:hidden">
            <Menu className="w-5 h-5 text-blue-600" />
          </Button>
          <div>
            <h2 className="text-lg font-semibold text-blue-900">
              Aplikasi Digital SPEGSAKU
            </h2>
            <p className="text-sm text-blue-600">
              Tahun Ajaran 2025/2026 - SMP PGRI 1 Kuwarasan
            </p>
          </div>
        </div>

        {/* Right - Actions */}
        <div className="flex items-center gap-2">
          {/* Semester Indicator */}
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            Semester Ganjil (Juli - Desember)
          </Badge>

          <Separator orientation="vertical" className="h-8 mx-2" />

          {/* Notifications */}
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="w-5 h-5 text-blue-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
          </Button>

          {/* Settings */}
          <Button variant="ghost" size="icon">
            <Settings className="w-5 h-5 text-blue-600" />
          </Button>
        </div>
      </div>

      {/* Tab Menu */}
      <Separator className="bg-blue-100" />
      <nav className="px-6 py-2 overflow-x-auto">
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="text-blue-700 hover:bg-blue-50 font-medium"
          >
            Dashboard
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-blue-700 hover:bg-blue-50 font-medium"
          >
            Administrasi
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-blue-700 hover:bg-blue-50 font-medium"
          >
            Akademik
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-blue-700 hover:bg-blue-50 font-medium"
          >
            Laporan
          </Button>
        </div>
      </nav>
    </header>
  )
}
