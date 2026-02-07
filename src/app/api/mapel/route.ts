import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch all subjects
export async function GET() {
  try {
    const mapel = await db.mataPelajaran.findMany({
      orderBy: { nama: 'asc' },
    })

    return NextResponse.json({ mapel }, { status: 200 })
  } catch (error) {
    console.error('Error fetching mapel:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}
