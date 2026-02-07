import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch journal entries
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const tanggal = searchParams.get('tanggal')
    const semester = searchParams.get('semester') || 'Ganjil'
    const tahunAjaran = searchParams.get('tahunAjaran') || '2025/2026'

    if (tanggal) {
      const jurnal = await db.jurnalMengajar.findMany({
        where: {
          tanggal,
          semester,
          tahunAjaran,
        },
        include: {
          guru: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      })
      return NextResponse.json({ jurnal }, { status: 200 })
    }

    // Get all journals for the current semester
    const jurnal = await db.jurnalMengajar.findMany({
      where: {
        semester,
        tahunAjaran,
      },
      include: {
        guru: true,
      },
      orderBy: {
        tanggal: 'desc',
      },
    })

    return NextResponse.json({ jurnal }, { status: 200 })
  } catch (error) {
    console.error('Error fetching jurnal:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}

// POST - Create new journal entry
export async function POST(request: NextRequest) {
  try {
    const { guruId, tanggal, kelas, mataPelajaran, kegiatan, semester, tahunAjaran } =
      await request.json()

    if (!guruId || !tanggal || !kelas || !mataPelajaran || !kegiatan) {
      return NextResponse.json(
        { error: 'Semua field harus diisi' },
        { status: 400 }
      )
    }

    const jurnal = await db.jurnalMengajar.create({
      data: {
        guruId,
        tanggal,
        kelas,
        mataPelajaran,
        kegiatan,
        semester,
        tahunAjaran,
      },
    })

    return NextResponse.json({ jurnal }, { status: 201 })
  } catch (error) {
    console.error('Error creating jurnal:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}

// DELETE - Delete journal entry
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Jurnal ID is required' }, { status: 400 })
    }

    await db.jurnalMengajar.delete({
      where: { id },
    })

    return NextResponse.json({ message: 'Jurnal berhasil dihapus' }, { status: 200 })
  } catch (error) {
    console.error('Error deleting jurnal:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}
