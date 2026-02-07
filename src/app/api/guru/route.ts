import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch current guru data
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const guruId = searchParams.get('id')

    if (guruId) {
      const guru = await db.guru.findUnique({
        where: { id: guruId },
      })
      return NextResponse.json({ guru }, { status: 200 })
    }

    return NextResponse.json(
      { error: 'Guru ID is required' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Error fetching guru:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}

// PUT - Update guru data
export async function PUT(request: NextRequest) {
  try {
    const { id, nama, ttl, nip, jabatan, noKontak, alamat, email, motto } =
      await request.json()

    if (!id) {
      return NextResponse.json({ error: 'Guru ID is required' }, { status: 400 })
    }

    const guru = await db.guru.update({
      where: { id },
      data: {
        nama,
        ttl,
        nip,
        jabatan,
        noKontak,
        alamat,
        email,
        motto,
      },
    })

    return NextResponse.json({ guru }, { status: 200 })
  } catch (error) {
    console.error('Error updating guru:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}
