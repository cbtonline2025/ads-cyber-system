import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch grades
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const semester = searchParams.get('semester') || 'Ganjil'
    const tahunAjaran = searchParams.get('tahunAjaran') || '2025/2026'

    const nilai = await db.nilaiSiswa.findMany({
      where: {
        semester,
        tahunAjaran,
      },
      include: {
        siswa: true,
        mapel: true,
      },
      orderBy: {
        siswa: { nama: 'asc' },
      },
    })

    return NextResponse.json({ nilai }, { status: 200 })
  } catch (error) {
    console.error('Error fetching nilai:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}

// POST - Save grades
export async function POST(request: NextRequest) {
  try {
    const { siswaId, mapelId, harian1, harian2, harian3, mid, pas, semester, tahunAjaran } =
      await request.json()

    // Calculate nilai raport
    const harianValues = [harian1, harian2, harian3].filter((v) => v !== null && v !== undefined && v !== '')
    const rataHarian =
      harianValues.length > 0
        ? harianValues.reduce((sum: number, val: number) => sum + val, 0) / harianValues.length
        : 0

    const midVal = mid || 0
    const pasVal = pas || 0

    // Formula: (Rata Harian * 2 + MID * 1.5 + PAS * 1.5) / 5
    const nilaiRaport = ((rataHarian * 2) + (midVal * 1.5) + (pasVal * 1.5)) / 5

    const nilai = await db.nilaiSiswa.upsert({
      where: {
        siswaId_mapelId_semester_tahunAjaran: {
          siswaId,
          mapelId,
          semester,
          tahunAjaran,
        },
      },
      create: {
        siswaId,
        mapelId,
        harian1: harian1 || null,
        harian2: harian2 || null,
        harian3: harian3 || null,
        mid: mid || null,
        pas: pas || null,
        nilaiRaport,
        semester,
        tahunAjaran,
      },
      update: {
        harian1: harian1 || null,
        harian2: harian2 || null,
        harian3: harian3 || null,
        mid: mid || null,
        pas: pas || null,
        nilaiRaport,
      },
    })

    return NextResponse.json({ nilai }, { status: 200 })
  } catch (error) {
    console.error('Error saving nilai:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}
