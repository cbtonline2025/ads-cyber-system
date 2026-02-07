import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch all students
export async function GET() {
  try {
    const siswa = await db.siswa.findMany({
      orderBy: {
        nama: 'asc',
      },
    })

    return NextResponse.json({ siswa }, { status: 200 })
  } catch (error) {
    console.error('Error fetching siswa:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}

// POST - Create new student
export async function POST(request: NextRequest) {
  try {
    const { nama, jk, namaAyah, pekerjaanAyah, namaIbu, pekerjaanIbu } =
      await request.json()

    if (!nama || !jk) {
      return NextResponse.json(
        { error: 'Nama dan jenis kelamin harus diisi' },
        { status: 400 }
      )
    }

    const siswa = await db.siswa.create({
      data: {
        nama,
        jk,
        namaAyah,
        pekerjaanAyah,
        namaIbu,
        pekerjaanIbu,
      },
    })

    return NextResponse.json({ siswa }, { status: 201 })
  } catch (error) {
    console.error('Error creating siswa:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}

// PUT - Update student
export async function PUT(request: NextRequest) {
  try {
    const { id, nama, jk, namaAyah, pekerjaanAyah, namaIbu, pekerjaanIbu } =
      await request.json()

    if (!id) {
      return NextResponse.json({ error: 'Siswa ID is required' }, { status: 400 })
    }

    const siswa = await db.siswa.update({
      where: { id },
      data: {
        nama,
        jk,
        namaAyah,
        pekerjaanAyah,
        namaIbu,
        pekerjaanIbu,
      },
    })

    return NextResponse.json({ siswa }, { status: 200 })
  } catch (error) {
    console.error('Error updating siswa:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}

// DELETE - Delete student
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Siswa ID is required' }, { status: 400 })
    }

    await db.siswa.delete({
      where: { id },
    })

    return NextResponse.json({ message: 'Siswa berhasil dihapus' }, { status: 200 })
  } catch (error) {
    console.error('Error deleting siswa:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}
