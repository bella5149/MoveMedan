
import { createClient } from '@/lib/supabase/server'

// Fallback materi jika Supabase tidak dapat diakses.
const FALLBACK_MODULES = [
  {
    id: 'mod-1',
    slug: 'mengenal-transportasi-umum-di-medan',
    category: 'DASAR MOBILITAS',
    title: 'Mengenal transportasi umum di Medan',
    summary: 'Kenali pilihan moda, titik perpindahan, dan cara memilih moda yang sesuai.',
    minutes: 5,
    points: 30,
    badge: 'Penjelajah Awal Medan',
    steps: [
      { title: 'Mulai dari tujuan', body: 'Tentukan lokasi rumah, sekolah, kampus, atau kantor. Periksa jarak berjalan kaki ke halte terdekat di kedua ujung perjalanan.' },
      { title: 'Kenali pilihan moda', body: 'Gunakan bus kota seperti Bus Listrik Medan untuk perjalanan yang terhubung koridor. Angkot atau kereta bisa melengkapi perjalanan sesuai lokasi dan jadwal.' },
      { title: 'Bandingkan perjalanan lengkap', body: 'Pertimbangkan waktu berjalan, menunggu, dan berpindah moda, bukan hanya waktu di kendaraan. Siapkan pilihan cadangan bila layanan berubah.' },
    ],
    question: 'Apa yang sebaiknya dibandingkan saat memilih moda?',
    options: [
      { id: 'a', label: 'Total waktu perjalanan dan akses ke halte' },
      { id: 'b', label: 'Warna bodi kendaraan saja' },
      { id: 'c', label: 'Jumlah klakson di jalan' },
    ],
  },
  {
    id: 'mod-2',
    slug: 'pengenalan-trans-metro-deli',
    category: 'LAYANAN MEDAN',
    title: 'Pengenalan Trans Metro Deli',
    summary: 'Pahami layanan Bus Listrik Medan dan lima koridor utamanya.',
    minutes: 6,
    points: 30,
    badge: 'Kenal Koridor Medan',
    steps: [
      { title: 'Kenali nama layanannya', body: 'Trans Metro Deli adalah nama yang dikenal warga. Rujukan rute K1-K5 pada desain ini memakai daftar Bus Listrik Medan.' },
      { title: 'Kenali lima koridor', body: 'K1 menghubungkan Amplas dan Pinang Baris; K2 J City dan Plaza Medan Fair; K3 Belawan, K4 Pasar Induk, dan K5 Bandar Khalipah terhubung dengan Lapangan Merdeka.' },
      { title: 'Gunakan titik perpindahan', body: 'Ketika berpindah di Lapangan Merdeka, periksa nama halte, arah bus berikutnya, dan sisi jalan sebelum melanjutkan.' },
    ],
    question: 'Di mana kamu bisa berpindah antara K3 dan K5?',
    options: [
      { id: 'a', label: 'Lapangan Merdeka' },
      { id: 'b', label: 'Terminal Ikan Paus' },
      { id: 'c', label: 'Pasar Induk' },
    ],
  },
  {
    id: 'mod-3',
    slug: 'mengenal-rute-dan-lokasi-halte',
    category: 'PANDUAN RUTE',
    title: 'Mengenal rute dan lokasi halte',
    summary: 'Baca kode koridor, bedakan arah tujuan, dan temukan halte terdekat.',
    minutes: 7,
    points: 30,
    badge: 'Pembaca Peta & Halte',
    steps: [
      { title: 'Temukan halte asal dan tujuan', body: 'Cari nama lokasi di daftar halte. Jika satu halte memiliki akhiran 1 atau 2, periksa posisi dan arah pada daftar sebelum memilih.' },
      { title: 'Cocokkan arah perjalanan', body: 'Nama koridor saja tidak cukup. K1 arah Amplas dan K1 arah Pinang Baris memiliki susunan halte berbeda.' },
      { title: 'Siapkan titik turun', body: 'Catat satu halte sebelum tujuanmu agar siap turun. Jika perlu pindah bus, cek sambungan pada peta dan daftar arah.' },
    ],
    question: 'Apakah kode K1 saja cukup untuk memilih bus?',
    options: [
      { id: 'a', label: 'Tidak. Cocokkan juga arah terminal tujuan' },
      { id: 'b', label: 'Ya, semua arah sama saja' },
      { id: 'c', label: 'Hanya berlaku di hari Minggu' },
    ],
  },
  {
    id: 'mod-4',
    slug: 'cara-menggunakan-trans-metro-deli',
    category: 'PANDUAN PERJALANAN',
    title: 'Cara menggunakan Trans Metro Deli',
    summary: 'Siapkan metode pembayaran dan ketahui langkah naik serta turun.',
    minutes: 6,
    points: 30,
    badge: 'Penumpang Cermat',
    steps: [
      { title: 'Tunggu di halte yang tepat', body: 'Pastikan halte sesuai dengan arah tujuan. Berdiri di area tunggu dan biarkan penumpang turun sebelum naik.' },
      { title: 'Siapkan cara bayar', body: 'Siapkan kartu uang elektronik atau QRIS. Konfirmasi tarif dan ketentuan terkini di halte atau kepada petugas.' },
      { title: 'Bersiap turun', body: 'Perhatikan pengumuman atau tanda lokasi. Bergerak ke arah pintu saat aman, lalu keluar dengan tertib ketika bus berhenti.' },
    ],
    question: 'Kapan kamu naik ke bus?',
    options: [
      { id: 'a', label: 'Setelah bus berhenti dan penumpang selesai turun' },
      { id: 'b', label: 'Saat bus masih melaju kencang' },
      { id: 'c', label: 'Sebelum pintu bus terbuka' },
    ],
  },
  {
    id: 'mod-5',
    slug: 'panduan-perjalanan-pertama',
    category: 'PANDUAN PERJALANAN',
    title: 'Panduan perjalanan pertama',
    summary: 'Rencanakan perjalanan dari titik awal sampai tujuan, langkah demi langkah.',
    minutes: 8,
    points: 30,
    badge: 'Perencana Perjalanan',
    steps: [
      { title: 'Sebelum berangkat', body: 'Buka K1 arah Terminal Pinang Baris. Pastikan Terminal Amplas adalah halte awal dan Lapangan Merdeka tercantum dalam urutan arah itu.' },
      { title: 'Saat naik bus', body: 'Antre di area tunggu Terminal Amplas, cek papan arah, lalu siapkan kartu uang elektronik atau QRIS. Tanyakan ke petugas bila ragu.' },
      { title: 'Menjelang turun', body: 'Setelah Kesawan, bersiaplah turun di Lapangan Merdeka. Bila akan melanjutkan perjalanan, cek lokasi halte sambungan sebelum menyeberang.' },
    ],
    question: 'Dari Amplas ke Lapangan Merdeka, pilih K1 arah mana?',
    options: [
      { id: 'a', label: 'Arah Terminal Pinang Baris' },
      { id: 'b', label: 'Arah Pasar Belawan' },
      { id: 'c', label: 'Arah J City' },
    ],
  },
  {
    id: 'mod-6',
    slug: 'etika-menggunakan-transportasi-umum',
    category: 'ETIKA & KESELAMATAN',
    title: 'Etika menggunakan transportasi umum',
    summary: 'Antre, beri ruang saat penumpang turun, dan utamakan kursi prioritas.',
    minutes: 4,
    points: 30,
    badge: 'Warga Ramah Moda',
    steps: [
      { title: 'Antre secara tertib', body: 'Berdiri di area tunggu, hindari menghalangi pintu, dan beri ruang bagi penumpang yang turun sebelum naik.' },
      { title: 'Hormati kebutuhan penumpang', body: 'Utamakan kursi prioritas untuk lansia, ibu hamil, penyandang disabilitas, dan penumpang yang membutuhkannya.' },
      { title: 'Jaga ruang bersama', body: 'Simpan barang agar tidak menghalangi lorong, gunakan volume suara rendah, dan bawa pulang sampahmu.' },
    ],
    question: 'Apa yang dilakukan jika kamu duduk di kursi prioritas dan ada yang membutuhkan?',
    options: [
      { id: 'a', label: 'Tawarkan kursimu' },
      { id: 'b', label: 'Pura-pura tidur' },
      { id: 'c', label: 'Memalingkan wajah' },
    ],
  },
  {
    id: 'mod-7',
    slug: 'manfaat-transportasi-umum-bagi-lingkungan',
    category: 'MOBILITAS HIJAU',
    title: 'Manfaat transportasi umum bagi lingkungan',
    summary: 'Pelajari kaitan penggunaan kendaraan pribadi, kemacetan, dan emisi CO2.',
    minutes: 5,
    points: 30,
    badge: 'Sahabat Langit Medan',
    steps: [
      { title: 'Berbagi ruang jalan', body: 'Satu bus dapat membawa banyak penumpang. Ketika orang beralih dari kendaraan pribadi, kebutuhan ruang jalan per orang berkurang.' },
      { title: 'Menekan emisi per perjalanan', body: 'Membagi emisi satu perjalanan ke banyak penumpang membantu menurunkan jejak karbon per orang dibanding kendaraan pribadi sendirian.' },
      { title: 'Mengurangi kepadatan lalu lintas', body: 'Arus lalu lintas yang lebih lancar dan penggunaan bus listrik membantu menjaga kualitas udara kota secara bertahap.' },
    ],
    question: 'Bagaimana transportasi umum membantu mengurangi emisi per orang?',
    options: [
      { id: 'a', label: 'Membagi emisi perjalanan ke banyak penumpang sekaligus' },
      { id: 'b', label: 'Menambah jumlah mobil pribadi di jalan' },
      { id: 'c', label: 'Menyalakan mesin sepanjang malam tanpa penumpang' },
    ],
  },
]

