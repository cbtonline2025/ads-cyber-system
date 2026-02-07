import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const { nama, password } = await request.json()

    // Validasi input
    if (!nama || !password) {
      return NextResponse.json(
        { error: 'Nama dan password harus diisi' },
        { status: 400 }
      )
    }

    // Verifikasi password (default: 123456)
    if (password !== '123456') {
      return NextResponse.json(
        { error: 'Password salah' },
        { status: 401 }
      )
    }

    // Cari guru berdasarkan nama
    let guru = await db.guru.findFirst({
      where: {
        nama: {
          equals: nama,
          mode: 'insensitive'
        }
      }
    })

    // Jika guru belum ada, buat baru
    if (!guru) {
      guru = await db.guru.create({
        data: {
          nama,
        }
      })
    }

    return NextResponse.json({ guru }, { status: 200 })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}
