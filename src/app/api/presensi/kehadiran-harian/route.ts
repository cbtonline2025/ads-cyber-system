import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const today = new Date().toISOString().split('T')[0]

    const [totalSiswa, hadirSiswa] = await Promise.all([
      db.siswa.count(),
      db.presensiSiswa.count({
        where: {
          tanggal: today,
          status: '.',
        },
      }),
    ])

    const percentage = totalSiswa > 0 ? (hadirSiswa / totalSiswa) * 100 : 0

    return NextResponse.json(
      {
        totalSiswa,
        hadirSiswa,
        percentage,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error fetching kehadiran harian:', error)
    return NextResponse.json(
      { percentage: 0, totalSiswa: 0, hadirSiswa: 0 },
      { status: 200 }
    )
  }
}