// Fallback rute.
const FALLBACK_ROUTES = [
  { id: 'rt-k1', code: 'K1', status: 'Referensi sekunder', service: 'Bus Listrik Medan - Koridor Perkotaan (peralihan dari Trans Metro Deli)', title: 'Terminal Amplas - Terminal Pinang Baris', start: 'Terminal Amplas', end: 'Terminal Pinang Baris', minutes: 85, note: 'Menghubungkan koridor timur-barat Kota Medan melalui pusat kota dan kawasan Lapangan Merdeka.', source: 'Catatan referensi sekunder Bus Listrik Medan / Trans Metro Deli', checkedAt: '2026-12-14T00:00:00.000Z', sourceURL: 'https://apeksi.medan.go.id/bus-listrik' },
  { id: 'rt-k2', code: 'K2', status: 'Referensi sekunder', service: 'Bus Listrik Medan - Koridor Perkotaan', title: 'J City - Plaza Medan Fair', start: 'J City', end: 'Plaza Medan Fair', minutes: 75, note: 'Menghubungkan kawasan permukiman selatan menuju pusat aktivitas komersial di bagian barat kota.', source: 'Catatan referensi sekunder Bus Listrik Medan / Trans Metro Deli', checkedAt: '2026-12-14T00:00:00.000Z', sourceURL: 'https://apeksi.medan.go.id/bus-listrik' },
  { id: 'rt-k3', code: 'K3', status: 'Referensi sekunder', service: 'Bus Listrik Medan - Koridor Perkotaan', title: 'Pasar Belawan - Lapangan Merdeka', start: 'Pasar Belawan', end: 'Lapangan Merdeka', minutes: 90, note: 'Menghubungkan kawasan pesisir utara Belawan menuju pusat kota di Lapangan Merdeka.', source: 'Catatan referensi sekunder Bus Listrik Medan / Trans Metro Deli', checkedAt: '2026-12-14T00:00:00.000Z', sourceURL: 'https://apeksi.medan.go.id/bus-listrik' },
  { id: 'rt-k4', code: 'K4', status: 'Referensi sekunder', service: 'Bus Listrik Medan - Koridor Perkotaan', title: 'Pasar Induk - Lapangan Merdeka', start: 'Pasar Induk', end: 'Lapangan Merdeka', minutes: 80, note: 'Menghubungkan sentra perdagangan utara menuju pusat kota di Lapangan Merdeka.', source: 'Catatan referensi sekunder Bus Listrik Medan / Trans Metro Deli', checkedAt: '2026-12-14T00:00:00.000Z', sourceURL: 'https://apeksi.medan.go.id/bus-listrik' },
  { id: 'rt-k5', code: 'K5', status: 'Referensi sekunder', service: 'Bus Listrik Medan - Koridor Perkotaan', title: 'Stasiun Bandar Khalipah - Lapangan Merdeka', start: 'Stasiun Bandar Khalipah', end: 'Lapangan Merdeka', minutes: 65, note: 'Menghubungkan simpul perkeretaapian Bandar Khalipah dengan pusat kota Lapangan Merdeka.', source: 'Catatan referensi sekunder Bus Listrik Medan / Trans Metro Deli', checkedAt: '2026-12-14T00:00:00.000Z', sourceURL: 'https://apeksi.medan.go.id/bus-listrik' },
  { id: 'rt-k11', code: 'K11', status: 'Referensi sekunder', service: 'Layanan Aglomerasi / Regional', title: 'Stadion Teladan - Terminal Lubuk Pakam', start: 'Stadion Teladan', end: 'Terminal Lubuk Pakam', minutes: 70, note: 'Koridor regional penghubung Kota Medan dan Deli Serdang; verifikasi jadwal dan status aktif sebelum berangkat.', source: 'Arsip & catatan referensi koridor regional Mebidang', checkedAt: '2026-12-14T00:00:00.000Z', sourceURL: 'https://apeksi.medan.go.id/bus-listrik' },
  { id: 'rt-k12', code: 'K12', status: 'Referensi sekunder', service: 'Layanan Aglomerasi / Regional', title: 'Simpang Barat - Terminal Ikan Paus', start: 'Simpang Barat', end: 'Terminal Ikan Paus', minutes: 60, note: 'Koridor penghubung kawasan barat/utara; pastikan kesesuaian arah dan titik naik/turun pada referensi setempat.', source: 'Arsip & catatan referensi koridor regional Mebidang', checkedAt: '2026-12-14T00:00:00.000Z', sourceURL: 'https://apeksi.medan.go.id/bus-listrik' },
]

