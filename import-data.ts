import { PrismaClient } from '@prisma/client'
import { readFileSync } from 'fs'

const prisma = new PrismaClient()

// Parsing CSV sederhana
function parseCSV(content: string): string[][] {
  const lines = content.trim().split('\n')
  const result: string[][] = []

  for (const line of lines) {
    const values: string[] = []
    let currentValue = ''
    let inQuotes = false

    for (let i = 0; i < line.length; i++) {
      const char = line[i]
      const nextChar = line[i + 1]

      if (char === '"') {
        inQuotes = !inQuotes
      } else if (char === ',' && !inQuotes) {
        values.push(currentValue.trim())
        currentValue = ''
      } else {
        currentValue += char
      }
    }

    if (currentValue) {
      values.push(currentValue.trim())
    }

    // Remove quotes from values
    result.push(values.map(v => v.replace(/^"|"$/g, '')))
  }

  return result
}

// Import Data Guru
async function importGuru(filePath: string) {
  try {
    const content = readFileSync(filePath, 'utf-8')
    const data = parseCSV(content)
    
    // Skip header
    const rows = data.slice(1)

    for (const row of rows) {
      const [nama, nip, jabatan, kontak, alamat, email, motto] = row
      
      if (!nama) continue

      await prisma.guru.upsert({
        where: { nip: nip || '' },
        update: {
          nama,
          jabatan,
          noKontak: kontak,
          alamat,
          email,
          motto,
        },
        create: {
          nama,
          nip,
          jabatan,
          noKontak: kontak,
          alamat,
          email,
          motto,
        },
      })
    }

    console.log(`✅ Guru: ${rows.length} data berhasil diimpor`)
  } catch (error) {
    console.error('❌ Error importing Guru:', error)
  }
}

// Import Data Siswa
async function importSiswa(filePath: string) {
  try {
    const content = readFileSync(filePath, 'utf-8')
    const data = parseCSV(content)
    
    // Skip header
    const rows = data.slice(1)

    for (const row of rows) {
      const [id, nama, jk, namaOrtu, pekerjaanOrtu, kelas] = row
      
      if (!nama) continue

      // Split nama orang tua dan pekerjaan jika perlu
      const namaAyah = namaOrtu ? namaOrtu.split('/')[0].trim() : null
      const pekerjaanAyah = pekerjaanOrtu ? pekerjaanOrtu.split('/')[0].trim() : null
      const namaIbu = namaOrtu ? namaOrtu.split('/')[1]?.trim() : null
      const pekerjaanIbu = pekerjaanOrtu ? pekerjaanOrtu.split('/')[1]?.trim() : null

      await prisma.siswa.upsert({
        where: { id: id || '' },
        update: {
          nama,
          jk,
          namaAyah,
          pekerjaanAyah,
          namaIbu,
          pekerjaanIbu,
        },
        create: {
          id: id || undefined,
          nama,
          jk,
          namaAyah,
          pekerjaanAyah,
          namaIbu,
          pekerjaanIbu,
        },
      })
    }

    console.log(`✅ Siswa: ${rows.length} data berhasil diimpor`)
  } catch (error) {
    console.error('❌ Error importing Siswa:', error)
  }
}

// Import Data Absensi
async function importAbsensi(filePath: string, semester: string = 'Ganjil', tahunAjaran: string = '2025/2026') {
  try {
    const content = readFileSync(filePath, 'utf-8')
    const data = parseCSV(content)
    
    // Skip header
    const rows = data.slice(1)

    for (const row of rows) {
      const [idSiswa, tanggal, status] = row
      
      if (!idSiswa || !tanggal || !status) continue

      // Cari siswa
      const siswa = await prisma.siswa.findFirst({
        where: { id: idSiswa },
      })

      if (!siswa) {
        console.warn(`⚠️  Siswa dengan ID ${idSiswa} tidak ditemukan, absensi dilewati`)
        continue
      }

      // Skip jika status hadir (.) karena tidak perlu disimpan
      if (status === '.') continue

      await prisma.presensiSiswa.upsert({
        where: {
          siswaId_tanggal: {
            siswaId: idSiswa,
            tanggal,
          },
        },
        update: {
          status,
        },
        create: {
          siswaId: idSiswa,
          tanggal,
          status,
          semester,
          tahunAjaran,
        },
      })
    }

    console.log(`✅ Absensi: ${rows.length} data berhasil diimpor`)
  } catch (error) {
    console.error('❌ Error importing Absensi:', error)
  }
}

