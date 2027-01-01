import imgApatoInterior from '../../assets/images/japan_apato_interior_1798785679766.jpg';
import imgBankPassbook from '../../assets/images/japan_bank_passbook_1798785677007.jpg';
import imgGarbageSorting from '../../assets/images/garbage_sorting_japan_1798785676946.jpg';
import imgRecycleDaiso from '../../assets/images/japan_recycle_daiso_shop_1798617795503.jpg';
import type { ArticleUpgradeMap } from './types';

export const BATCH_3_KEHIDUPAN: ArticleUpgradeMap = {
  'art-cost-of-living': {
    readMinutes: 10,
    sections: [
      {
        heading: '1. Simulasi Biaya Hidup Bulanan: Tokyo vs Daerah',
        body: [
          'Ngomongin gaji Jepang tuh gak bisa dipisah dari biaya hidup kotanya. Gaji ¥220.000 di Tokyo terasa jauh beda sama ¥185.000 di prefektur daerah karena biaya sewa apartemen bisa selisih hampir dua kali lipat!',
        ],
        blocks: [
          {
            type: 'table',
            headers: ['Pos Pengeluaran', 'Tokyo / Osaka (Kota Besar)', 'Prefektur Daerah / Suburb'],
            rows: [
              ['Sewa Apato (1R/1K)', '¥55.000 – ¥85.000', '¥25.000 – ¥45.000 (sering ada subsidi perusahaan)'],
              ['Makan (Masak sendiri)', '¥25.000 – ¥35.000', '¥20.000 – ¥30.000'],
              ['Listrik, Gas, Air', '¥8.000 – ¥14.000', '¥7.000 – ¥12.000'],
              ['HP / SIM murah & WiFi', '¥3.500 – ¥6.000', '¥3.500 – ¥6.000'],
              ['Transportasi harian', '¥5.000 – ¥10.000 (sering dicover kantor)', 'Sepeda / bus lokal ¥2.000 – ¥6.000'],
              ['Jajan & kebutuhan pribadi', '¥10.000 – ¥20.000', '¥8.000 – ¥15.000'],
              ['Estimasi Total / Bulan', '¥106.500 – ¥170.000', '¥65.500 – ¥114.000'],
            ],
          },
          {
            type: 'paragraph',
            text: 'Ingat juga soal potongan wajib dari gaji kotor (Gakumen): asuransi kesehatan, pensiun (Nenkin), asuransi kerja, dan pajak penghasilan biasanya makan sekitar 15–20%. Baru sisanya (Tedori / gaji bersih) yang beneran masuk rekeningmu buat hidup dan nabung.',
          },
        ],
      },
      {
        heading: '2. Strategi Bagi Gaji Bersih Biar Nabung Jalan Terus',
        body: [
          'Biar gak kaget di akhir bulan, banyak pekerja Indonesia di Jepang pakai rumus simpel begitu gajian tanggal 25:',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              'Langsung sisihkan target tabungan / kirim keluarga di hari gajian (misal ¥40.000–¥70.000) ke rekening terpisah sebelum kepake belanja.',
              'Tentukan jatah makan mingguan tunai/e-money (misal ¥7.000/minggu) biar gampang ngerem kalau mulai boros.',
              'Siapkan dana darurat lokal minimal 2–3 bulan biaya hidup buat jaga-jaga sakit, pindahan, atau musim dingin pas tagihan pemanas/gas naik.',
            ],
          },
        ],
      },
    ],
  },

  'art-frugal-living': {
    readMinutes: 9,
    sections: [
      {
        heading: '1. Kebiasaan Hemat yang Bikin Nabung Nambah ¥20.000–¥40.000/Bln',
        body: [
          'Hidup hemat di Jepang tuh bukan berarti makan nasi garam tiap hari. Karena sistem ritel di Jepang punya jam diskon super teratur, kamu tetap bisa makan enak bergizi dengan biaya jauh lebih murah dari makan di luar.',
        ],
        blocks: [
          {
            type: 'table',
            headers: ['Kebiasaan', 'Cara Mainnya', 'Estimasi Hemat/Bln'],
            rows: [
              ['Berburu stiker Hanbai/Hangaku', 'Datang ke supermarket lokal jam 19.30–21.00 buat diskon 20%–50% bento & lauk', '¥8.000 – ¥15.000'],
              ['Masak sendiri (Jisui)', 'Beli bahan partai di Gyomu Super, OK Store, atau Donki & meal prep 3 hari', '¥10.000 – ¥20.000'],
              ['Pakai MVNO (SIM hemat)', 'Pilih povo, IIJmio, atau Rakuten Mobile daripada carrier besar', '¥4.000 – ¥6.000'],
              ['Bawa botol minum & bento', 'Hindari jajan minuman vending machine ¥160 tiap hari', '¥4.000 – ¥6.000'],
              ['AC mode hemat musim dingin', 'Set suhu wajar (20°C), pakai selimut tebal/kotatsu & tirai penahan angin', '¥3.000 – ¥6.000'],
            ],
          },
        ],
      },
      {
        heading: '2. Hal yang Sebaiknya Tetap Jangan Dipangkas Ekstrem',
        body: [
          'Hemat boleh, tapi jangan sampai bikin kesehatan ambruk (ujungnya biaya klinik/izin kerja jauh lebih mahal!). Tetap jaga porsi sayur/protein, tidur cukup, dan sesekali kasih self-reward kecil biar mental tetap sehat selama merantau.',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Hemat boleh, tapi jangan sampai bikin kesehatan ambruk (ujungnya biaya klinik/izin kerja jauh lebih mahal!). Tetap jaga porsi sayur/protein, tidur cukup, dan sesekali kasih self-reward kecil biar mental tetap sehat selama merantau.',
          },
        ],
      },
    ],
  },

  'art-rent-apato': {
    readMinutes: 10,
    sections: [
      {
        heading: '1. Kenali Struktur Apartemen & Istilah Biaya Awal',
        body: [
          'Sewa apartemen (Apato) di Jepang terkenal mahal di bulan pertama karena ada beberapa biaya awal sekaligus (Shoki Hiyo). Sebelum tanda tangan kontrak, wajib ngerti arti tiap istilahnya biar gak kaget pas lihat tagihan awal bisa 3–5× harga sewa bulanan!',
        ],
        blocks: [
          {
            type: 'image',
            src: imgApatoInterior,
            alt: 'Interior apartemen studio 1K Jepang yang rapi dengan lantai kayu cerah, dapur mini di lorong, pintu balkon kaca, dan meja kerja kecil',
            caption: 'Contoh tata ruang apartemen 1K standar di Jepang: dapur mini di area masuk (genkan) dan ruang tidur utama yang kompak.',
          },
          {
            type: 'table',
            headers: ['Istilah', 'Arti Singkat', 'Balik Pas Pindah?'],
            rows: [
              ['Yachin (家賃)', 'Harga sewa bulanan pokok', 'Tidak'],
              ['Kanrihi / Kyouekihi', 'Biaya perawatan gedung bulanan', 'Tidak'],
              ['Shikikin (敷金)', 'Uang jaminan kerusakan', 'Ya (dikurangi biaya bersihin)'],
              ['Reikin (礼金)', 'Uang terima kasih ke pemilik', 'Tidak (hangus)'],
              ['Chukai Tesuryo', 'Fee agen properti (biasanya 0,5–1 bln sewa + pajak)', 'Tidak'],
              ['Hosho-gaisha', 'Biaya perusahaan penjamin (pengganti penjamin lokal)', 'Tidak'],
            ],
          },
        ],
      },
      {
        heading: '2. Alur Kronologis Sewa Apato dari Cari Unit sampai Pegang Kunci',
        body: [
          'Proses nyewa di Jepang rata-rata makan waktu 2–4 minggu dari survei sampai masuk kamar.',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              'Step 1 — Survei & cek jarak jalan kaki ke stasiun/tempat kerja, arah jendela (Minamimuki lebih terang), serta kebisingan jalan.',
              'Step 2 — Ajukan formulir & lulus Screening (Shinsa) oleh pemilik dan perusahaan penjamin (dicek penghasilan & status visa).',
              'Step 3 — Baca kontrak penting (Juyou Jikou Setsumei), bayar biaya awal (Shoki Hiyo), lalu tentukan jadwal serah terima kunci.',
              'Step 4 — Hari pertama masuk kamar: foto semua goresan/noda lama di lantai & dinding buat bukti biar nanti pas keluar gak dipotong Shikikin secara gak adil!',
            ],
          },
        ],
      },
    ],
  },

  'art-bank-japan': {
    readMinutes: 10,
    sections: [
      {
        heading: '1. Syarat Wajib Buka Rekening Bank Jepang buat Pendatang Baru',
        body: [
          'Buka rekening bank di Jepang butuh ketelitian lebih dibanding di Indonesia — nama di Zairyu Card, Hanko, dan nomor HP harus sinkron. Salah satu syarat klasik buat warga asing yang baru tinggal kurang dari 6 bulan adalah status "non-resident", sehingga banyak megabank nolak dan nyaranin mulai dari Japan Post Bank (Yucho Ginko).',
        ],
        blocks: [
          {
            type: 'image',
            src: imgBankPassbook,
            alt: 'Buku tabungan bank Jepang terbuka di atas meja kayu bersama kartu debit, stempel Hanko dengan bantalan tinta merah, dan pulpen',
            caption: 'Perlengkapan klasik buka rekening bank di Jepang: buku tabungan (tsucho), kartu ATM/debit, dan stempel Hanko.',
          },
          {
            type: 'table',
            headers: ['Bank / Opsi', 'Ramah Pendatang Baru?', 'Catatan Utama'],
            rows: [
              ['Yucho Ginko (Japan Post)', 'Sangat ramah (opsi #1)', 'Cabang ada di hampir tiap kantor pos, mudah buat terima gaji awal'],
              ['MUFG / SMBC / Mizuho', 'Umumnya setelah 6 bln', 'Kalau ada surat pengantar perusahaan kerja, beberapa cabang mau bantu lebih cepat'],
              ['Seven Bank / Rakuten Bank', 'Cukup ramah (online)', 'ATM ada di seluruh 7-Eleven, aplikasi praktis & kartu debit Visa/JCB'],
            ],
          },
        ],
      },
      {
        heading: '2. Checklist Dokumen & Urutan Daftar',
        body: [
          'Biar gak disuruh balik minggu depan, siapin semua dokumen ini sebelum datang ke loket (biasanya jam 09.00–15.00 hari kerja):',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              'Zairyu Card dengan alamat belakang yang SUDAH didaftarkan di Shiyakusho.',
              'Paspor asli + nomor My Number (atau Juminhyo bila diminta).',
              'Nomor HP aktif Jepang & kartu pekerja/surat keterangan kerja (Shainsho / Zaishoku Shomeisho) sebagai bukti tujuan buka rekening buat gaji.',
              'Hanko (stempel katakana) — beberapa bank udah nerima tanda tangan, tapi punya Hanko bikin urusan jauh lebih mulus.',
              'Tips kartu debit: langsung aktifkan PayPay / mobile banking begitu kartu ATM sampai di alamat rumah (sekitar 1–2 minggu lewat pos tercatat).',
            ],
          },
        ],
      },
    ],
  },

  'art-health-insurance': {
    readMinutes: 9,
    sections: [
      {
        heading: '1. Bedanya Kokumin Kenko Hoken vs Shakai Hoken',
        body: [
          'Di Jepang, semua penduduk yang tinggal lebih dari 3 bulan WAJIB ikut asuransi kesehatan pemerintah. Kabar enaknya: dengan kartu asuransi ini, kamu cuma bayar 30% dari total biaya dokter, pemeriksaan, maupun obat di apotek (70% ditanggung negara!).',
        ],
        blocks: [
          {
            type: 'table',
            headers: ['Jenis Asuransi', 'Siapa Pesertanya', 'Cara Bayar Iuran'],
            rows: [
              ['Kokumin Kenko Hoken (Kokuho)', 'Mahasiswa, pekerja lepas, atau baru datang sebelum masuk kantor', 'Surat tagihan pos dari kota / bayar di konbini'],
              ['Shakai Hoken', 'Karyawan penuh waktu, Magang & pekerja SSW di perusahaan', 'Otomatis dipotong 50:50 bersama perusahaan dari slip gaji'],
            ],
          },
        ],
      },
      {
        heading: '2. Alur Kronologis Berobat di Klinik Jepang Biar Gak Bingung',
        body: [
          'Di Jepang, kalau sakit ringan (flu, demam, sakit gigi) jangan langsung ke rumah sakit besar (Byoin) karena bisa kena biaya tambahan tanpa surat rujukan! Urutannya mulai dari klinik lokal (Kurinikku / Iin) dulu.',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              'Step 1 — Pilih poli yang pas: Naika (penyakit dalam/demam), Shika (gigi), Hifuka (kulit), Seikei Geka (tulang/keseleo), Jibika (THT).',
              'Step 2 — Bawa kartu asuransi kesehatan (atau My Number Card tertaut asuransi) + uang tunai (beberapa klinik kecil belum terima kartu).',
              'Step 3 — Isi lembar keluhan (Monshinhyo), tunggu dipanggil dokter, lalu bayar biaya pemeriksaan di kasir klinik.',
              'Step 4 — Bawa kertas resep (Shohousen) ke apotek terdekat (Yakkyoku) dalam maksimal 4 hari — bayar terpisah 30% juga.',
              'Kondisi darurat (kecelakaan parah/gak sadarkan diri): langsung hubungi ambulans 119 (gratis!).',
            ],
          },
        ],
      },
    ],
  },

  'art-transport-pass': {
    readMinutes: 9,
    sections: [
      {
        heading: '1. Kartu IC vs Teikiken (Langganan Komuter)',
        body: [
          'Transportasi umum Jepang terkenal super tepat waktu, tapi kalau asal tap tiap hari tanpa strategi, biayanya bisa nyedot dompet. Kuncinya cuma dua: pakai kartu IC harian dan aktifkan Teikiken kalau rutin pulang-pergi rute yang sama!',
        ],
        blocks: [
          {
            type: 'table',
            headers: ['Opsi Hemat', 'Cara Kerja', 'Cocok Buat'],
            rows: [
              ['Kartu IC (Suica / Pasmo / ICOCA)', 'Tap & jalan di hampir semua kereta, bus, dan konbini se-Jepang', 'Pemakaian harian & wisata antar kota'],
              ['Teikiken (Commuter Pass)', 'Langganan 1/3/6 bulan antar 2 stasiun tetap — bebas naik turun & transit di sepanjang rute!', 'Pekerja & pelajar (biasanya diganti perusahaan)'],
              ['Sepeda (Jitensha)', 'Wajib daftar stiker anti-maling (Bohan Toroku) saat beli', 'Jarak 1–4 km dari apato ke stasiun/pabrik'],
              ['Seishun 18 Kippu / Highway Bus', 'Tiket bus malam atau kereta lokal harian murah', 'Liburan jarak jauh hemat (Tokyo–Osaka)'],
            ],
          },
        ],
      },
      {
        heading: '2. Etika Naik Kereta & Sepeda Biar Gak Kena Denda',
        body: [
          'Di Jepang, aturan transportasi dijaga ketat demi kenyamanan bareng. Pelanggaran kecil kayak salah parkir sepeda bisa bikin sepedamu diangkut petugas kota dan kena biaya tebusan ¥3.000–¥5.000!',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              'Atur HP ke mode silent (Manner Mode) di dalam kereta dan jangan terima panggilan telepon.',
              'Antre sesuai garis lantai pintu kereta; tunggu penumpang di dalam keluar habis dulu baru masuk.',
              'Gunakan lampu sepeda saat malam, jangan boncengan dua dewasa, dan selalu parkir di Churinjo (area parkir sepeda resmi).',
            ],
          },
        ],
      },
    ],
  },

  'art-garbage-rules': {
    readMinutes: 10,
    sections: [
      {
        heading: '1. Kenapa Aturan Pilah Sampah di Jepang Super Ketat?',
        body: [
          'Hampir tiap pendatang baru di Jepang pernah bingung depan tempat sampah gara-gara plastik aja punya 2–3 kategori berbeda! Sistem ini bukan buat nyusahin, tapi karena lahan Jepang terbatas sehingga sebagian besar sampah harus dibakar bersih atau didaur ulang seefisien mungkin.',
          'Penting banget: jadwal dan warna kantong sampah bisa beda antar kota (misal Yokohama beda dengan Shinjuku). Jadi hal pertama pas pindahan adalah baca brosur jadwal sampah (Gomi Calendar) yang dikasih Shiyakusho atau manajemen apartemen.',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Hampir tiap pendatang baru di Jepang pernah bingung depan tempat sampah gara-gara plastik aja punya 2–3 kategori berbeda! Sistem ini bukan buat nyusahin, tapi karena lahan Jepang terbatas sehingga sebagian besar sampah harus dibakar bersih atau didaur ulang seefisien mungkin.',
          },
          {
            type: 'image',
            src: imgGarbageSorting,
            alt: 'Area pemilahan sampah apartemen Jepang yang rapi dengan kantong transparan berlabel untuk sampah bakar, plastik kemasan, botol PET beserta wadah tutup terpisah, dan kaleng',
            caption: 'Contoh pos sampah apartemen di Jepang: tiap jenis sampah dipisah jelas, termasuk tutup botol PET yang punya wadah sendiri.',
          },
          {
            type: 'table',
            headers: ['Kategori Umum', 'Contoh Isi', 'Persiapan Sebelum Buang'],
            rows: [
              ['Moeru Gomi (Bakar)', 'Sisa makanan, tisu, kertas kotor, ranting kecil', 'Tiriskan air sisa makanan biar gak bau & berat'],
              ['Moenai Gomi (Non-Bakar)', 'Keramik pecah, pisau, panci kecil, payung rusak', 'Bungkus benda tajam pakai koran & tulis キケン (bahaya)'],
              ['Purachikku (Plastik)', 'Kemasan bento bersih, bungkus snack berlogo プラ', 'Bilas bersih sisa saus/minyak & keringkan'],
              ['PET Bottle', 'Botol minum plastik berlogo PET', 'Lepas tutup & label, bilas, lalu gepengkan'],
              ['Shigen (Kertas/Kaleng/Kaca)', 'Kardus, koran, kaleng aluminium, botol kaca', 'Ikat rapi kardus & bilas bagian dalam kaleng'],
              ['Sodai Gomi (Sampah Besar)', 'Kasur, meja, kulkas, sepeda rusak', 'Harus daftar online/telepon & beli stiker bayar di konbini!'],
            ],
          },
        ],
      },
      {
        heading: '2. Etika Tinggal di Apato biar Tetangga Tetap Ramah',
        body: [
          'Dinding apartemen kayu (Apato) di Jepang cenderung tipis. Selain sampah, suara juga jadi pemicu konflik nomor satu sama tetangga!',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              'Jangan buang sampah malam sebelumnya atau di luar jam pengambilan (biasanya pagi jam 06.00–08.00) — bisa ditolak & ditempelin stiker merah oleh petugas.',
              'Tutup suara TV, speaker, dan mesin cuci setelah jam 21.00–22.00.',
              'Jangan biarin kantong sampah atau kotak sepatu numpuk di lorong bersama depan pintu kamar.',
            ],
          },
        ],
      },
    ],
  },

  'art-budget-stores': {
    readMinutes: 9,
    sections: [
      {
        heading: '1. Tiga Raja Hemat buat Isi Kamar Baru di Jepang',
        body: [
          'Pas baru masuk apartemen kosongan di Jepang, kamu gak perlu belanja perabot atau alat makan baru di mal. Kombinasi toko 100 yen, supermarket grosir, dan recycle shop bisa motong anggaran pindahan sampai lebih dari separuh!',
        ],
        blocks: [
          {
            type: 'image',
            src: imgRecycleDaiso,
            alt: 'Toko serba 100 yen dan recycle shop rapi di Jepang penuh peralatan dapur dan perlengkapan rumah',
            caption: 'Suasana toko hemat & recycle shop di Jepang yang penuh barang fungsional dengan harga ramah kantong.',
            sourceLabel: 'Panduan Belanja Hemat & 100-Yen — Japan Travel',
            sourceUrl: 'https://www.japan.travel/en/guide/100-yen-shops/',
          },
          {
            type: 'table',
            headers: ['Jenis Toko', 'Nama Populer', 'Paling Worth It Buat Beli'],
            rows: [
              ['100-Yen Shop', 'Daiso, Seria, Can★Do', 'Peralatan dapur, hanger, wadah makanan, alat tulis & kebutuhan harian'],
              ['Supermarket Murah', 'Gyomu Super, OK Store, Trial', 'Beras, mie, frozen food halal/sayur, bumbu ukuran besar'],
              ['Recycle Shop (Secondhand)', 'Hard Off, Book Off, 2nd Street', 'Kulkas, mesin cuci, microwave, jaket musim dingin kondisi mulus'],
              ['Diskon Segala Ada', 'Don Quijote (Donki)', 'Sabun, snack, elektronik kecil, promo malam'],
            ],
          },
        ],
      },
      {
        heading: '2. Tips Belanja Cerdas Biar Gak Kalap',
        body: [
          'Trik simpel: cek dulu di toko 100-yen sebelum beli di supermarket biasa, cek fitur Tax-Free hanya buat turis (residen kerja gak dapat Tax-Free), dan simpan aplikasi poin toko langgananmu buat potongan belanja mingguan.',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Trik simpel: cek dulu di toko 100-yen sebelum beli di supermarket biasa, cek fitur Tax-Free hanya buat turis (residen kerja gak dapat Tax-Free), dan simpan aplikasi poin toko langgananmu buat potongan belanja mingguan.',
          },
        ],
      },
    ],
  },

  'art-lingkungan-jepang': {
    readMinutes: 9,
    sections: [
      {
        heading: '1. Gimana Jepang Jaga Hutan & Kota Tetap Bersih?',
        body: [
          'Meski terkenal dengan gedung pencakar langit Tokyo, sekitar dua pertiga wilayah Jepang tuh sebenarnya masih berupa pegunungan dan hutan! Kebersihan lingkungan mereka bukan muncul kebetulan, tapi gabungan pendidikan sejak SD (budaya bersihin kelas sendiri / Osouji), pajak pengolahan sampah yang tegas, serta sistem daur ulang industri.',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              'Sungai kota & selokan dirancang jernih bahkan di area perumahan banyak ikan koi berenang bebas.',
              'Hampir gak ada tempat sampah di pinggir jalan — orang Jepang terbiasa bawa kantong kecil untuk bawa pulang sampahnya sendiri.',
              'Konsep Mottainai (jangan mubazir): dari bungkus kain Furoshiki sampai perbaikan barang rusak di tukang lokal terus didorong.',
            ],
          },
        ],
      },
      {
        heading: '2. Tantangan Nyata yang Masih Jepang Hadapi',
        body: [
          'Tetap harus jujur juga: Jepang gak 100% sempurna! Mereka masih jadi salah satu pengguna kemasan plastik sekali pakai tertinggi per kapita (seperti bungkus berlapis di snack & supermarket). Itu sebabnya mulai 2020 kantong plastik belanja berbayar diberlakukan dan banyak inovasi kemasan ramah lingkungan terus didorong.',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Tetap harus jujur juga: Jepang gak 100% sempurna! Mereka masih jadi salah satu pengguna kemasan plastik sekali pakai tertinggi per kapita (seperti bungkus berlapis di snack & supermarket). Itu sebabnya mulai 2020 kantong plastik belanja berbayar diberlakukan dan banyak inovasi kemasan ramah lingkungan terus didorong.',
          },
        ],
      },
    ],
  },

  'art-fakta-unik-jepang': {
    readMinutes: 8,
    sections: [
      {
        heading: '1. Hal Sehari-hari di Jepang yang Sering Bikin Melongo',
        body: [
          'Banyak turis dan pekerja baru kaget karena detail kecil di Jepang udah dirancang buat memudahkan hampir semua kondisi manusia.',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              'Melodi stasiun kereta (Hassha Melody): tiap stasiun punya lagu khas sendiri biar penumpang gak bingung bahkan cuma dari telinga.',
              'Tutup dudukan toilet hangat & bidet Washlet dengan tombol suara samaran (Otohime).',
              'Vending machine super lengkap — gak cuma minuman panas/dingin, ada juga yang jual sup jagung, ramen kaleng, sampe payung.',
              'Petugas kereta minta maaf resmi & kasih surat bukti telat (Chien Shomeisho) kalau kereta molor cuma beberapa menit!',
              'Garis kuning bertekstur (Tenji Block) di trotoar & stasiun buat ngebantu penyandang tunanetra jalan dengan aman.',
            ],
          },
        ],
      },
      {
        heading: '2. Sisi Unik Sosial yang Jarang Dicertiain',
        body: [
          'Jepang juga punya kebiasaan kontras yang menarik: kota aman banget sampai dompet jatuh sering balik utuh lewat koban (pos polisi), tapi di sisi lain budaya ruang pribadi (privasi) tinggi banget sehingga ngobrol akrab sama orang asing di kereta hampir gak pernah terjadi.',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Jepang juga punya kebiasaan kontras yang menarik: kota aman banget sampai dompet jatuh sering balik utuh lewat koban (pos polisi), tapi di sisi lain budaya ruang pribadi (privasi) tinggi banget sehingga ngobrol akrab sama orang asing di kereta hampir gak pernah terjadi.',
          },
        ],
      },
    ],
  },

  'art-etiket-makan': {
    readMinutes: 8,
    sections: [
      {
        heading: '1. Do & Don’t Saat Makan Bareng Orang Jepang',
        body: [
          'Gak ada yang bakal nangkep kamu kalau salah pegang sumpit, tapi tahu etiket dasar meja makan bakal langsung bikin orang Jepang merasa kamu sopan dan ngehargain budaya mereka.',
        ],
        blocks: [
          {
            type: 'table',
            headers: ['Hal', 'Boleh / Disarankan', 'Wajib Dihindari'],
            rows: [
              ['Sebelum & sesudah makan', 'Ucap Itadakimasu & Gochisousama deshita', 'Langsung makan bareng bos tanpa nunggu aba-aba'],
              ['Penggunaan sumpit', 'Taruh di hashioki (tatakan sumpit) atau sejajar di pinggir piring', 'Menancapkan sumpit berdiri di nasi (mirip ritual pemakaman!)'],
              ['Berbagi makanan', 'Pakai sumpit terbalik atau sumpit saji terpisah', 'Oper makanan langsung dari sumpit ke sumpit'],
              ['Makan ramen/soba', 'Boleh diseruput keras (tanda menikmati & mendinginkan mie)', 'Ninggalin kuah/makanan terlalu banyak tanpa alasan'],
              ['Bayar di restoran', 'Umumnya di kasir depan pakai tray kecil buat uang/kartu', 'Nyodorin tip (gak ada budaya tipping di Jepang!)'],
            ],
          },
        ],
      },
      {
        heading: '2. Tips Praktis Buat Muslim & Pantangan Makan',
        body: [
          'Banyak kaldu ramen/sup Jepang pakai dasar babi (tonkotsu) atau mirin/sake saat memasak. Jangan ragu tanya pakai kalimat sopan: 「豚肉やアルコールは入っていますか？」 (Apakah ada babi atau alkohol di dalamnya?) atau gunakan aplikasi pencari resto halal lokal.',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Banyak kaldu ramen/sup Jepang pakai dasar babi (tonkotsu) atau mirin/sake saat memasak. Jangan ragu tanya pakai kalimat sopan: 「豚肉やアルコールは入っていますか？」 (Apakah ada babi atau alkohol di dalamnya?) atau gunakan aplikasi pencari resto halal lokal.',
          },
        ],
      },
    ],
  },

  'art-gempa-mitigasi': {
    readMinutes: 9,
    sections: [
      {
        heading: '1. Kenapa Gedung di Jepang Tahan Gempa Besar?',
        body: [
          'Jepang terletak di pertemuan beberapa lempeng tektonik aktif sehingga gempa kecil terjadi hampir tiap minggu. Karena itu standar bangunan mereka dibagi jadi tiga teknologi utama: Taishin (struktur diperkuat), Seishin (peredam guncangan di kerangka), dan Menshin (bantalan isolator di pondasi yang bikin gedung atas tetap tenang saat tanah bergeser).',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Jepang terletak di pertemuan beberapa lempeng tektonik aktif sehingga gempa kecil terjadi hampir tiap minggu. Karena itu standar bangunan mereka dibagi jadi tiga teknologi utama: Taishin (struktur diperkuat), Seishin (peredam guncangan di kerangka), dan Menshin (bantalan isolator di pondasi yang bikin gedung atas tetap tenang saat tanah bergeser).',
          },
          {
            type: 'table',
            headers: ['Momen', 'Tindakan Wajib', 'Tujuannya'],
            rows: [
              ['Saat HP bunyi alarm J-Alert', 'Lindungi kepala, masuk bawah meja kokoh, jauhkan kaca', 'Mencegah cedera akibat benda jatuh'],
              ['Guncangan mulai berhenti', 'Buka sedikit pintu depan, matikan sumber api/kompor', 'Biar pintu gak macet kalau rangka miring'],
              ['Selesai gempa besar', 'Jangan pakai lift; evakuasi jalan kaki ke Hinanjo terdekat', 'Hindari terjebak listrik padam / gempa susulan'],
              ['Di dekat pantai', 'Langsung menuju tempat tinggi tanpa nunggu lihat laut surut', 'Antisipasi tsunami'],
            ],
          },
        ],
      },
      {
        heading: '2. Isi Tas Darurat (Bousai Bag) Minimal di Kamar',
        body: [
          'Siapkan satu ransel kecil dekat pintu keluar berisi hal-hal yang cukup buat bertahan 3 hari pertama: air minum 2–3L, makanan kering/kaleng, senter + baterai cadangan, power bank, peluit, kopi dokumen Zairyu Card/paspor, masker, obat pribadi, dan uang tunai receh (mesin kartu sering mati pas listrik padam).',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Siapkan satu ransel kecil dekat pintu keluar berisi hal-hal yang cukup buat bertahan 3 hari pertama: air minum 2–3L, makanan kering/kaleng, senter + baterai cadangan, power bank, peluit, kopi dokumen Zairyu Card/paspor, masker, obat pribadi, dan uang tunai receh (mesin kartu sering mati pas listrik padam).',
          },
        ],
      },
    ],
  },

  'art-5-kebiasaan-anti-malas': {
    readMinutes: 8,
    sections: [
      {
        heading: '1. Kaizen & 4 Kebiasaan Harian Biar Gak Mager',
        body: [
          'Orang Jepang punya pendekatan keren soal disiplin: bukan ngandelin motivasi besar yang cuma tahan 2 hari, tapi bikin langkah sekecil mungkin biar otak gak males mulai!',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              '1. Kaizen (改善) — Perbaikan 1% tiap hari: Daripada nargetin belajar 3 jam terus gagal, mulai dari 10 menit pasti setiap hari.',
              '2. Aturan 5S (Seiri, Seiton, Seiso, Seiketsu, Shitsuke): Meja & kamar rapi bikin otak lebih enteng buat fokus tanpa distraksi visual.',
              '3. Hara Hachi Bu (腹八分目) — Berhenti makan pas kenyang 80%: Energi gak anjlok & gak gampang ngantuk berat abis makan siang.',
              '4. Shokunin Kishitsu — Fokus penuh di satu kerjaan saat lagi dikerjain, bukan multitasking gak jelas sambil buka 10 tab.',
              '5. Menulis rencana esok sebelum tidur: Bangun pagi udah tau langkah pertama, gak kebuang waktu bengong scroll HP.',
            ],
          },
        ],
      },
    ],
  },

  'art-tips-panjang-umur-obaasan': {
    readMinutes: 8,
    sections: [
      {
        heading: '1. Rahasia Hidup Sehat Lansia Okinawa & Pedesaan Jepang',
        body: [
          'Jepang konsisten punya angka harapan hidup tertinggi di dunia. Yang menarik, rahasianya bukan suplemen super mahal, tapi kombinasi pola makan, gerak ringan, dan ikatan sosial!',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              'Ikigai (生き甲斐): Selalu punya alasan kecil yang bikin semangat bangun pagi — entah ngurus kebun, masak buat cucu, atau ketemu temen senam pagi.',
              'Hara Hachi Bu: Makan pelan & berhenti sebelum kekenyangan total.',
              'Gerak aktif alami: Banyak jalan kaki ke stasiun/pasar, berkebun, naik tangga — olahraga menyatu sama aktivitas harian.',
              'Pola makan seimbang: Tinggi ikan, tahu, miso/fermentasi, sayur musiman, rumput laut & teh hijau tanpa gula.',
              'Moai (komunitas kecil): Punya lingkaran teman dekat yang saling ngecek kabar seumur hidup biar gak kesepian.',
            ],
          },
        ],
      },
    ],
  },

  'art-mengapa-lansia-masih-bekerja': {
    readMinutes: 8,
    sections: [
      {
        heading: '1. Kombinasi Alasan Ekonomi, Kesehatan & Ikigai',
        body: [
          'Pas pertama kali mendarat di Jepang, jangan kaget kalau sopir taksi, petugas parkir, staf kasir konbini, sampe resepsionis gedung usianya udah 65–75 tahun tapi masih gesit dan ramah banget. Ternyata alasannya bukan cuma satu:',
        ],
        blocks: [
          {
            type: 'table',
            headers: ['Faktor', 'Penjelasan Nyata'],
            rows: [
              ['Struktur demografi', 'Usia harapan hidup tinggi & tenaga kerja muda berkurang, jadi perusahaan aktif merekrut lansia sehat'],
              ['Ikigai & mental sehat', 'Banyak lansia merasa lebih bugar dan gak kesepian kalau tetap punya rutinitas sosial ringan'],
              ['Kebutuhan biaya hidup', 'Meski ada pensiun (Nenkin), biaya hidup kota besar & inflasi bikin sebagian lansia tetap butuh penghasilan tambahan'],
              ['Budaya kontribusi', 'Dalam budaya Jepang, berhenti total dari aktivitas sering terasa hampa bagi generasi tua'],
            ],
          },
        ],
      },
    ],
  },

  'art-apartemen-tanpa-uang-jaminan': {
    readMinutes: 9,
    sections: [
      {
        heading: '1. Strategi Nyari Unit Zero-Zero (Reikin 0 / Shikikin 0)',
        body: [
          'Biar uang tabunganmu gak langsung habis ¥250.000+ di hari pertama cuma buat uang muka apartemen, pakai filter pencarian khusus Zero Shikikin & Zero Reikin (敷金・礼金なし) serta cek opsi perumahan publik atau sharehouse!',
        ],
        blocks: [
          {
            type: 'table',
            headers: ['Opsi Hemat', 'Kelebihan', 'Hal yang Perlu Dicek'],
            rows: [
              ['UR Housing (Public)', 'Tanpa Reikin, tanpa fee agen, tanpa penjamin!', 'Persaingan unit populer ketat & lokasi tertentu'],
              ['Zero-Zero Apato', 'Biaya awal jauh lebih ringan', 'Cek apakah ada biaya bersihin kamar (cleaning fee) wajib di belakang'],
              ['Sharehouse (Oakhouse, dll.)', 'Full furnished, WiFi termasuk, gak ribet listrik/gas', 'Privasi lebih terbatas dibanding kamar penuh 1K'],
              ['LeoPalace / Furnished', 'Cepat pindah & udah ada perabot dasar', 'Cek biaya sewa bulanan & kontrak minimal'],
            ],
          },
          {
            type: 'paragraph',
            text: 'Tips jitu: selalu minta rincian estimasi biaya awal tertulis (Mitsumori / 見積書) sebelum bayar apa pun. Kadang labelnya "Reikin 0", eh tapi muncul biaya asuransi atau kunci mahal yang gak perlu.',
          },
        ],
      },
    ],
  },

  'art-3-website-cari-apartemen': {
    readMinutes: 8,
    sections: [
      {
        heading: '1. Tiga Portal Terbesar & Cara Pakainya buat WNI',
        body: [
          'Gak usah bingung nyari di puluhan situs acak — tiga platform ini udah cukup buat ngecek harga pasaran hampir di seluruh Jepang sebelum kontak agen!',
        ],
        blocks: [
          {
            type: 'table',
            headers: ['Website', 'Kelebihan Utama', 'Filter Wajib Dicentang'],
            rows: [
              ['SUUMO', 'Database properti terbesar se-Jepang, foto & denah lengkap', '敷金・礼金なし, 外国人相談可 (Foreigner-friendly)'],
              ['HOME’S (LIFULL)', 'Peta komuter jelas & fitur perkiraan waktu naik kereta', 'Filter jarak stasiun maks. 10–15 menit jalan'],
              ['GaijinPot / Real Estate Japan', 'Antarmuka Bahasa Inggris, langsung terhubung agen ramah ekspat', 'No guarantor / Short-term / Zero deposit'],
            ],
          },
          {
            type: 'paragraph',
            text: 'Tujuannya kamu cek SUUMO/HOME’S dulu walau belum bisa bahasa Jepang lancar (pakai translate browser): biar kamu punya patokan harga sewa jujur di daerah itu sebelum negosiasi sama agen!',
          },
        ],
      },
    ],
  },

  'art-5-hal-gaboleh-di-jepang': {
    readMinutes: 8,
    sections: [
      {
        heading: '1. Lima Larangan Penting Biar Liburan & Kerjamu Aman',
        body: [
          'Banyak orang kena masalah hukum atau ditegur keras di Jepang bukan karena niat jahat, tapi gak tau kalau aturan di sini beneran ditegakkan tanpa kompromi.',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              '1. Jangan bawa obat bebas sembarangan (termasuk kandungan pseudoefedrin tinggi / obat terlarang menurut daftar Bea Cukai Jepang) tanpa cek resmi dulu.',
              '2. Jangan lupa bawa Zairyu Card (bagi residen) atau Paspor (bagi turis) ke mana-mana — polisi Jepang berhak memeriksa identitas kapan saja di jalan.',
              '3. Jangan kerja melebihi batas 28 jam/minggu (untuk visa pelajar) atau kerja di luar jenis visa (untuk turis) — sanksinya bisa deportasi & blacklist bertahun-tahun!',
              '4. Jangan merokok sambil jalan (Aruki-tabako) — hanya boleh di smoking area khusus; beberapa distrik Tokyo langsung denda di tempat.',
              '5. Jangan memotret orang asing / maiko di area terlarang Gion atau melanggar privasi tanpa izin.',
            ],
          },
        ],
      },
    ],
  },

  'art-daftar-toko-murah-jepang': {
    readMinutes: 9,
    sections: [
      {
        heading: '1. Daftar Lengkap Toko Harga Miring di Jepang per Kategori',
        body: [
          'Simpan daftar ini buat belanja kebutuhan harian, baju, perabot, sampe oleh-oleh dengan harga paling masuk akal!',
        ],
        blocks: [
          {
            type: 'table',
            headers: ['Kategori', 'Nama Toko', 'Andalan Utama'],
            rows: [
              ['Serba 100 Yen', 'Daiso, Seria, Can★Do', 'Alat dapur, organizer, stasioneri, aksesoris'],
              ['Grosir & Bahan Masak', 'Gyomu Super, OK Store, Hanamasa', 'Daging, sayur beku, mie, bumbu besar'],
              ['Baju & Musim Dingin', 'GU, Shimamura, Workman', 'Jaket hangat murah meriah & pakaian kerja'],
              ['Perabot & Rumah', 'Nitori, Cainz, IKEA', 'Kasur, meja belajar, tirai & lampu hemat'],
              ['Barang Bekas Berkualitas', 'Book Off, Hard Off, 2nd Street', 'Gadget, jaket branded bekas mulus, perabot'],
              ['Oleh-oleh & Obat', 'Don Quijote, Matsumoto Kiyoshi, Sundrug', 'Snack, skincare, obat flu lokal harga bersaing'],
            ],
          },
        ],
      },
    ],
  },
};