// Fallback halte.
const FALLBACK_STOPS = [
  { id: 'st-1', code: 'K1 - TITIK AWAL', title: 'Terminal Amplas', status: 'Referensi sekunder', note: 'Titik awal/akhir koridor K1 di sisi timur Kota Medan.', sourceURL: 'https://apeksi.medan.go.id/bus-listrik' },
  { id: 'st-2', code: 'K1 - TITIK AKHIR', title: 'Terminal Pinang Baris', status: 'Referensi sekunder', note: 'Titik akhir/awal koridor K1 di sisi barat Kota Medan.', sourceURL: 'https://apeksi.medan.go.id/bus-listrik' },
  { id: 'st-3', code: 'K1 / K3 / K4 / K5 - SIMPUL', title: 'Lapangan Merdeka', status: 'Referensi sekunder', note: 'Simpul utama di pusat Kota Medan untuk perpindahan arah dan pengecekan rute.', sourceURL: 'https://apeksi.medan.go.id/bus-listrik' },
  { id: 'st-4', code: 'K2 - SELATAN', title: 'J City', status: 'Referensi sekunder', note: 'Titik rujukan koridor K2 di kawasan selatan Kota Medan.', sourceURL: 'https://apeksi.medan.go.id/bus-listrik' },
  { id: 'st-5', code: 'K2 - BARAT', title: 'Plaza Medan Fair', status: 'Referensi sekunder', note: 'Titik rujukan koridor K2 di kawasan barat Kota Medan.', sourceURL: 'https://apeksi.medan.go.id/bus-listrik' },
  { id: 'st-6', code: 'K3 - UTARA', title: 'Pasar Belawan', status: 'Referensi sekunder', note: 'Titik rujukan koridor K3 di kawasan Belawan.', sourceURL: 'https://apeksi.medan.go.id/bus-listrik' },
  { id: 'st-7', code: 'K4 - UTARA', title: 'Pasar Induk', status: 'Referensi sekunder', note: 'Titik rujukan koridor K4 di sisi utara Kota Medan.', sourceURL: 'https://apeksi.medan.go.id/bus-listrik' },
  { id: 'st-8', code: 'K5 - PERKERETAAPIAN', title: 'Stasiun Bandar Khalipah', status: 'Referensi sekunder', note: 'Titik sambungan koridor K5 dengan simpul kereta api.', sourceURL: 'https://apeksi.medan.go.id/bus-listrik' },
  { id: 'st-9', code: 'K11 - REGIONAL', title: 'Stadion Teladan & Terminal Lubuk Pakam', status: 'Referensi sekunder', note: 'Titik rujukan koridor regional K11 antara Medan dan Lubuk Pakam.', sourceURL: 'https://apeksi.medan.go.id/bus-listrik' },
  { id: 'st-10', code: 'K12 - REGIONAL', title: 'Simpang Barat & Terminal Ikan Paus', status: 'Referensi sekunder', note: 'Titik rujukan koridor K12; bukan jaminan layanan aktif tanpa konfirmasi.', sourceURL: 'https://apeksi.medan.go.id/bus-listrik' },
]