// Import Data Nilai
async function importNilai(filePath: string, semester: string = 'Ganjil', tahunAjaran: string = '2025/2026') {
  try {
    const content = readFileSync(filePath, 'utf-8')
    const data = parseCSV(content)
    
    // Skip header
    const rows = data.slice(1)

    // Mapel list untuk mencari/membuat mapel
    const mapelList = [
      'PAI', 'PKN', 'Bahasa Indonesia', 'Matematika', 'IPS', 'IPA',
      'Seni (Budaya/Musik/Tari)', 'PJOK', 'Bahasa Inggris',
      'Informatika (Koding & AI)', 'Mulok Bahasa Jawa'
    ]

    // Buat atau update mapel
    for (const mapelName of mapelList) {
      await prisma.mataPelajaran.upsert({
        where: { nama: mapelName },
        update: {},
        create: {
          kode: mapelName.substring(0, 3).toUpperCase(),
          nama: mapelName,
        },
      })
    }

    for (const row of rows) {
      const [idSiswa, mapel, uh1, uh2, uh3, mid, pas, nilaiRaport] = row
      
      if (!idSiswa || !mapel) continue

      // Cari siswa
      const siswa = await prisma.siswa.findFirst({
        where: { id: idSiswa },
      })

      if (!siswa) {
        console.warn(`⚠️  Siswa dengan ID ${idSiswa} tidak ditemukan, nilai dilewati`)
        continue
      }

      // Cari mapel
      const mapelData = await prisma.mataPelajaran.findFirst({
        where: { nama: mapel },
      })

      if (!mapelData) {
        console.warn(`⚠️  Mapel ${mapel} tidak ditemukan, nilai dilewati`)
        continue
      }

      // Hitung nilai raport jika belum ada
      const harian1 = uh1 ? parseFloat(uh1) : null
      const harian2 = uh2 ? parseFloat(uh2) : null
      const harian3 = uh3 ? parseFloat(uh3) : null
      const midVal = mid ? parseFloat(mid) : null
      const pasVal = pas ? parseFloat(pas) : null

      const harianValues = [harian1, harian2, harian3].filter((v) => v !== null && !isNaN(v))
      const rataHarian = harianValues.length > 0
        ? harianValues.reduce((sum, val) => sum + val, 0) / harianValues.length
        : 0

      const calculatedNilaiRaport = nilaiRaport
        ? parseFloat(nilaiRaport)
        : ((rataHarian * 2) + ((midVal || 0) * 1.5) + ((pasVal || 0) * 1.5)) / 5

      await prisma.nilaiSiswa.upsert({
        where: {
          siswaId_mapelId_semester_tahunAjaran: {
            siswaId: idSiswa,
            mapelId: mapelData.id,
            semester,
            tahunAjaran,
          },
        },
        update: {
          harian1,
          harian2,
          harian3,
          mid: midVal,
          pas: pasVal,
          nilaiRaport: calculatedNilaiRaport,
        },
        create: {
          siswaId: idSiswa,
          mapelId: mapelData.id,
          harian1,
          harian2,
          harian3,
          mid: midVal,
          pas: pasVal,
          nilaiRaport: calculatedNilaiRaport,
          semester,
          tahunAjaran,
        },
      })
    }

    console.log(`✅ Nilai: ${rows.length} data berhasil diimpor`)
  } catch (error) {
    console.error('❌ Error importing Nilai:', error)
  }
}

// Main function
async function main() {
  const semester = process.argv[2] || 'Ganjil'
  const tahunAjaran = process.argv[3] || '2025/2026'

  console.log('🚀 Memulai Import Data...')
  console.log(`📅 Semester: ${semester} | Tahun Ajaran: ${tahunAjaran}`)
  console.log('')

  try {
    // 1. Import Guru
    console.log('📋 Import Data Guru...')
    await importGuru('./upload/Guru.csv')

    // 2. Import Siswa
    console.log('')
    console.log('👨‍🎓 Import Data Siswa...')
    await importSiswa('./upload/Siswa.csv')

    // 3. Import Absensi
    console.log('')
    console.log('📅 Import Data Absensi...')
    await importAbsensi('./upload/Absensi.csv', semester, tahunAjaran)

    // 4. Import Nilai
    console.log('')
    console.log('📊 Import Data Nilai...')
    await importNilai('./upload/Nilai.csv', semester, tahunAjaran)

    console.log('')
    console.log('✅ Semua data berhasil diimpor!')
  } catch (error) {
    console.error('❌ Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

main()
