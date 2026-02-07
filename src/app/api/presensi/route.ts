import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch attendance records
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const tanggal = searchParams.get('tanggal')
    const semester = searchParams.get('semester') || 'Ganjil'
    const tahunAjaran = searchParams.get('tahunAjaran') || '2025/2026'

    if (tanggal) {
      const presensi = await db.presensiSiswa.findMany({
        where: {
          tanggal,
          semester,
          tahunAjaran,
        },
        include: {
          siswa: true,
        },
        orderBy: {
          siswa: {
            nama: 'asc',
          },
        },
      })
      return NextResponse.json({ presensi }, { status: 200 })
    }

    return NextResponse.json({ error: 'Tanggal is required' }, { status: 400 })
  } catch (error) {
    console.error('Error fetching presensi:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}

// POST - Update attendance records
export async function POST(request: NextRequest) {
  try {
    const { tanggal, semester, tahunAjaran, presensiData } = await request.json()

    if (!tanggal || !presensiData) {
      return NextResponse.json(
        { error: 'Tanggal dan data presensi diperlukan' },
        { status: 400 }
      )
    }

    // Process each attendance record
    for (const record of presensiData) {
      const { siswaId, status } = record

      if (status === '.') {
        // Delete record if present (present)
        await db.presensiSiswa.deleteMany({
          where: {
            siswaId,
            tanggal,
            semester,
            tahunAjaran,
          },
        })
      } else {
        // Upsert record (Sakit, Izin, Alpa)
        await db.presensiSiswa.upsert({
          where: {
            siswaId_tanggal: {
              siswaId,
              tanggal,
            },
          },
          create: {
            siswaId,
            tanggal,
            status,
            semester,
            tahunAjaran,
          },
          update: {
            status,
          },
        })
      }
    }

    return NextResponse.json(
      { message: 'Presensi berhasil diperbarui' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error updating presensi:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}
