import imgCoeDoc from '../../assets/images/coe_japan_document_1798611536446.jpg';
import imgShiyakusho from '../../assets/images/japan_shiyakusho_residence_1798617795526.jpg';
import imgNenkinDocs from '../../assets/images/japan_nenkin_docs_1798785679082.jpg';
import type { ArticleUpgradeMap } from './types';

export const BATCH_1_VISA_KERJA: ArticleUpgradeMap = {
  'art-japan-visas': {
    readMinutes: 11,
    sections: [
      {
        heading: '1. Peta Besar Jenis Visa Jepang buat WNI',
        body: [
          'Sebelum buru-buru beli tiket atau daftar LPK, langkah paling penting tuh ngerti dulu status tinggal (Zairyu Shikaku) apa yang beneran cocok sama tujuanmu. Kenapa? Karena jenis visa nentuin boleh kerja apa gak, durasi tinggal, bisa bawa keluarga atau gak, sampe jalur perpanjangan ke depannya.',
          'Di sistem Imigrasi Jepang (ISA), izin tinggal buat WNI umumnya terbagi ke empat jalur besar: kunjungan singkat/wisata, belajar, pelatihan/kerja terampil (Magang & SSW), serta tenaga profesional (Gijinkoku / Engineer). Masing-masing punya syarat dokumen dan konsekuensi hukum yang beda banget.',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Sebelum buru-buru beli tiket atau daftar LPK, langkah paling penting tuh ngerti dulu status tinggal (Zairyu Shikaku) apa yang beneran cocok sama tujuanmu. Kenapa? Karena jenis visa nentuin boleh kerja apa gak, durasi tinggal, bisa bawa keluarga atau gak, sampe jalur perpanjangan ke depannya.',
          },
          {
            type: 'paragraph',
            text: 'Di sistem Imigrasi Jepang (ISA), izin tinggal buat WNI umumnya terbagi ke empat jalur besar: kunjungan singkat/wisata, belajar, pelatihan/kerja terampil (Magang & SSW), serta tenaga profesional (Gijinkoku / Engineer). Masing-masing punya syarat dokumen dan konsekuensi hukum yang beda banget.',
          },
          {
            type: 'table',
            headers: ['Jenis Visa', 'Durasi Umum', 'Hak Kerja', 'Syarat Utama', 'Bawa Keluarga?'],
            rows: [
              ['Temporary Visitor (Wisata/e-Paspor)', '15–90 hari', 'Dilarang kerja', 'Paspor, tiket PP, itinerary, bukti dana', 'Bisa bareng sebagai turis'],
              ['Student (Ryugaku)', '6 bln – 2 thn+', 'Maks. 28 jam/minggu (izin khusus)', 'CoE dari sekolah/kampus, jaminan finansial', 'Umumnya mahasiswa S1/S2'],
              ['Magang (Ginou Jisshusei)', '1–3 thn (maks. 5 thn)', 'Hanya di perusahaan penerima', 'Lewat SO/IM Japan, kontrak pelatihan', 'Tidak bisa'],
              ['SSW 1 (Tokutei Ginou 1)', 'Maks. 5 thn total', 'Penuh waktu di 16 sektor resmi', 'JFT-Basic A2 / JLPT N4 + ujian skill', 'Tidak bisa'],
              ['SSW 2 (Tokutei Ginou 2)', 'Bisa diperpanjang terus', 'Penuh waktu + posisi leader', 'Lulus ujian SSW 2 & pengalaman kerja', 'Bisa'],
              ['Engineer/Specialist (Gijinkoku)', '1, 3, atau 5 thn', 'Kerja profesional sesuai ijazah', 'D3/S1 relevan + kontrak perusahaan Jepang', 'Bisa'],
            ],
          },
          {
            type: 'paragraph',
            text: 'Tujuannya kamu bandingin tabel di atas dari awal simpel: biar gak buang waktu ambil jalur yang ujungnya gak sesuai rencana. Misalnya kamu lulusan S1 tapi malah daftar jalur yang gak bisa bawa keluarga, atau sebaliknya pengen cepat berangkat tapi malah ngejar visa Engineer yang seleksinya butuh portofolio + JLPT N3/N2.',
          },
        ],
      },
      {
        heading: '2. Alur Kronologis dari Cari Sponsor sampai Stiker Visa di Paspor',
        body: [
          'Banyak pemula ngira ngurus visa kerja Jepang tuh cukup datang ke kedutaan bawa paspor. Padahal urutannya kebalik: hampir semua visa jangka panjang Jepang harus dimulai dari Jepang lewat dokumen bernama CoE (Certificate of Eligibility / 在留資格認定証明書).',
          'Step 1 — Dapet Sponsor & Kontrak (Naitei): Perusahaan Jepang, sekolah bahasa, atau kampus ngasih surat penerimaan resmi. Tanpa sponsor di Jepang, kamu gak bisa ngajuin CoE sendiri.',
          'Step 2 — Pengajuan CoE ke Imigrasi Jepang (1–3 bulan): Pihak sponsor yang daftarin berkasmu ke kantor Imigrasi regional di Jepang. Tujuannya biar pemerintah Jepang ngecek duluan apakah perusahaanmu sah, gajimu sesuai UMR Jepang (Saitei Chingin), dan kualifikasimu nyambung.',
          'Step 3 — CoE Terbit & Pengajuan Visa via VFS Global: Setelah CoE asli (atau e-CoE email resmi) sampai di tanganmu, barulah kamu serahin paspor + CoE + formulir visa + foto 4,5 × 4,5 cm ke VFS Global / Kedutaan Besar Jepang. Proses ini biasanya cuma makan sekitar 5–10 hari kerja.',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Banyak pemula ngira ngurus visa kerja Jepang tuh cukup datang ke kedutaan bawa paspor. Padahal urutannya kebalik: hampir semua visa jangka panjang Jepang harus dimulai dari Jepang lewat dokumen bernama CoE (Certificate of Eligibility / 在留資格認定証明書).',
          },
          {
            type: 'image',
            src: imgCoeDoc,
            alt: 'Ilustrasi dokumen resmi Imigrasi Jepang, paspor, dan formulir Certificate of Eligibility di meja kerja berlatar cakrawala Tokyo',
            caption: 'Dokumen CoE (在留資格認定証明書) yang diterbitin Imigrasi Jepang sebelum urus visa di Indonesia.',
            sourceLabel: 'Panduan Resmi CoE — Imigrasi Jepang (ISA)',
            sourceUrl: 'https://www.moj.go.jp/isa/applications/procedures/16-1.html?hl=en',
          },
          {
            type: 'bullets',
            items: [
              'Tahap 1 — Dapet sponsor & kontrak kerja/studi (Naitei): Wajib ada pihak di Jepang yang jadi penjamin. Tanpa ini, proses visa gak bisa jalan.',
              'Tahap 2 — Pengajuan CoE ke Imigrasi Jepang (estimasi 1–3 bulan): Sponsor ngirim kontrak, legalitas perusahaan, dan ijazah/sertifikat bahasamu buat verifikasi awal.',
              'Tahap 3 — Penerimaan CoE fisik atau e-CoE: Begitu CoE keluar, masa berlakunya cuma 3 bulan! Jadi jangan ditunda-tunda buat tukar jadi visa.',
              'Tahap 4 — Apply visa di VFS Global / Kedutaan Jepang (5–10 hari kerja): Bawa paspor aktif, CoE, formulir bertanda tangan, dan pas foto latar putih ukuran Jepang.',
              'Tahap 5 — Terbang & cetak Zairyu Card di bandara: Di bandara besar (Narita, Haneda, Kansai, Chubu), kartu izin tinggal langsung dicetak hari itu juga.',
            ],
          },
        ],
      },
      {
        heading: '3. Jebakan Umum & Checklist Biar Gak Ditolak',
        body: [
          'Penolakan visa atau CoE biasanya bukan karena nasib jelek, tapi karena hal sepele yang gak sinkron. Contoh paling sering: data tanggal lahir/ejaan nama beda satu huruf antara paspor dan ijazah, riwayat tinggal/kerja di formulir ada yang disembunyikan, atau masa berlaku CoE keburu lewat 3 bulan.',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Penolakan visa atau CoE biasanya bukan karena nasib jelek, tapi karena hal sepele yang gak sinkron. Contoh paling sering: data tanggal lahir/ejaan nama beda satu huruf antara paspor dan ijazah, riwayat tinggal/kerja di formulir ada yang disembunyikan, atau masa berlaku CoE keburu lewat 3 bulan.',
          },
          {
            type: 'bullets',
            items: [
              'Cocokkan ejaan nama lengkap, tempat lahir, dan tanggal lahir di paspor, KTP, akta, ijazah, serta sertifikat JFT/JLPT.',
              'Simpan salinan kontrak kerja & bukti komunikasi resmi dengan perusahaan sponsor.',
              'Kalau pernah magang di Jepang sebelumnya, wajib lampirkan dokumen penyelesaian (Hyoka Chosho / Jitco certificate) karena Imigrasi selalu ngecek arsip lama.',
              'Jangan pernah beli tiket pesawat non-refundable sebelum stiker visa beneran nempel di paspor.',
            ],
          },
        ],
      },
    ],
  },

  'art-migrant-jobs': {
    readMinutes: 10,
    sections: [
      {
        heading: '1. Kenapa Sektor Ini Paling Banyak Buka Lowongan buat WNI?',
        body: [
          'Lowongan pekerja migran di Jepang gak asal dibuka. Pemerintah Jepang ngelist sektor spesifik yang emang kekurangan tenaga lokal parah karena populasi menua dan anak muda Jepang cenderung milih kerja kantoran di kota besar.',
          'Buat kamu yang masuk lewat jalur Tokutei Ginou (SSW), sektor ini punya standar gaji minimal setara pekerja Jepang, aturan jam kerja jelas, plus akses asuransi kesehatan dan pensiun yang sama.',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Lowongan pekerja migran di Jepang gak asal dibuka. Pemerintah Jepang ngelist sektor spesifik yang emang kekurangan tenaga lokal parah karena populasi menua dan anak muda Jepang cenderung milih kerja kantoran di kota besar.',
          },
          {
            type: 'paragraph',
            text: 'Buat kamu yang masuk lewat jalur Tokutei Ginou (SSW), sektor ini punya standar gaji minimal setara pekerja Jepang, aturan jam kerja jelas, plus akses asuransi kesehatan dan pensiun yang sama.',
          },
          {
            type: 'table',
            headers: ['Sektor Populer', 'Gambaran Kerja Harian', 'Level Bahasa Ideal', 'Kisaran Gaji Kotor/Bln', 'Cocok Buat Kamu Kalo...'],
            rows: [
              ['Kaigo (Perawat Lansia)', 'Bantu makan, mandi, aktivitas harian & catatan lansia', 'N4/JFT + Kaigo JFT', '¥190.000–¥250.000', 'Sabar, suka ngobrol, cari jenjang SSW 2'],
              ['Pengolahan Makanan', 'Produksi bento, olahan daging, pengemasan & cek kualitas', 'N4 / JFT-Basic A2', '¥175.000–¥220.000', 'Suka kerja rapi, ritme stabil, indoor'],
              ['Pertanian & Peternakan', 'Panen sayur/buah, rumah kaca, perah susu, pakan', 'N4 / JFT-Basic A2', '¥170.000–¥215.000', 'Kuat fisik, nyaman di daerah asri & sepi'],
              ['Restoran (Gaishoku)', 'Masak di dapur, prep bahan, kasir & layanan tamu', 'N4–N3', '¥185.000–¥240.000', 'Cepat tanggap & tahan suasana jam sibuk'],
              ['Perhotelan (Shukuhaku)', 'Front desk, bersihin kamar, layanan sarapan', 'N3 (disarankan)', '¥190.000–¥250.000', 'Ramah, rapi & tertarik industri wisata'],
              ['Konstruksi & Manufaktur', 'Bekisting, las, perakitan mesin & operator pabrik', 'N4 / JFT-Basic A2', '¥200.000–¥280.000', 'Fokus teknis, kuat fisik & incar lembur'],
            ],
          },
        ],
      },
      {
        heading: '2. Cara Pilih Sektor Secara Realistis (Bukan Cuma Ikut Tren)',
        body: [
          'Banyak calon pekerja asal ikut temen pilih bidang pengolahan makanan atau konstruksi padahal gak cocok sama kondisi fisiknya. Padahal di Jepang kamu bakal teken kontrak minimal 1–3 tahun. Salah pilih sektor bikin gampang burnout.',
          'Pertimbangin 3 hal sebelum daftar ujian skill: (1) iklim lokasi kerja (Hokkaido dingin banget saat musim salju, Kyushu hangat lembab), (2) tipe kerja indoor vs outdoor, dan (3) peluang lanjut ke SSW 2 atau visa jangka panjang biar masa depanmu lebih aman.',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Banyak calon pekerja asal ikut temen pilih bidang pengolahan makanan atau konstruksi padahal gak cocok sama kondisi fisiknya. Padahal di Jepang kamu bakal teken kontrak minimal 1–3 tahun. Salah pilih sektor bikin gampang burnout.',
          },
          {
            type: 'bullets',
            items: [
              'Cek kondisi suhu kerja: Pabrik makanan tertentu suhunya 5–10°C seharian — pastiin badanmu tahan dingin.',
              'Hitung gaji bersih (tedori), bukan cuma kotor: Gaji ¥220.000 di Tokyo kadang sisa nabungnya lebih tipis dibanding ¥185.000 di prefektur daerah yang sewa apartemennya cuma ¥25.000.',
              'Perhatiin potensi SSW 2 & sertifikasi nasional: Bidang Kaigo punya jalur Kaigo Fukushishi (sertifikat perawat nasional) yang bisa bikin izin tinggal permanen makin terbuka lebar.',
            ],
          },
        ],
      },
      {
        heading: '3. Alur Seleksi dari Lulus Skill sampai Mulai Kerja',
        body: [
          'Abis kamu yakin milih satu sektor, langkah kronologisnya: (1) lulus bahasa JFT-Basic A2/JLPT N4, (2) lulus ujian skill sektor pilihan, (3) siapkan CV Rirekisho & dokumen medis, (4) ikuti wawancara (Mensetsu) bareng perusahaan Jepang, dan (5) tunggu penerbitan CoE sebelum berangkat.',
          'Kalau ada lowongan yang nawarin "berangkat minggu depan tanpa ujian skill dan tanpa bahasa", hampir bisa dipastikan itu bukan jalur kerja legal SSW — tahan diri dan cek ulang lewat portal resmi BP2MI atau Kemnaker.',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Abis kamu yakin milih satu sektor, langkah kronologisnya: (1) lulus bahasa JFT-Basic A2/JLPT N4, (2) lulus ujian skill sektor pilihan, (3) siapkan CV Rirekisho & dokumen medis, (4) ikuti wawancara (Mensetsu) bareng perusahaan Jepang, dan (5) tunggu penerbitan CoE sebelum berangkat.',
          },
          {
            type: 'paragraph',
            text: 'Kalau ada lowongan yang nawarin "berangkat minggu depan tanpa ujian skill dan tanpa bahasa", hampir bisa dipastikan itu bukan jalur kerja legal SSW — tahan diri dan cek ulang lewat portal resmi BP2MI atau Kemnaker.',
          },
        ],
      },
    ],
  },

  'art-claim-nenkin': {
    readMinutes: 10,
    sections: [
      {
        heading: '1. Apa Itu Nenkin & Berapa Persen yang Bisa Balik?',
        body: [
          'Selama kerja legal di Jepang, tiap bulan slip gajimu dipotong iuran pensiun (Kokumin Nenkin atau Kosei Nenkin). Kabar baiknya, buat warga negara asing yang pulang permanen ke Indonesia sebelum masa iuran 10 tahun, sebagian uang itu bisa kamu cairin lagi lewat skema Lump-sum Withdrawal Payment (Dattai Ichijikin / 脱退一時金).',
          'Proses pencairannya gak langsung masuk 100% sekaligus, tapi dibagi dua tahap karena ada potongan pajak penghasilan Jepang sebesar 20,42% di pencairan pertama. Pajak itu bisa kamu klaim balik lagi lewat perwakilan pajak di Jepang!',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Selama kerja legal di Jepang, tiap bulan slip gajimu dipotong iuran pensiun (Kokumin Nenkin atau Kosei Nenkin). Kabar baiknya, buat warga negara asing yang pulang permanen ke Indonesia sebelum masa iuran 10 tahun, sebagian uang itu bisa kamu cairin lagi lewat skema Lump-sum Withdrawal Payment (Dattai Ichijikin / 脱退一時金).',
          },
          {
            type: 'image',
            src: imgNenkinDocs,
            alt: 'Buku catatan pensiun biru ala Jepang, amplop dokumen resmi, paspor, kalkulator, dan pulpen di atas meja kayu',
            caption: 'Dokumen utama klaim Nenkin: buku biru Nenkin Techo (atau Kiso Nenkin Bango), paspor dengan cap keluar Jepang, dan rincian rekening bank.',
          },
          {
            type: 'table',
            headers: ['Tahap Klaim', 'Porsi Dana', 'Siapa yang Ngurus', 'Batas Waktu', 'Estimasi Cair'],
            rows: [
              ['Tahap 1 — Pokok Nenkin', '±79,58% dari total hak', 'Kamu sendiri kirim pos ke Japan Pension Service', 'Maks. 2 tahun setelah cabut alamat (Juminhyo)', '3–6 bulan'],
              ['Tahap 2 — Refund Pajak Nenkin', '±20,42% (sisa potongan pajak)', 'Wajib lewat Nozei Kanrinin (perwakilan pajak di Jepang)', 'Maks. 5 tahun sejak pembayaran pajak', '2–4 bulan setelah tahap 1'],
            ],
          },
          {
            type: 'paragraph',
            text: 'Catatan penting: hitungannya dihitung berdasarkan lama iuran (maksimal dihitung 60 bulan / 5 tahun sejak revisi aturan Jepang). Jadi kalau kamu udah kerja 3 tahun penuh lalu pulang, lumayan banget tuh nominalnya buat modal usaha atau tabungan.',
          },
        ],
      },
      {
        heading: '2. Checklist Kronologis Sebelum Pulang dari Jepang',
        body: [
          'Kunci klaim Nenkin lancar tuh dimulai SEBELUM pesawatmu lepas landas dari Jepang! Kalau kamu langsung terbang tanpa lapor cabut alamat di Shiyakusho, pengajuanmu bakal ditolak atau macet berbulan-bulan.',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              'H-14 sebelum pulang — Lapor Tenshutsu-todoke (pindah keluar Jepang) ke Shiyakusho/Kuyakusho tempat tinggalmu. Tujuannya biar datamu resmi tercatat pindah ke luar negeri.',
              'H-14 — Tunjuk Nozei Kanrinin (perwakilan pajak di Jepang) ke kantor pajak setempat kalau mau urus refund 20,42% tahap 2.',
              'H-7 — Pastikan buku biru Nenkin Techo (atau surat nomor Kiso Nenkin Bango) gak hilang. Foto & scan juga semuanya.',
              'Hari-H di Bandara Jepang — Pastiin petugas Imigrasi kasih stempel keluar di paspor (bukan cuma lewat gerbang otomatis tanpa cap!). Kalau lewat auto-gate, minta cap ke petugas di dekatnya biar bukti tanggal keluar Jepang valid.',
              'Setelah di Indonesia — Kirim berkas formulir klaim + kopi paspor + bukti rekening bank Indonesia (dengan kode SWIFT & stempel bank) pakai pos tercatat ke Japan Pension Service (Suginami, Tokyo).',
            ],
          },
        ],
      },
      {
        heading: '3. Hindari Kesalahan yang Bikin Pengajuan Mental',
        body: [
          'Hampir semua kasus Nenkin gagal tuh karena salah satu dari 3 hal ini: nama di rekening bank Indonesia gak sama persis sama di paspor, kamu masih pegang re-entry permit aktif pas kirim berkas, atau lupa minta surat konfirmasi bank berisi nama cabang + SWIFT code.',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Hampir semua kasus Nenkin gagal tuh karena salah satu dari 3 hal ini: nama di rekening bank Indonesia gak sama persis sama di paspor, kamu masih pegang re-entry permit aktif pas kirim berkas, atau lupa minta surat konfirmasi bank berisi nama cabang + SWIFT code.',
          },
          {
            type: 'paragraph',
            text: 'Tips aman: jangan tutup nomor rekening Jepang sebelum dapat kepastian, dan kalau pake jasa biro klaim pajak 20,42%, pastiin biayanya transparan (persentase wajar & ada tanda terima resmi).',
          },
        ],
      },
    ],
  },

  'art-remittance-tax': {
    readMinutes: 9,
    sections: [
      {
        heading: '1. Cara Kirim Uang dari Jepang ke Indonesia yang Aman & Murah',
        body: [
          'Kalau masih kirim uang pakai transfer bank konvensional di teller, kamu bisa kena biaya admin ¥4.000–¥7.000 per transaksi plus kurs yang kurang bagus. Di era sekarang, pekerja migran hampir semua pindah ke layanan remitansi resmi berlisensi FSA Jepang.',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Kalau masih kirim uang pakai transfer bank konvensional di teller, kamu bisa kena biaya admin ¥4.000–¥7.000 per transaksi plus kurs yang kurang bagus. Di era sekarang, pekerja migran hampir semua pindah ke layanan remitansi resmi berlisensi FSA Jepang.',
          },
          {
            type: 'table',
            headers: ['Metode Pengiriman', 'Biaya Admin Umum', 'Kurs & Kecepatan', 'Cocok Buat'],
            rows: [
              ['Wise', 'Persentase kecil & transparan', 'Kurs tengah pasar, hitungan jam–1 hari kerja', 'Kirim rutin nominal kecil–sedang'],
              ['Kyodai / DCOM / Smiles', 'Flat rendah (±¥500–¥1.500)', 'CS Bahasa Indonesia, setor via ATM Lawson/Yucho', 'Yang nyaman setor tunai di konbini'],
              ['Transfer Bank (Swift)', 'Tinggi (±¥4.000–¥7.000+)', 'Spread bank lebih lebar, 2–5 hari kerja', 'Nominal sangat besar untuk properti/bisnis'],
            ],
          },
          {
            type: 'paragraph',
            text: 'Syarat daftar semua layanan resmi di Jepang pasti minta verifikasi My Number Card (atau Juminhyo ber-My Number) + Zairyu Card. Tujuannya sesuai aturan anti-pencucian uang Jepang. Jangan pernah titip kirim lewat akun ilegal/calo WA yang nawarin kurs aneh — risiko rekening dibekukan dan uang hilang gede banget.',
          },
        ],
      },
      {
        heading: '2. Memahami Nenmatsu Chosei & Potongan Tanggungan (Fuyo Kojo)',
        body: [
          'Tiap akhir tahun (November–Desember), bagian HR perusahaan Jepang bakal bagikan formulir pajak tahunan bernama Nenmatsu Chosei (年末調整). Ini momen penting banget buat ngitung ulang apakah pajak penghasilan (Shotokuzei) yang dipotong tiap bulan udah pas atau kebanyakan.',
          'Kalau kamu rutin kirim uang ke orang tua/keluarga di Indonesia lewat jalur remitansi resmi atas namamu sendiri, simpan bukti transfernya (Soukin Shomeisho)! Di banyak kasus sesuai syarat usia & penghasilan tanggungan, kamu bisa masukin mereka sebagai Fuyo (tanggungan keluarga) sehingga pajakmu jauh lebih ringan dan dapat kembalian (Kanpu).',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Tiap akhir tahun (November–Desember), bagian HR perusahaan Jepang bakal bagikan formulir pajak tahunan bernama Nenmatsu Chosei (年末調整). Ini momen penting banget buat ngitung ulang apakah pajak penghasilan (Shotokuzei) yang dipotong tiap bulan udah pas atau kebanyakan.',
          },
          {
            type: 'bullets',
            items: [
              'Kirim atas nama penerima masing-masing (misal rekening ibu sendiri, bukan satu rekening borongan buat semua) biar bukti remitansi valid di mata kantor pajak.',
              'Catat aturan batas minimum pengiriman tahunan buat tanggungan usia 30–69 tahun sesuai regulasi pajak Jepang terbaru.',
              'Simpan slip Gensen Choshuhyo (bukti potong pajak tahunan) yang dikasih perusahaan tiap Januari — dokumen ini wajib buat urus visa, perpanjang kontrak, sampe klaim pajak!',
            ],
          },
        ],
      },
    ],
  },

  'art-first-30-days': {
    readMinutes: 10,
    sections: [
      {
        heading: '1. Hari 1–3: Dokumen Wajib di Bandara & Urusan Alamat',
        body: [
          'Sebulan pertama di Jepang tuh fase paling sibuk karena semua urusan saling ngunci kayak rantai domino: gak bisa buka rekening bank tanpa nomor HP & alamat di Zairyu Card, gak bisa langganan internet tanpa rekening bank, gak bisa klaim asuransi tanpa lapor alamat.',
          'Makanya urutannya harus kronologis biar gak bolak-balik kantor kota!',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Sebulan pertama di Jepang tuh fase paling sibuk karena semua urusan saling ngunci kayak rantai domino: gak bisa buka rekening bank tanpa nomor HP & alamat di Zairyu Card, gak bisa langganan internet tanpa rekening bank, gak bisa klaim asuransi tanpa lapor alamat.',
          },
          {
            type: 'image',
            src: imgShiyakusho,
            alt: 'Loket layanan warga Shiyakusho di Jepang dengan formulir pendaftaran alamat dan kartu izin tinggal Zairyu Card',
            caption: 'Loket layanan kota (Shiyakusho/Kuyakusho) tempat daftarin alamat di belakang Zairyu Card dan cetak Juminhyo.',
            sourceLabel: 'Portal Panduan Tinggal Resmi — ISA Jepang',
            sourceUrl: 'https://www.moj.go.jp/isa/support/portal/index.html',
          },
          {
            type: 'table',
            headers: ['Rentang Waktu', 'Yang Wajib Diberesin', 'Tujuannya Apa'],
            rows: [
              ['Hari 1 (Bandara)', 'Terima Zairyu Card & aktifkan eSIM/roaming sementara', 'Identitas sah tinggal + komunikasi darurat'],
              ['Hari 2–14 (Shiyakusho)', 'Daftar alamat (Tennyu-todoke), cetak Juminhyo, daftar asuransi & My Number', 'Wajib hukum 14 hari + syarat buka bank/HP'],
              ['Minggu 2', 'Bikin Hanko (stempel nama katakana) & daftar nomor HP Jepang', 'Diperlukan kontrak apartemen, bank & HR'],
              ['Minggu 2–3', 'Buka rekening bank (Yucho / megabank) buat terima gaji', 'HR perusahaan butuh nomor rekening secepatnya'],
              ['Minggu 3–4', 'Daftar listrik, air, gas (buka katup gas butuh janjian teknisi)', 'Kebutuhan harian apato langsung aktif'],
            ],
          },
        ],
      },
      {
        heading: '2. Hal Kecil yang Sering Dilupain Pendatang Baru',
        body: [
          'Selain urusan dokumen, ada 3 kebiasaan awal yang bakal bikin hidupmu jauh lebih tenang selama tinggal di Jepang.',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              'Cek jadwal buang sampah di lobi apartemen & beli kantong sampah resmi kota setempat (bisa beda warna tiap daerah).',
              'Beli kartu IC (Suica / Pasmo / ICOCA) atau aktifkan di HP biar naik kereta, bus, dan bayar konbini gak ribet cari koin receh.',
              'Simpan foto Zairyu Card, paspor, nomor My Number, dan kartu asuransi di cloud pribadi — tapi JANGAN asal kirim foto My Number ke grup medsos!',
              'Kenali lokasi apotek, klinik umum terdekat, dan tempat evakuasi gempa (Hinanjo) di radius 1 km dari rumahmu.',
            ],
          },
        ],
      },
    ],
  },

  'art-magang-jepang': {
    readMinutes: 9,
    sections: [
      {
        heading: '1. Konsep Asli Ginou Jisshusei (Magang Teknis Jepang)',
        body: [
          'Ginou Jisshusei (技能実習生) secara resmi adalah program pelatihan kerja 1–3 tahun (bisa diperpanjang sampai 5 tahun di bidang tertentu) untuk transfer keterampilan industri dari Jepang ke negara berkembang, termasuk Indonesia.',
          'Karena statusnya pelatihan kerja berjangka, peserta gak bisa bebas pindah perusahaan sesuka hati seperti pekerja SSW. Inilah perbedaan paling krusial yang wajib kamu pahami dari awal sebelum tanda tangan kontrak.',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Ginou Jisshusei (技能実習生) secara resmi adalah program pelatihan kerja 1–3 tahun (bisa diperpanjang sampai 5 tahun di bidang tertentu) untuk transfer keterampilan industri dari Jepang ke negara berkembang, termasuk Indonesia.',
          },
          {
            type: 'table',
            headers: ['Aspek', 'Magang (Ginou Jisshusei)', 'Kerja Terampil (SSW / Tokutei Ginou)'],
            rows: [
              ['Tujuan resmi', 'Pelatihan transfer skill & balik ke negara asal', 'Menutup kekurangan tenaga kerja resmi'],
              ['Pindah perusahaan', 'Tidak bebas (kecuali kasus khusus)', 'Boleh pindah dalam sektor yang sama'],
              ['Syarat bahasa awal', 'Umumnya dilatih dari 0 di LPK (target N5/N4)', 'Wajib lulus JFT-Basic A2 / JLPT N4 dulu'],
              ['Ujian skill awal', 'Gak wajib sebelum masuk LPK', 'Wajib lulus ujian skill sebelum apply visa'],
              ['Biaya & proses', 'Terstruktur lewat IM Japan / SO Swasta', 'Bisa lewat agency resmi atau mandiri'],
              ['Peluang lanjut', 'Bisa konversi ke SSW 1 setelah selesai 3 thn', 'Bisa lanjut SSW 2 & tinggal jangka panjang'],
            ],
          },
        ],
      },
      {
        heading: '2. Mana yang Lebih Cocok buat Kondisimu?',
        body: [
          'Magang cocok banget kalau kamu beneran mulai dari nol bahasa Jepang, belum punya tabungan buat belajar/ujian sendiri, dan pengen jalur yang lebih terarah dari asrama LPK sampai dijemput perusahaan di Jepang. Kekurangannya: butuh disiplin asrama berbulan-bulan dan fleksibilitas pindah kerjanya terbatas.',
          'Sebaliknya, kalau kamu bisa belajar bahasa mandiri, mau langsung pegang kendali pilihan kota/perusahaan, dan udah punya skill dasar di bidang yang dicari, jalur SSW biasanya lebih bebas dan menawarkan gaji bersih yang rata-rata lebih kompetitif.',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Magang cocok banget kalau kamu beneran mulai dari nol bahasa Jepang, belum punya tabungan buat belajar/ujian sendiri, dan pengen jalur yang lebih terarah dari asrama LPK sampai dijemput perusahaan di Jepang. Kekurangannya: butuh disiplin asrama berbulan-bulan dan fleksibilitas pindah kerjanya terbatas.',
          },
          {
            type: 'paragraph',
            text: 'Sebaliknya, kalau kamu bisa belajar bahasa mandiri, mau langsung pegang kendali pilihan kota/perusahaan, dan udah punya skill dasar di bidang yang dicari, jalur SSW biasanya lebih bebas dan menawarkan gaji bersih yang rata-rata lebih kompetitif.',
          },
          {
            type: 'paragraph',
            text: 'Update penting juga: Jepang udah resmi ngerencanain transisi bertahap dari sistem Magang lama ke sistem baru bernama Ikusei Shuro (育成就労) yang lebih fleksibel buat pindah kerja setelah masa minimal 1–2 tahun. Jadi selalu cek regulasi terbaru Kemnaker & Imigrasi Jepang pas kamu mau daftar.',
          },
        ],
      },
    ],
  },

  'art-apa-itu-lpk': {
    readMinutes: 9,
    sections: [
      {
        heading: '1. Bedanya LPK Biasa, LPK SO, dan TSK/Kumiai',
        body: [
          'Banyak orang nyamain semua lembaga bahasa Jepang sebagai "LPK yang bisa berangkatkan". Padahal secara hukum di Indonesia ada perbedaan besar antara LPK pelatihan biasa dengan SO (Sending Organization) yang beneran punya izin kirim peserta ke Jepang.',
        ],
        blocks: [
          {
            type: 'table',
            headers: ['Istilah', 'Peran Sebenarnya', 'Boleh Berangkatin Magang?'],
            rows: [
              ['LPK Pelatihan Biasa', 'Tempat kursus bahasa Jepang, budaya & persiapan mental', 'Tidak boleh kirim langsung'],
              ['SO (Sending Organization)', 'LPK berizin resmi Kemnaker buat memproses & mengirim peserta magang', 'Ya, resmi'],
              ['P3MI', 'Perusahaan penempatan pekerja migran (untuk jalur SSW/visa kerja)', 'Ya, khusus jalur kerja/SSW'],
              ['Kumiai (Supervising Org.)', 'Lembaga pengawas di Jepang yang menerima & memantau peserta magang', 'Mitra penerima di Jepang'],
            ],
          },
          {
            type: 'paragraph',
            text: 'Kenapa ini penting? Karena kalau kamu daftar di LPK yang gak punya izin SO tapi ngakunya bisa langsung berangkatkan magang, ujungnya berkasmu bakal dilempar ke pihak ketiga — biaya membengkak dan tanggung jawab jadi gak jelas.',
          },
        ],
      },
      {
        heading: '2. Checklist 6 Poin Sebelum Bayar DP ke LPK/SO',
        body: [
          'Sebelum tanda tangan kontrak atau transfer biaya pendidikan, luangkan 15 menit buat ngecek keenam poin wajib ini. Tujuannya sederhana: biar duit dan waktumu aman 100%.',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              'Cek nomor izin resmi SO/P3MI langsung di portal resmi Kemnaker / BP2MI (jangan cuma percaya foto piagam di Instagram).',
              'Minta rincian tertulis semua komponen biaya: biaya pendidikan LPK, MCU, paspor, visa, tiket, hingga aturan dana talangan & cicilan.',
              'Pastikan gak ada penahanan ijazah asli atau KTP asli tanpa dasar hukum dan tanda terima resmi yang jelas.',
              'Tanya track record keberangkatan nyata 1–2 tahun terakhir — kalau bisa ngobrol langsung sama alumni yang udah kerja di Jepang.',
              'Baca klausul refund: apa yang terjadi kalau kamu mundur karena sakit atau gagal wawancara (Mensetsu) beberapa kali?',
              'Pastikan jadwal pelajaran jelas: bahasa Jepang minimal setara N4/JFT, latihan fisik/etika, serta simulasi wawancara perusahaan.',
            ],
          },
        ],
      },
    ],
  },

  'art-hou-ren-so': {
    readMinutes: 8,
    sections: [
      {
        heading: '1. Kenapa Hou-Ren-So Itu "Nyawa" di Tempat Kerja Jepang?',
        body: [
          'Di tempat kerja Jepang, kemampuan bahasa N3 pun kadang kalah penting sama satu kebiasaan sederhana: Hou-Ren-So (報連相). Banyak orang asing kaget dimarahin bukan karena kerjaannya jelek, tapi karena masalah udah gede baru ngomong.',
        ],
        blocks: [
          {
            type: 'table',
            headers: ['Komponen', 'Arti & Waktu Pakai', 'Contoh Kalimat Praktis'],
            rows: [
              ['Houkoku (報告)', 'Lapor progres atau hasil kerja (termasuk kalau ada salah!)', '「作業が終わりました。確認お願いします。」'],
              ['Renraku (連絡)', 'Infoin fakta penting tepat waktu tanpa opini berlebih', '「電車が遅れていて、5分遅れます。」'],
              ['Soudan (相談)', 'Minta saran atau diskusi sebelum ambil keputusan berisiko', '「この件について少しご相談よろしいでしょうか。」'],
            ],
          },
          {
            type: 'paragraph',
            text: 'Prinsip utamanya: berita buruk harus dilapor PALING CEPAT (Warui koto hodo hayaku). Di budaya Jepang, jujur ngaku salah di menit pertama jauh lebih dihargai daripada diem-diem nutupin sampe bikin seluruh lini produksi telat.',
          },
        ],
      },
      {
        heading: '2. Etika Waktu & Detail Kecil yang Langsung Bikin Kamu Dipercaya',
        body: [
          'Selain Hou-Ren-So, orang Jepang nge-nilai profesionalisme dari konsistensi kecil tiap hari.',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              'Aturan 5-menit lebih awal (5-fun mae koudou): Udah siap pakai seragam & pegang catatan 5 menit sebelum shift/meeting mulai, bukan baru masuk gerbang pas bel bunyi.',
              'Selalu bawa buku catatan kecil (memo): Pas diajarin senpai, catat biar gak nanya hal sama 3 kali berturut-turut.',
              'Metode "Ketsuron kara" (mulai dari kesimpulan): Saat lapor ke atasan, langsung sebut inti masalah/hasil dulu baru rincian alasannya.',
            ],
          },
        ],
      },
    ],
  },

  'art-fakta-unik-pekerjaan': {
    readMinutes: 8,
    sections: [
      {
        heading: '1. Otsukaresama Desu & Ritual Komunikasi Kantor',
        body: [
          'Kalau baru hari pertama kerja di Jepang, kamu bakal denger kata お疲れ様です (Otsukaresama desu) puluhan kali sehari — pas pagi papasan di lorong, abis meeting, sampe pas mau pulang. Kata ini bukan cuma "makasih", tapi bentuk rasa hormat karena kalian sama-sama udah berjuang hari itu.',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Kalau baru hari pertama kerja di Jepang, kamu bakal denger kata お疲れ様です (Otsukaresama desu) puluhan kali sehari — pas pagi papasan di lorong, abis meeting, sampe pas mau pulang. Kata ini bukan cuma "makasih", tapi bentuk rasa hormat karena kalian sama-sama udah berjuang hari itu.',
          },
          {
            type: 'bullets',
            items: [
              'Meishi Kokan (tukar kartu nama): Dipegang dua tangan, teks menghadap lawan, dibaca sebentar dengan sopan, lalu ditaruh rapi di atas meja sesuai posisi duduk — jangan langsung dikantongin ke saku belakang!',
              'Osaki ni shitsurei shimasu: Kalimat wajib pas kamu pulang duluan sebelum rekan lain selesai.',
              'Chourei (briefing pagi): Banyak pabrik, toko, sampai kantor korporat ngadain kumpul 5–10 menit tiap pagi buat ngecek target hari itu, keselamatan kerja, dan info perubahan shift.',
            ],
          },
        ],
      },
      {
        heading: '2. Tradisi Unik yang Jarang Ada di Negara Lain',
        body: [
          'Budaya kerja Jepang juga punya sisi unik yang kadang bikin orang Indonesia senyum-senyum sendiri pas pertama kali ngalamin.',
        ],
        blocks: [
          {
            type: 'table',
            headers: ['Kebiasaan', 'Makna & Tujuannya'],
            rows: [
              ['Shime-kiri & Hanko', 'Stempel nama masih dipakai buat tanda persetujuan dokumen resmi di banyak perusahaan tradisional'],
              ['Yoshi! (Tunjuk & sebut)', 'Pekerja kereta & pabrik nunjuk meteran/rel sambil ngucap keras buat ngurangin human error sampai puluhan persen'],
              ['Nomikai (Kumpul minum)', 'Acara makan bareng tim di luar jam kantor buat cairin suasana yang biasanya kaku di siang hari'],
              ['Inemuri (Tertidur sejenak)', 'Kadang dianggap tanda kelelahan karena kerja keras — meski di perusahaan modern tetap lebih aman istirahat di ruang break'],
            ],
          },
        ],
      },
    ],
  },

  'art-10-tanda-cocok-kerja-jepang': {
    readMinutes: 9,
    sections: [
      {
        heading: '1. Cek Dulu Karakter & Mentalmu (Nomor 1–5)',
        body: [
          'Kerja di Jepang gak cuma soal pinter bahasa, tapi soal cocok atau gak sama ritme hidupnya. Coba baca 10 tanda di bawah dengan jujur!',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              '1. Kamu gak gampang tersinggung kalau dikoreksi hal kecil — di Jepang detail kayak arah lipat kardus atau jam laporan beneran diperhatiin.',
              '2. Kamu tipe yang suka jadwal pasti & aturan jelas — gak suka sistem yang "liat nanti aja deh".',
              '3. Kamu nyaman kerja sambil berdiri/gerak aktif (khususnya di awal jalur SSW/Magang) tanpa banyak ngeluh.',
              '4. Kamu bisa disiplin bangun pagi bahkan pas suhu luar 2°C di musim dingin.',
              '5. Kamu mau belajar dari nol meskipun di Indonesia udah punya pengalaman atau gelar.',
            ],
          },
        ],
      },
      {
        heading: '2. Cek Adaptasi Sosial & Finansialmu (Nomor 6–10)',
        body: [
          'Lima tanda berikutnya biasanya jadi penentu apakah seseorang betah bertahan 3–5 tahun atau malah minta pulang di bulan ke-4.',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              '6. Kamu tahan hidup tenang/sepi — di prefektur daerah, jam 8 malam toko banyak tutup dan hiburan jauh dari keramaian.',
              '7. Kamu terbiasa nyimpen/nabung dulu baru jajan, gak gampang kalap pas lihat barang lucu di Don Quijote.',
              '8. Kamu gak malu nanya kalau belum paham (daripada nebak-nebak terus malah bikin kesalahan fatal).',
              '9. Kamu punya tujuan jelas di kepala — entah lunasin utang keluarga, beli rumah, buka usaha, atau ngejar jenjang karier internasional!',
              '10. Kamu tetap mau belajar bahasa Jepang dikit-dikit tiap minggu bahkan setelah kerjaan di Jepang udah stabil.',
            ],
          },
          {
            type: 'paragraph',
            text: 'Kalau minimal 7 dari 10 poin tadi "kamu banget", gas aja persiapin dari sekarang — peluangmu buat betah dan sukses di Jepang gede banget!',
          },
        ],
      },
    ],
  },

  'art-jepang-butuh-pekerja-asing': {
    readMinutes: 9,
    sections: [
      {
        heading: '1. Krisis Demografi Nyata: Shoushi-Koureika',
        body: [
          'Kenapa sih Jepang yang dulu terkenal super ketat soal imigrasi sekarang aktif banget buka keran pekerja asing dari Indonesia, Vietnam, Filipina, sampai Nepal? Jawabannya ada di satu istilah: Shoushi-Koureika (少子高齢化) — angka kelahiran makin turun, sementara jumlah penduduk lansia melonjak tinggi.',
          'Saat jutaan generasi pekerja senior pensiun tiap tahun, jumlah anak muda Jepang yang masuk dunia kerja jauh gak cukup buat nutupin kekosongan itu. Akibatnya banyak pabrik, kebun sayur, hotel, restoran, dan panti jompo terpaksa ngurangin jam operasional bahkan tutup karena gak ada staf.',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Kenapa sih Jepang yang dulu terkenal super ketat soal imigrasi sekarang aktif banget buka keran pekerja asing dari Indonesia, Vietnam, Filipina, sampai Nepal? Jawabannya ada di satu istilah: Shoushi-Koureika (少子高齢化) — angka kelahiran makin turun, sementara jumlah penduduk lansia melonjak tinggi.',
          },
          {
            type: 'table',
            headers: ['Faktor Pendorong', 'Dampak di Lapangan'],
            rows: [
              ['Angka kelahiran rendah', 'Populasi usia produktif (15–64 thn) menyusut tiap tahun'],
              ['Persentase lansia tinggi', 'Kebutuhan perawat lansia (Kaigo) meledak'],
              ['Pergeseran minat anak muda', 'Generasi muda Jepang lebih milih kerja digital/kantor dibanding pabrik atau pertanian'],
              ['Ekonomi daerah sepi', 'Prefektur non-Tokyo sangat bergantung ke tenaga kerja asing buat jaga bisnis lokal'],
            ],
          },
        ],
      },
      {
        heading: '2. Peluang Besar buat Indonesia (dan Kenapa Harus Tetap Realistis)',
        body: [
          'Pemerintah Jepang resmi meluncurkan visa Tokutei Ginou (SSW) sejak 2019 lalu memperluas sektornya jadi 16 bidang. Selain gaji dan perlindungan hukum yang lebih jelas dibanding sistem lama, pekerja asing juga makin dianggap mitra penting buat masa depan ekonomi Jepang.',
          'Tapi inget: "butuh banyak" bukan berarti "tanpa syarat". Perusahaan Jepang tetap nyari orang yang sopan, disiplin, sehat jasmani, dan sanggup komunikasi dasar dalam bahasa Jepang.',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Pemerintah Jepang resmi meluncurkan visa Tokutei Ginou (SSW) sejak 2019 lalu memperluas sektornya jadi 16 bidang. Selain gaji dan perlindungan hukum yang lebih jelas dibanding sistem lama, pekerja asing juga makin dianggap mitra penting buat masa depan ekonomi Jepang.',
          },
          {
            type: 'paragraph',
            text: 'Tapi inget: "butuh banyak" bukan berarti "tanpa syarat". Perusahaan Jepang tetap nyari orang yang sopan, disiplin, sehat jasmani, dan sanggup komunikasi dasar dalam bahasa Jepang.',
          },
        ],
      },
    ],
  },

  'art-5-alasan-pekerja-asing-disukai': {
    readMinutes: 8,
    sections: [
      {
        heading: '1. Keunggulan Pekerja Indonesia di Mata Perusahaan Jepang',
        body: [
          'Banyak manajer perusahaan di Jepang bilang mereka puas banget kerja bareng tenaga kerja dari Indonesia. Bukan cuma karena tenaga, tapi karena karakter harian yang langsung nyambung sama budaya setempat.',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              '1. Ramah & sabar (apalagi di sektor Kaigo dan perhotelan) — banyak lansia Jepang seneng banget dirawat perawat Indonesia yang murah senyum.',
              '2. Cepat adaptasi & gak gengsi belajar hal baru — pas diajarin prosedur kerja dari awal, banyak pekerja Indonesia langsung ngikutin dengan tekun.',
              '3. Komitmen kerja & tahan banting — motivasi ngangkat ekonomi keluarga bikin tingkat kedisiplinan hadir (absensi) tinggi banget.',
              '4. Jago kerja tim — terbiasa sama budaya gotong royong bikin enak diajak koordinasi lintas shift.',
              '5. Gampang akrab sama sopan santun Jepang — nilai saling menghormati orang yang lebih tua udah tertanam sejak di Indonesia.',
            ],
          },
        ],
      },
      {
        heading: '2. Cara Bikin Nilaimu Makin Tinggi Setelah Sampai di Sana',
        body: [
          'Keunggulan karakter di atas bakal makin mahal harganya kalau kamu gabungin sama dua hal: kemampuan bahasa Jepang naik level (dari N4 ke N3/N2) dan kebiasaan komunikasi aktif (Hou-Ren-So). Banyak alumni WNI yang awalnya cuma staf biasa diangkat jadi leader tim atau interpreter perusahaan dalam 2–3 tahun karena kombinasi itu.',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Keunggulan karakter di atas bakal makin mahal harganya kalau kamu gabungin sama dua hal: kemampuan bahasa Jepang naik level (dari N4 ke N3/N2) dan kebiasaan komunikasi aktif (Hou-Ren-So). Banyak alumni WNI yang awalnya cuma staf biasa diangkat jadi leader tim atau interpreter perusahaan dalam 2–3 tahun karena kombinasi itu.',
          },
        ],
      },
    ],
  },
};