const FALLBACK_CHALLENGES = [
  { id: 'ch-1', slug: 'naik-bus-kota-sekali-hari-ini', title: 'Naik Bus Kota Sekali Hari Ini', period: 'Harian', points: 25, badge: 'Pejalan Hijau Harian', summary: 'Gunakan layanan bus kota atau angkutan umum terhubung koridor untuk salah satu perjalananmu hari ini.', target: 1 },
  { id: 'ch-2', slug: 'cek-rute-arah-halte', title: 'Cek Rute & Arah Halte Sebelum Berangkat', period: 'Harian', points: 20, badge: 'Cermat Arah Koridor', summary: 'Pastikan kode koridor, arah terminal tujuan, dan posisi halte sudah sesuai sebelum menaiki bus.', target: 1 },
  { id: 'ch-3', slug: '3-hari-komuter-ramah-lingkungan', title: '3 Hari Komuter Ramah Lingkungan', period: 'Mingguan', points: 60, badge: 'Komuter Konsisten', summary: 'Catat perjalanan transportasi umum atau jalan kaki ke halte selama 3 hari dalam satu pekan.', target: 3 },
  { id: 'ch-4', slug: 'bagikan-info-halte', title: 'Bagikan Info Halte ke Teman atau Keluarga', period: 'Mingguan', points: 45, badge: 'Penyebar Mobilitas Hijau', summary: 'Bantu satu orang terdekat memahami rute atau titik perpindahan di Medan dengan informasi yang akurat.', target: 1 },
  { id: 'ch-5', slug: '10-hari-rutin-jejak-karbon', title: '10 Hari Rutin Berkurang Jejak Karbon', period: 'Bulanan', points: 120, badge: 'Pelopor Udara Bersih Medan', summary: 'Catat 10 hari perjalanan menggunakan transportasi umum atau kombinasi jalan kaki untuk menekan emisi harian.', target: 10 },
]

