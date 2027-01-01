import imgSswJourney from '../../assets/images/ssw_visa_journey_1798611538599.jpg';
import imgStudyBooksDesk from '../../assets/images/japanese_study_books_desk_1798785679258.jpg';
import type { ArticleUpgradeMap } from './types';

export const BATCH_2_UJIAN_BELAJAR: ArticleUpgradeMap = {
  'art-jlpt-jft-ssw': {
    readMinutes: 10,
    sections: [
      {
        heading: '1. Kenapa Ada 3 Nama Ujian yang Sering Bikin Bingung?',
        body: [
          'Buat pemula yang pengen kerja atau kuliah ke Jepang, istilah JLPT, JFT-Basic, dan ujian skill SSW sering kebolak-balik. Padahal ketiganya punya fungsi beda — gak bisa saling ganti sembarangan!',
        ],
        blocks: [
          {
            type: 'table',
            headers: ['Ujian', 'Fungsi Utama', 'Format & Jadwal', 'Hasil & Masa Berlaku'],
            rows: [
              ['JLPT (N5–N1)', 'Ukur kemampuan bahasa akademik/kerja resmi semua jalur', 'Kertas (PBT), 2× setahun (Juli & Des)', 'Sertifikat berlaku seumur hidup'],
              ['JFT-Basic (A2)', 'Bukti bahasa kerja khusus buat visa SSW 1', 'Komputer (CBT) di Prometric, hampir tiap bulan', 'Skor ≥200/250, hasil langsung hari itu'],
              ['Ujian Skill SSW', 'Bukti kemampuan teknis bidang kerja pilihanmu', 'CBT / praktik sesuai sektor (16 bidang)', 'Wajib bareng JFT/N4 buat apply SSW 1'],
            ],
          },
          {
            type: 'paragraph',
            text: 'Intinya simpel: buat berangkat SSW 1 kamu butuh DUA sertifikat — satu sertifikat bahasa (pilih salah satu: JFT-Basic A2 ATAU JLPT N4 ke atas) ditambah satu sertifikat skill sektor (misalnya pengolahan makanan, pertanian, atau Kaigo).',
          },
        ],
      },
      {
        heading: '2. Strategi Pilih Ujian Paling Efisien buat Tujuanmu',
        body: [
          'Kalau targetmu cepat kerja SSW tahun ini, JFT-Basic jauh lebih fleksibel karena gak perlu nunggu jadwal 6 bulan sekali dan hasilnya langsung keluar di layar begitu selesai klik Submit. Kalau targetmu kuliah, beasiswa MEXT, atau visa Engineer, wajib kejar JLPT N3/N2/N1.',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              'Mau cepat kerja SSW 1? Ambil JFT-Basic (setara A2/N4) + ujian skill sektor pilihanmu.',
              'Mau buka peluang lebih luas (termasuk Engineer & beasiswa)? Ambil JLPT N4 → N3 → N2.',
              'Khusus bidang Kaigo (Perawat Lansia): selain JFT/N4, ada tambahan dua ujian khusus Kaigo (Skill Evaluation & Japanese Evaluation).',
            ],
          },
        ],
      },
    ],
  },

  'art-ssw-roadmap': {
    readMinutes: 11,
    sections: [
      {
        heading: '1. Peta Jalan 6 Bulan dari Nol ke Siap Lamar SSW',
        body: [
          'Kalau kamu serius pengen kerja ke Jepang lewat jalur SSW tanpa bingung mau mulai dari mana, roadmap berurutan ini nunjukin langkah, durasi, dan alasan tiap tahap biar gak ada step yang loncat.',
        ],
        blocks: [
          {
            type: 'image',
            src: imgSswJourney,
            alt: 'Pelajar Asia Tenggara menyiapkan buku catatan JLPT/JFT dan pendaftaran ujian online di laptop dengan paspor di meja kayu',
            caption: 'Persiapan belajar bahasa dan pendaftaran ujian CBT Prometric buat jalur SSW.',
            sourceLabel: 'Jadwal & Prosedur Tes SSW — Prometric',
            sourceUrl: 'https://www.prometric-jp.com/en/ssw/',
          },
          {
            type: 'table',
            headers: ['Tahap', 'Estimasi Waktu', 'Target Konkret', 'Tujuan'],
            rows: [
              ['1. Fondasi Kana & N5', 'Bulan 1–2', 'Hafal Hiragana, Katakana, ±800 kosakata & pola kalimat dasar', 'Biar gak kesulitan baca soal kanji/kana dasar'],
              ['2. Fokus A2 / N4', 'Bulan 3–4', 'Kuasai Irodori A1–A2, listening percakapan harian & ±200 kanji kerja', 'Siap tembus skor ≥200/250 di JFT-Basic'],
              ['3. Ujian Bahasa', 'Akhir Bulan 4', 'Daftar & ikut JFT-Basic (Rp550.000) atau JLPT N4', 'Kantongi syarat bahasa resmi visa SSW'],
              ['4. Ujian Skill Sektor', 'Bulan 5', 'Pelajari modul resmi sektor (mis. Pengolahan Makanan/Pertanian) & tes CBT', 'Kantongi sertifikat kompetensi teknis'],
              ['5. CV, Interview & CoE', 'Bulan 6+', 'Rirekisho, Mensetsu perusahaan Jepang, MCU, CoE & VFS Global', 'Dapet kontrak kerja resmi & visa SSW'],
            ],
          },
        ],
      },
      {
        heading: '2. Kesalahan Umum yang Bikin Orang Lama Berangkat',
        body: [
          'Banyak yang udah lulus JFT tapi nganggur berbulan-bulan karena lupa latihan ngomong (kaiwa) pas wawancara Jepang, atau gak siapin paspor aktif dari jauh hari. Sambil nunggu jadwal ujian skill, latih perkenalan diri (Jikoshoukai) dan alasan pilih sektor pilihanmu pake bahasa Jepang santai & sopan.',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              'Bikin paspor aktif minimal masa berlaku 2 tahun sebelum daftar Prometric (nama di akun wajib sama persis dengan paspor).',
              'Jangan cuma fokus hafal jawaban bocoran soal skill — pas kerja beneran kamu tetap wajib ngerti instruksi keselamatan kerja.',
              'Latihan wawancara rutin bareng temen/rekam suara sendiri: intonasi yakin, senyum, dan jawaban jelas jauh lebih dinilai daripada grammar rumit.',
            ],
          },
        ],
      },
    ],
  },

  'art-scholarships': {
    readMinutes: 10,
    sections: [
      {
        heading: '1. Perbandingan Jalur Beasiswa Utama ke Jepang',
        body: [
          'Kuliah ke Jepang gak harus anak sultan. Ada beberapa program beasiswa resmi yang terkenal aman, transparan, dan bahkan nanggung biaya kuliah + uang saku bulanan.',
        ],
        blocks: [
          {
            type: 'table',
            headers: ['Beasiswa', 'Jenjang', 'Cakupan Utama', 'Kunci Seleksi'],
            rows: [
              ['MEXT (G-to-G / Kedubes)', 'D2, D3, S1, S2, S3', 'Biaya kuliah penuh + tiket PP + uang saku bulanan', 'Ujian tulis, proposal riset (S2/S3) & wawancara'],
              ['MEXT (U-to-U)', 'S1/S2/S3 lewat kampus mitra', 'Sama dengan G-to-G', 'Jalur dosen pembimbing & seleksi kampus Jepang'],
              ['JASSO (Monbukagakusho Honors)', 'Sekolah bahasa / S1 / S2', 'Tunjangan bulanan (¥48.000/bln)', 'Nilai akademik & skor EJU/JLPT tinggi'],
              ['LPDP / Beasiswa Kampus', 'S2 / S3 / Program Bahasa Inggris', 'Tuition + living allowance sesuai skema', 'Esai kontribusi, IELTS/TOEFL & LoA kampus'],
            ],
          },
        ],
      },
      {
        heading: '2. Alur Persiapan Kronologis H-12 Bulan',
        body: [
          'Seleksi beasiswa Jepang punya ritme tahunan yang cukup ketat — kalau telat 1 bulan, kamu harus nunggu tahun depan! Mulai dari H-12 bulan sebelum jadwal buka pendaftaran:',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              'H-12 bulan: Tentukan jenjang & kampus target, cek apakah program pakai bahasa Inggris atau Jepang.',
              'H-9 bulan: Genjot skor JLPT (N2/N1 untuk program Jepang) atau IELTS/TOEFL iBT (untuk program Inggris).',
              'H-6 bulan: Rapikan transkrip nilai, minta surat rekomendasi dosen/guru, dan susun draft study plan/proposal riset yang konkret.',
              'H-3 bulan: Pastikan semua dokumen diterjemahkan resmi (Inggris/Jepang) dan ikuti jadwal submit Kedubes Jepang (biasanya sekitar April–Mei untuk MEXT).',
            ],
          },
        ],
      },
    ],
  },

  'art-buku-jepang-0': {
    readMinutes: 10,
    sections: [
      {
        heading: '1. Jangan Borong Semua Buku — Pake Paket Sesuai Level!',
        body: [
          'Kesalahan klasik pemula tuh beli 8 buku sekaligus di awal, kebingungan sendiri, akhirnya cuma jadi pajangan rak. Biar belajarmu runut dari 0 sampai N3/N2, cukup pakai kombinasi 1 buku utama (pola kalimat + percakapan) ditambah 1 buku latihan kanji/kosakata sesuai level.',
        ],
        blocks: [
          {
            type: 'image',
            src: imgStudyBooksDesk,
            alt: 'Meja belajar bahasa Jepang dengan tumpukan buku JLPT N5 sampai N3, buku catatan tulisan tangan, flashcard, dan penanda halaman warna-warni',
            caption: 'Cukup 2–3 buku inti yang diulang sampe tuntas jauh lebih efektif daripada numpuk belasan buku gak kebaca.',
          },
          {
            type: 'table',
            headers: ['Level / Tujuan', 'Buku Rekomendasi', 'Kelebihan Utama', 'Catatan Pemakaian'],
            rows: [
              ['Nol – N5/N4 (Kerja/SSW)', 'Irodori A1 & A2 (Japan Foundation)', 'GRATIS PDF + audio, fokus percakapan hidup & kerja', 'Super cocok buat kejar JFT-Basic!'],
              ['N5 – N4 (Dasar Lengkap)', 'Minna no Nihongo I & II', 'Sistematis, latihan pola kalimat padat', 'Wajib ambil buku terjemahan/gramarnya juga'],
              ['N5 – N4 (Ramah Otodidak)', 'Genki I & II', 'Penjelasan bahasa Inggris enak & ilustrasi seru', 'Cocok buat belajar mandiri dari rumah'],
              ['N3 – N1 (Latihan Ujian)', 'Shin Kanzen Master', 'Super detail buat grammar, dokkai & choukai ujian', 'Agak berat, cocok buat yang serius lulus JLPT'],
              ['N3 – N1 (Review Cepat)', 'Nihongo Sou Matome', 'Dibagi target harian 6–8 minggu, ringan dibaca', 'Enak buat pemanasan H-2 bulan ujian'],
            ],
          },
        ],
      },
      {
        heading: '2. Urutan Pakai Biar Cepat Nyantol',
        body: [
          'Supaya gak cuma "hafal pas lihat buku tapi ngeblank pas ngobrol", pasangin tiap bab buku sama latihan aktif 15 menit: denger audio tanpa lihat teks, baca keras (shadowing), lalu bikin 3 kalimat versi hidupmu sendiri.',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              'Minggu 1–2: Habisin Hiragana & Katakana dulu (tulis tangan + kuis kilat) — jangan belajar pakai romaji kelamaan!',
              'Bulan 1–4: Selesain Irodori A1–A2 atau Minna no Nihongo 1–25 bareng audio.',
              'Bulan 5+: Masuk latihan soal JLPT N4/N3 pakai TRY! atau Sou Matome sebelum naik ke Shin Kanzen Master.',
            ],
          },
        ],
      },
    ],
  },

  'art-blueprint-mandiri': {
    readMinutes: 10,
    sections: [
      {
        heading: '1. Blueprint 12 Bulan Belajar Jepang Mandiri (Dari Nol ke N3)',
        body: [
          'Bisa gak sih belajar bahasa Jepang otodidak tanpa masuk LPK mahal? Bisa banget — asal kamu punya peta harian yang realistis dan gak ganti-ganti metode tiap minggu. Di bawah ini blueprint 4 fase buat durasi santai 60–90 menit per hari.',
        ],
        blocks: [
          {
            type: 'table',
            headers: ['Fase', 'Target Bulanan', 'Fokus Harian (60–90 mnt)', 'Indikator Lulus Fase'],
            rows: [
              ['Bulan 1–2 (Pondasi)', 'Kana & N5 awal', '20 mnt kana/kanji, 30 mnt grammar dasar, 20 mnt audio', 'Bisa baca menu/rambu sederhana tanpa romaji'],
              ['Bulan 3–5 (Target Kerja)', 'N4 / JFT-Basic A2', 'Irodori A1–A2, 15 kata baru/hari (SRS), shadowing', 'Lulus simulasi JFT ≥200/250'],
              ['Bulan 6–9 (Jembatan)', 'N3 awal–tengah', 'Baca artikel pendek, listening berita lambat, pola N3', 'Paham percakapan harian anime/vlog tanpa sub ID'],
              ['Bulan 10–12 (Matang)', 'N3 mantap / N2 awal', 'Simulasi waktu ujian penuh, latihan kaiwa & Rirekisho', 'Siap daftar JLPT N3 atau wawancara perusahaan'],
            ],
          },
        ],
      },
      {
        heading: '2. Rutinitas 60 Menit Anti-Burnout',
        body: [
          'Rahasia belajar otodidak awet sampai setahun tuh bukan belajar 6 jam pas lagi semangat lalu libur 2 minggu. Lebih ampuh rutin 1 jam tiap hari dengan porsi jelas:',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              '15 menit pertama: Review flashcard / kanji (pakai fitur Flashcard & Quiz di Nihongoflash).',
              '25 menit tengah: 1 bab grammar atau percakapan baru + tulis 3 contoh kalimat sendiri.',
              '20 menit terakhir: Immersion seru (shadowing audio, denger podcast Jepang santai, atau baca 1 artikel budaya).',
            ],
          },
        ],
      },
    ],
  },
};
