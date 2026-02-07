import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const semester = searchParams.get('semester') || 'Ganjil'
    const tahunAjaran = searchParams.get('tahunAjaran') || '2025/2026'

    // Fetch all students
    const siswa = await db.siswa.findMany({
      orderBy: { nama: 'asc' },
    })

    // Fetch all grades
    const nilai = await db.nilaiSiswa.findMany({
      where: { semester, tahunAjaran },
      include: { mapel: true, siswa: true },
    })

    // Fetch attendance summary
    const presensi = await db.presensiSiswa.findMany({
      where: { semester, tahunAjaran },
    })

    // Build export data
    const exportData = siswa.map((s) => {
      const siswaNilai = nilai.filter((n) => n.siswaId === s.id)
      const siswaPresensi = presensi.filter((p) => p.siswaId === s.id)

      // Build grades by subject
      const gradesBySubject: Record<string, any> = {}
      siswaNilai.forEach((n) => {
        gradesBySubject[n.mapel.nama] = n.nilaiRaport?.toFixed(2) || '-'
      })

      // Calculate attendance summary
      const sakit = siswaPresensi.filter((p) => p.status === 'S').length
      const izin = siswaPresensi.filter((p) => p.status === 'I').length
      const alpa = siswaPresensi.filter((p) => p.status === 'A').length

      return {
        'No': '',
        'Nama Siswa': s.nama,
        'Jenis Kelamin': s.jk,
        'Nama Ayah': s.namaAyah || '-',
        'Pekerjaan Ayah': s.pekerjaanAyah || '-',
        'Nama Ibu': s.namaIbu || '-',
        'Pekerjaan Ibu': s.pekerjaanIbu || '-',
        'PAI': gradesBySubject['PAI'] || '-',
        'PKN': gradesBySubject['PKN'] || '-',
        'Bahasa Indonesia': gradesBySubject['Bahasa Indonesia'] || '-',
        'Matematika': gradesBySubject['Matematika'] || '-',
        'IPS': gradesBySubject['IPS'] || '-',
        'IPA': gradesBySubject['IPA'] || '-',
        'Seni': gradesBySubject['Seni (Budaya/Musik/Tari)'] || '-',
        'PJOK': gradesBySubject['PJOK'] || '-',
        'Bahasa Inggris': gradesBySubject['Bahasa Inggris'] || '-',
        'Informatika': gradesBySubject['Informatika (Koding & AI)'] || '-',
        'Bahasa Jawa': gradesBySubject['Mulok Bahasa Jawa'] || '-',
        'Sakit': sakit,
        'Izin': izin,
        'Alpa': alpa,
      }
    })

    // Add numbering
    exportData.forEach((data: any, index) => {
      data['No'] = index + 1
    })

    return NextResponse.json({ data: exportData }, { status: 200 })
  } catch (error) {
    console.error('Error exporting data:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}