// Mengubah content TEXT atau JSONB menjadi object.
function parseContent(value: unknown): Record<string, any> {
  if (typeof value === 'string') {
    try {
      return JSON.parse(value)
    } catch {
      return {}
    }
  }

  if (value && typeof value === 'object') {
    return value as Record<string, any>
  }

  return {}
}

export async function getMoveCatalog() {
  const supabase = await createClient()

  const [
    { data: moduleRows, error: moduleError },
    { data: challengeRows, error: challengeError },
    { data: routeRows, error: routeError },
    { data: stopRows, error: stopError },
  ] = await Promise.all([
    supabase
      .from('learning_modules')
      .select('*')
      .eq('is_published', true)
      .order('order_number', { ascending: true }),

    supabase
      .from('challenges')
      .select('*')
      .eq('is_active', true)
      .not('slug', 'is', null)
      .order('created_at', { ascending: true }),

    supabase
      .from('routes')
      .select('id, route_code, route_name, origin, destination, description, estimated_duration, is_active, created_at')
      .eq('is_active', true)
      .order('route_code', { ascending: true }),

    supabase
      .from('bus_stops')
      .select('id, route_id, stop_name, address, stop_order')
      .order('stop_order', { ascending: true }),
  ])

  const modules =
    !moduleError && moduleRows?.length
      ? moduleRows.map((row) => {
          const content = parseContent(row.content)

          return {
            id: row.id,
            slug: row.slug,
            category: row.category,
            title: row.title,
            summary: row.description,
            minutes: row.duration_minutes,
            points: row.eco_points,
            badge: content.badge ?? 'Penjelajah MoveMedan',
            steps: content.steps ?? [],
            question: content.question ?? '',
            options: content.options ?? [],
          }
        })
      : FALLBACK_MODULES

  const challenges =
    !challengeError && challengeRows?.length
      ? challengeRows.map((row) => {
          const content = parseContent(row.content)

          return {
            id: row.id,
            slug: row.slug,
            title: row.title,
            period: content.period ?? 'Tantangan',
            points: row.points_reward,
            badge: content.badge ?? 'Sahabat MoveMedan',
            summary: content.summary ?? row.description,
            target: content.target ?? 1,
          }
        })
      : FALLBACK_CHALLENGES

  const routeCodeMap = new Map<string, string>()
  for (const r of routeRows ?? []) {
    routeCodeMap.set(r.id, r.route_code)
  }

  const routes =
    !routeError && routeRows?.length
      ? routeRows.map((row) => ({
          id: row.id,
          code: row.route_code,
          status: 'Referensi sekunder',
          service: 'Bus Listrik Medan / Trans Metro Deli',
          title: row.route_name,
          start: row.origin,
          end: row.destination,
          minutes: row.estimated_duration ?? 60,
          note: row.description || 'Koridor layanan transportasi umum Kota Medan.',
          source: 'Katalog Rute MoveMedan',
          checkedAt: row.created_at || new Date().toISOString(),
          sourceURL: 'https://apeksi.medan.go.id/bus-listrik',
        }))
      : FALLBACK_ROUTES

  const stops =
    !stopError && stopRows?.length
      ? stopRows.map((row) => {
          const rCode = row.route_id ? routeCodeMap.get(row.route_id) : null
          return {
            id: row.id,
            code: rCode ? `${rCode} - HALTE #${row.stop_order ?? 1}` : 'TITIK REFERENSI',
            title: row.stop_name,
            status: 'Referensi sekunder',
            note: row.address || 'Titik naik/turun penumpang transportasi umum Kota Medan.',
            sourceURL: 'https://apeksi.medan.go.id/bus-listrik',
          }
        })
      : FALLBACK_STOPS

  return {
    modules,
    challenges,
    routes,
    stops,
  }
}

export type MoveCatalog = Awaited<ReturnType<typeof getMoveCatalog>>
