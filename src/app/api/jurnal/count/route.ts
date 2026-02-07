import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const count = await db.jurnalMengajar.count()
    return NextResponse.json({ count }, { status: 200 })
  } catch (error) {
    console.error('Error counting jurnal:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}
