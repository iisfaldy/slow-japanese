import imgShogiMatch from '../../assets/images/shogi_match_komadai_1798617794682.jpg';
import imgMatsuriSanja from '../../assets/images/matsuri_sanja_spring_1798617794186.jpg';
import imgMatsuriNebuta from '../../assets/images/matsuri_nebuta_summer_1798617794229.jpg';
import imgMatsuriSapporo from '../../assets/images/matsuri_sapporo_snow_1798617795488.jpg';
import imgEventHatsumode from '../../assets/images/event_hatsumode_shrine_1798615803181.jpg';
import imgEventHanami from '../../assets/images/event_hanami_picnic_1798615802954.jpg';
import imgEventGoldenWeek from '../../assets/images/event_golden_week_1798615802310.jpg';
import imgEventSumidagawa from '../../assets/images/event_sumidagawa_hanabi_1798615802790.jpg';
import imgEventTgs from '../../assets/images/event_tokyo_game_show_1798615803692.jpg';
import imgEventComiket from '../../assets/images/event_comiket_bigsight_1798615802778.jpg';
import imgEventMomiji from '../../assets/images/event_momijigari_kyoto_1798615803709.jpg';
import imgBonsaiTrimming from '../../assets/images/bonsai_trimming_hands_1798785681210.jpg';
import type { ArticleUpgradeMap } from './types';

export const BATCH_4_BUDAYA_EVENT: ArticleUpgradeMap = {
  'art-shogi-guide': {
    readMinutes: 10,
    sections: [
      {
        heading: '1. Kenapa Shogi Beda Jauh Sama Catur Barat?',
        body: [
          'Sekilas Shogi mirip catur karena sama-sama punya raja, benteng, menteri, dan pion. Tapi satu aturan revolusioner bikin Shogi hampir gak pernah berakhir seri (di level pro angka seri di bawah 2%!): bidak lawan yang kamu makan BISA kamu hidupkan lagi sebagai pasukanmu sendiri (Mochigoma / Uchi).',
          'Makanya papan 9×9 Shogi selalu terasa menegangkan sampai langkah terakhir — kalah materi di tengah game belum tentu kalah total kalau posisi rajamu masih rapi dan punya bidak simpanan buat serangan balik!',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Sekilas Shogi mirip catur karena sama-sama punya raja, benteng, menteri, dan pion. Tapi satu aturan revolusioner bikin Shogi hampir gak pernah berakhir seri (di level pro angka seri di bawah 2%!): bidak lawan yang kamu makan BISA kamu hidupkan lagi sebagai pasukanmu sendiri (Mochigoma / Uchi).',
          },
          {
            type: 'image',
            src: imgShogiMatch,
            alt: 'Pertandingan Shogi tradisional di atas tatami dengan rak komadai berisi bidak tangkapan',
            caption: 'Bidak tangkapan di atas rak Komadai yang siap dijatuhkan lagi ke petak kosong papan.',
            sourceLabel: 'Panduan Resmi Aturan Shogi — JSA',
            sourceUrl: 'https://www.shogi.or.jp/enjoy/guide/',
          },
          {
            type: 'table',
            headers: ['Bidak', 'Kanji', 'Gerak Dasar', 'Status Promosi'],
            rows: [
              ['Ou / Gyoku (Raja)', '王 / 玉', '1 petak ke segala arah', 'Tidak promosi'],
              ['Hisha (Benteng)', '飛', 'Lurus bebas vertikal/horizontal', 'Ryuuou (tambah 1 diagonal)'],
              ['Kaku (Gajah)', '角', 'Diagonal bebas', 'Ryuma (tambah 1 lurus)'],
              ['Kin (Jenderal Emas)', '金', '1 petak depan/samping/belakang (tanpa serong belakang)', 'Tidak promosi'],
              ['Gin (Jenderal Perak)', '銀', '1 petak depan & 4 arah diagonal', 'Sama seperti Kin'],
              ['Keima (Kuda)', '桂', 'Lompat L 2 petak ke depan', 'Sama seperti Kin'],
              ['Fu (Pion)', '歩', '1 petak lurus ke depan', 'Tokin (sama seperti Kin)'],
            ],
          },
        ],
      },
      {
        heading: '2. Istilah & Etika Dasar Biar Bisa Langsung Main',
        body: [
          'Sebelum mulai pertandingan, kedua pemain saling membungkuk sambil mengucapkan 「お願いします」 (Onegaishimasu) dan mengakhiri dengan 「負けました」 (Makemashita — aku kalah) jika menyerah. Langsung cobain juga papan interaktif Shogi di menu Games Nihongoflash!',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              'Sente (先手 / ☗): pemain yang jalan duluan.',
              'Gote (後手 / ☖): pemain kedua.',
              'Oute (王手): skak — raja lawan sedang terancam.',
              'Tsumi (詰み): skakmat — gak ada jalan kabur.',
              'Nifu (二歩): pelanggaran fatal naruh 2 pion biasa (belum promosi) di 1 kolom yang sama.',
            ],
          },
        ],
      },
    ],
  },

  'art-matsuri-calendar': {
    readMinutes: 10,
    sections: [
      {
        heading: '1. Musim Semi: Sanja Matsuri & Awal Energi Hangat',
        body: [
          'Setelah musim dingin panjang selesai, Jepang langsung meledak dengan parade tradisional. Salah satu yang paling ikonik adalah Sanja Matsuri di sekitar Kuil Senso-ji, Asakusa (Tokyo), tiap akhir pekan ketiga bulan Mei — ratusan tandu emas suci (Mikoshi) dipikul ribuan warga berpakaian happi!',
        ],
        blocks: [
          {
            type: 'image',
            src: imgMatsuriSanja,
            alt: 'Warga Tokyo mengenakan pakaian tradisional happi memikul tandu suci emas Sanja Matsuri di depan Senso-ji',
            caption: 'Arak-arakan mikoshi emas di Asakusa pas puncak Sanja Matsuri.',
            sourceLabel: 'Info Sanja Matsuri — GO TOKYO',
            sourceUrl: 'https://www.gotokyo.org/en/spot/ev007/index.html',
          },
          {
            type: 'paragraph',
            text: 'Tips datang: pakai sepatu nyaman & bawa kipas kecil/botol air karena keramaian di depan Gerbang Kaminarimon luar biasa padat.',
          },
        ],
      },
      {
        heading: '2. Musim Panas: Aomori Nebuta Matsuri & Kembang Api',
        body: [
          'Awal Agustus (biasanya 2–7 Agustus), kota Aomori di utara Jepang nyala terang oleh puluhan lampion kertas raksasa berbentuk prajurit samurai (Nebuta) lengkap sama penabuh taiko dan penari Haneto yang melompat sambil teriak 「ラッセラー！」 (Rassera!).',
        ],
        blocks: [
          {
            type: 'image',
            src: imgMatsuriNebuta,
            alt: 'Lampion kertas raksasa samurai bercahaya di malam hari pada Aomori Nebuta Matsuri beserta penabuh taiko',
            caption: 'Parade lampion Nebuta raksasa bareng penabuh taiko di malam musim panas.',
            sourceLabel: 'Situs Resmi Aomori Nebuta Matsuri',
            sourceUrl: 'https://www.nebuta.jp/foreign/english.html',
          },
        ],
      },
      {
        heading: '3. Musim Dingin: Sapporo Snow Festival (Yuki Matsuri)',
        body: [
          'Awal Februari tiap tahun, Odori Park di Sapporo (Hokkaido) berubah jadi museum patung es dan salju raksasa setinggi gedung yang diterangi lampu warna-warni saat malam.',
        ],
        blocks: [
          {
            type: 'image',
            src: imgMatsuriSapporo,
            alt: 'Patung istana salju raksasa bercahaya lembut di Odori Park saat Sapporo Snow Festival di Hokkaido',
            caption: 'Pahatan kastil salju di Odori Park dengan latar menara TV Sapporo.',
            sourceLabel: 'Situs Resmi Sapporo Snow Festival',
            sourceUrl: 'https://www.snowfes.com/en/',
          },
          {
            type: 'paragraph',
            text: 'Suhu malamnya sering di bawah -5°C sampai -10°C, jadi wajib pakai sepatu anti-selip, thermal heattech berlapis, sarung tangan, dan kupluk!',
          },
        ],
      },
    ],
  },

  'art-japan-events': {
    readMinutes: 12,
    sections: [
      {
        heading: '1. Januari — Hatsumode (Kunjungan Kuil Tahun Baru)',
        body: [
          'Tiga hari pertama tahun baru, jutaan warga Jepang datang ke kuil Shinto atau Buddha buat berdoa kelancaran tahun depan, beli omamori (jimat keberuntungan), dan ngambil ramalan kertas omikuji.',
        ],
        blocks: [
          {
            type: 'image',
            src: imgEventHatsumode,
            alt: 'Pengunjung mengenakan kimono dan mantel musim dingin saat Hatsumode di kuil Shinto Jepang',
            caption: 'Suasana pagi Hatsumode di gerbang torii dengan papan doa ema.',
            sourceLabel: 'Panduan Hatsumode — Japan Travel',
            sourceUrl: 'https://www.japan.travel/en/spot/1630/',
          },
        ],
      },
      {
        heading: '2. Maret–April — Hanami (Piknik Sakura)',
        body: [
          'Musim semi adalah momen paling dinanti! Taman kota seperti Ueno Park, Shinjuku Gyoen, sampai pinggiran sungai Meguro langsung penuh terpal biru tempat warga piknik bareng bento di bawah pohon sakura.',
        ],
        blocks: [
          {
            type: 'image',
            src: imgEventHanami,
            alt: 'Piknik Hanami di bawah pohon sakura yang bermekaran penuh di taman Jepang',
            caption: 'Piknik di atas terpal biru bareng bento di bawah pohon sakura.',
            sourceLabel: 'Prakiraan & Spot Sakura — Japan Travel',
            sourceUrl: 'https://www.japan.travel/en/see-and-do/cherry-blossoms/',
          },
        ],
      },
      {
        heading: '3. Akhir April–Awal Mei — Golden Week',
        body: [
          'Rangkaian 4 hari libur nasional berdekatan (Showa Day, Constitution Day, Greenery Day, dan Children’s Day yang ditandai bendera ikan koinobori). Hati-hati: tiket Shinkansen dan hotel naik tajam & cepat habis!',
        ],
        blocks: [
          {
            type: 'image',
            src: imgEventGoldenWeek,
            alt: 'Deretan koinobori warna-warni berkibar di atas sungai desa tradisional Jepang saat Golden Week',
            caption: 'Koinobori berkibar di atas sungai pas libur panjang awal Mei di Jepang.',
            sourceLabel: 'Info Libur Golden Week — Japan Travel',
            sourceUrl: 'https://www.japan.travel/en/plan/when-to-go/',
          },
        ],
      },
      {
        heading: '4. Juli–Agustus — Sumidagawa Hanabi (Kembang Api Musim Panas)',
        body: [
          'Salah satu festival kembang api tertua di Tokyo yang nyala di atas Sungai Sumida bareng pemandangan Tokyo Skytree. Pengunjung banyak datang pakai yukata sejak sore buat ngamanin spot duduk.',
        ],
        blocks: [
          {
            type: 'image',
            src: imgEventSumidagawa,
            alt: 'Kembang api keemasan meledak di atas Sungai Sumida dengan latar Tokyo Skytree malam hari',
            caption: 'Kembang api di atas Sungai Sumida bareng perahu lampion.',
            sourceLabel: 'Info Sumidagawa — Tokyo Official Travel Guide',
            sourceUrl: 'https://www.gotokyo.org/en/spot/ev097/index.html',
          },
        ],
      },
      {
        heading: '5. September — Tokyo Game Show (TGS)',
        body: [
          'Pameran game terbesar di Asia yang digelar di Makuhari Messe (Chiba). Dua hari pertama khusus pelaku bisnis, sedangkan Sabtu–Minggu dibuka untuk umum — cocok buat nyobain demo game baru dan lihat cosplayer keren.',
        ],
        blocks: [
          {
            type: 'image',
            src: imgEventTgs,
            alt: 'Suasana hall pameran gim modern raksasa di Jepang dengan layar LED terang dan pengunjung',
            caption: 'Panggung utama LED dan booth demo game di pameran Tokyo Game Show.',
            sourceLabel: 'Situs Resmi Tokyo Game Show',
            sourceUrl: 'https://tgs.nikkeibp.co.jp/tgs/en/',
          },
        ],
      },
      {
        heading: '6. Agustus & Desember — Comiket (Comic Market)',
        body: [
          'Digelar dua kali setahun (musim panas & akhir Desember) di gedung piramida terbalik Tokyo Big Sight. Ratusan ribu kreator indie dan pengunjung ngumpul buat karya doujinshi, ilustrasi, serta cosplay.',
        ],
        blocks: [
          {
            type: 'image',
            src: imgEventComiket,
            alt: 'Bangunan piramida terbalik Tokyo Big Sight di bawah langit biru cerah musim panas',
            caption: 'Gedung Tokyo Big Sight tempat digelarnya Comiket.',
            sourceLabel: 'Info Pengunjung Comic Market',
            sourceUrl: 'https://www.comiket.co.jp/info-a/TAFO/C105TAFO/cmkfor.html',
          },
        ],
      },
      {
        heading: '7. Oktober–November — Momijigari (Berburu Daun Musim Gugur)',
        body: [
          'Banyak orang bilang musim gugur malah lebih tenang & dramatis daripada sakura — daun maple (momiji) berubah merah keemasan di seluruh kuil Kyoto, Nikko, dan Kawaguchiko.',
        ],
        blocks: [
          {
            type: 'image',
            src: imgEventMomiji,
            alt: 'Daun maple merah menyala membingkai jembatan kayu kuil dan kolam taman Jepang di Kyoto',
            caption: 'Daun momiji merah di koridor kayu kuil Kyoto pas senja.',
            sourceLabel: 'Panduan Musim Gugur — Japan Travel',
            sourceUrl: 'https://www.japan.travel/en/see-and-do/autumn-leaves/',
          },
        ],
      },
    ],
  },

  'art-pop-culture-events': {
    readMinutes: 9,
    sections: [
      {
        heading: '1. Kalender Acara Pop Culture Terbesar Jepang',
        body: [
          'Buat penggemar anime, manga, game, dan cosplay, datang langsung ke event resmi di Jepang tuh pengalaman beda kelas karena skalanya masif dan super tertib!',
        ],
        blocks: [
          {
            type: 'image',
            src: imgEventComiket,
            alt: 'Keramaian pengunjung acara pop culture dan doujinshi di gedung Tokyo Big Sight',
            caption: 'Tokyo Big Sight jadi rumah langganan Comiket dan AnimeJapan setiap tahun.',
            sourceLabel: 'Info Resmi — Comic Market (Comiket)',
            sourceUrl: 'https://www.comiket.co.jp/index_e.html',
          },
          {
            type: 'table',
            headers: ['Event', 'Waktu Umum', 'Lokasi', 'Daya Tarik Utama'],
            rows: [
              ['AnimeJapan', 'Akhir Maret', 'Tokyo Big Sight', 'Pengumuman anime terbaru, panggung seiyuu & booth studio besar'],
              ['Wonder Festival', 'Februari & Juli', 'Makuhari Messe', 'Pameran & jual beli figure/garage kit kolektor'],
              ['Comiket (C10X)', 'Agustus & Des', 'Tokyo Big Sight', 'Pasar doujinshi terbesar dunia + area cosplay'],
              ['Tokyo Game Show', 'September', 'Makuhari Messe', 'Demo game belum rilis & turnamen esports'],
              ['Jump Festa', 'Desember', 'Makuhari Messe', 'Event resmi Shonen Jump (One Piece, Jujutsu Kaisen, dll.)'],
            ],
          },
        ],
      },
      {
        heading: '2. Etika & Tips Biar Gak Pulang dengan Tangan Kosong',
        body: [
          'Hampir semua event besar sekarang pakai sistem tiket online/undian (lotre) dari jauh hari — jangan ngandelin beli di tempat! Siapin uang tunai receh buat booth indie, power bank besar, dan selalu minta izin dulu sebelum motret cosplayer.',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Hampir semua event besar sekarang pakai sistem tiket online/undian (lotre) dari jauh hari — jangan ngandelin beli di tempat! Siapin uang tunai receh buat booth indie, power bank besar, dan selalu minta izin dulu sebelum motret cosplayer.',
          },
        ],
      },
    ],
  },

  'art-bonsai-jepang': {
    readMinutes: 9,
    sections: [
      {
        heading: '1. Kenapa Satu Pohon Bonsai Mini Bisa Seharga Rumah?',
        body: [
          'Bonsai (盆栽) secara harfiah berarti "ditanam di nampan". Harganya gak ditentukan cuma dari ukuran, tapi dari UMUR, keseimbangan akar (Nebari), lengkungan batang, dan puluhan tahun tangan perajin merawat pohon itu tiap musim tanpa boleh lupa nyiram sehari pun!',
          'Beberapa koleksi bonsai pinus hitam Jepang di Museum Bonsai Omiya usianya bahkan tembus 300–500 tahun — diwariskan lintas generasi layaknya karya seni hidup.',
        ],
        blocks: [
          {
            type: 'image',
            src: imgBonsaiTrimming,
            alt: 'Tangan perajin bonsai Jepang memangkas ranting pinus hitam mini menggunakan gunting baja tradisional di meja kayu bengkel dengan kawat tembaga',
            caption: 'Proses pemangkasan jarum & ranting bonsai pinus hitam menggunakan gunting khusus dan kawat tembaga pembentuk.',
          },
          {
            type: 'table',
            headers: ['Elemen Penilaian', 'Apa yang Dilihat Kolektor'],
            rows: [
              ['Nebari (Akar permukaan)', 'Akar menyebar seimbang mencengkeram tanah seperti pohon tua raksasa'],
              ['Tachiagari (Pangkal batang)', 'Batang bawah kokoh dan makin mengecil halus ke puncak'],
              ['Percabangan & Silhouette', 'Bentuk segitiga asimetris alami dengan ruang kosong agar cahaya masuk'],
              ['Harmoni Pot', 'Warna, bentuk & kedalaman pot menyatu dengan karakter pohon'],
            ],
          },
        ],
      },
      {
        heading: '2. Cara Mulai Hobi Bonsai dari Pemula',
        body: [
          'Gak perlu langsung beli pohon puluhan juta! Mulai dari bibit murah jenis tahan banting (ficus, serut, atau pinus muda), pelajari irama penyiraman sesuai musim, dan jangan buru-buru melilit kawat terlalu ketat sampai melukai kulit batang.',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Gak perlu langsung beli pohon puluhan juta! Mulai dari bibit murah jenis tahan banting (ficus, serut, atau pinus muda), pelajari irama penyiraman sesuai musim, dan jangan buru-buru melilit kawat terlalu ketat sampai melukai kulit batang.',
          },
        ],
      },
    ],
  },

  'art-sejarah-singkat': {
    readMinutes: 10,
    sections: [
      {
        heading: '1. Timeline Cepat dari Zaman Samurai ke Jepang Modern',
        body: [
          'Biar gak pusing baca sejarah kaku, ini rangkuman kronologis 5 babak utama yang ngebentuk wajah Jepang hari ini — dari kastil samurai sampe kereta peluru Shinkansen!',
        ],
        blocks: [
          {
            type: 'table',
            headers: ['Era', 'Periode', 'Inti Peristiwa & Pengaruh ke Sekarang'],
            rows: [
              ['Heian', '794–1185', 'Ibu kota di Kyoto; lahirnya tulisan Hiragana, kimono klasik & sastra istana'],
              ['Sengoku & Azuchi', '1467–1600', 'Perang saudara antar daimyo & kastil megah (Oda Nobunaga, Toyotomi Hideyoshi)'],
              ['Edo (Tokugawa)', '1603–1868', 'Jepang tutup diri 200+ tahun — budaya kabuki, ukiyo-e, sushi & tata krama meledak'],
              ['Meiji Restoration', '1868–1912', 'Akhir era samurai; modernisasi kilat kereta api, sekolah wajib & industri Barat'],
              ['Showa – Reiwa', '1926–sekarang', 'Bangkit pasca-PD II jadi raksasa teknologi, anime, robotika & budaya pop global'],
            ],
          },
        ],
      },
      {
        heading: '2. Kenapa Sejarah Ini Masih Kelihatan di Jalanan Jepang?',
        body: [
          'Di satu kota kamu bisa lihat kuil era Edo berdiri tenang tepat di samping gedung kaca futuristik — inilah efek unik cara Jepang merawat tradisi sambil terus ngebut ke masa depan.',
        ],
        blocks: [
          {
            type: 'paragraph',
            text: 'Di satu kota kamu bisa lihat kuil era Edo berdiri tenang tepat di samping gedung kaca futuristik — inilah efek unik cara Jepang merawat tradisi sambil terus ngebut ke masa depan.',
          },
        ],
      },
    ],
  },

  'art-hobi-orang-jepang': {
    readMinutes: 8,
    sections: [
      {
        heading: '1. Lima Hobi Populer yang Gampang Kamu Ikutin di Jepang',
        body: [
          'Di balik citra pekerja keras, orang Jepang tuh jago banget nyelam ke hobi unik buat pelepas stres abis pulang kantor!',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              'Gunpla (Gundam Plastic Model): ngerakit robot detail tanpa lem — banyak yang punya sudut meja khusus buat ngecat & weathering.',
              'Gachapon: mesin kapsul mainan super niat yang tersebar dari stasiun kecil sampe gedung bertingkat di Akihabara.',
              'Onsen & Sento (pemandian air panas): ritual relaksasi mingguan — ingat wajib mandi bersih dulu sebelum nyemplung & tanpa baju renang!',
              'Oshikatsu (dukung idola/karakter favorit): dari ngumpulin acrylic stand, nonton konser, sampe cafe kolaborasi.',
              'Goshuin-cho: buku stempel kaligrafi unik yang dikumpulin tiap berkunjung ke kuil Shinto/Buddha di seluruh Jepang.',
            ],
          },
        ],
      },
    ],
  },

  'art-5-mainan-jepang-ngangenin': {
    readMinutes: 8,
    sections: [
      {
        heading: '1. Lima Mainan Klasik Jepang yang Bikin Nostalgia',
        body: [
          'Bahkan sebelum era PS5 dan Switch, mainan sederhana dari Jepang udah nemenin masa kecil banyak generasi di Indonesia maupun Jepang.',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              '1. Tamagotchi (1996): piaraan digital gantungan kunci yang bikin sekelas panik kalau bunyi minta makan pas pelajaran!',
              '2. Tamiya Mini 4WD: rakit dinamo, ganti roller, lalu adu cepat di trek plastik tiga jalur.',
              '3. Kendama: mainan kayu bola-tali yang kelihatannya gampang padahal butuh fokus & kelincahan tinggi.',
              '4. Beyblade: gasing tempur logam & plastik yang meledak bareng serial animenya.',
              '5. Origami & Daruma Otoshi: permainan tradisional tanpa baterai yang ngelatih kesabaran tangan.',
            ],
          },
        ],
      },
    ],
  },

  'art-5-tempat-keren-di-anime': {
    readMinutes: 9,
    sections: [
      {
        heading: '1. Lima Lokasi Asli yang Dipakai Jadi Latar Anime Ikonik',
        body: [
          'Salah satu alasan wisata Jepang disebut Seichi Junrei (ziarah lokasi anime) tuh karena banyak studio beneran nggambar ulang sudut jalan asli sampai tiang listrik dan rambunya!',
        ],
        blocks: [
          {
            type: 'table',
            headers: ['Lokasi Asli', 'Anime Terkenal', 'Tips Kunjungan'],
            rows: [
              ['Tangga Suga Shrine (Yotsuya, Tokyo)', 'Kimi no Na wa (Your Name)', 'Datang pagi biar sepi & hormati warga sekitar'],
              ['Stasiun Kamakurakomae', 'Slam Dunk', 'Hati-hati jangan berdiri di tengah rel/jalan raya'],
              ['Kota Oarai (Ibaraki)', 'Girls und Panzer', 'Penuh panel karakter & dukungan warga lokal'],
              ['Kawasan Takayama & Hida (Gifu)', 'Kimi no Na wa / Hyouka', 'Cocok dipadukan sama wisata kota tua Edo'],
              ['Shinjuku & Shibuya (Tokyo)', 'Jujutsu Kaisen, Weathering With You', 'Paling ikonik dinikmati saat lampu malam menyala'],
            ],
          },
        ],
      },
    ],
  },

  'art-kucing-dan-jepang': {
    readMinutes: 8,
    sections: [
      {
        heading: '1. Dari Maneki-neko sampai Pulau Kucing (Tashirojima)',
        body: [
          'Hubungan Jepang sama kucing tuh udah berabad-abad! Mulai dari zaman Edo ketika kucing dihormati karena ngelindungin gulungan sutra dan naskah buku dari tikus, sampai lahirnya ikon kucing melambai pembawa rezeki Maneki-neko (招き猫).',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              'Tangan kanan naik = dipercaya narik rezeki uang; tangan kiri naik = narik pengunjung/pelanggan toko.',
              'Neko no Hi (Hari Kucing): dirayakan tiap 22 Februari (2-2-2, karena angka 2 dibaca "ni" yang mirip suara kucing "nyan"!).',
              'Tama si Kepala Stasiun: kucing betina di Stasiun Kishi (Wakayama) yang sukses nyelametin jalur kereta lokal dari kebangkrutan karena viral didatangi turis.',
              'Tashirojima & Aoshima: pulau kecil yang jumlah kucingnya jauh lebih banyak dari penduduk manusianya.',
            ],
          },
        ],
      },
    ],
  },

  'art-sejarah-anime-casual': {
    readMinutes: 9,
    sections: [
      {
        heading: '1. Gimana Sih Anime Bisa dari Gambar Kertas Jadi Raksasa Global?',
        body: [
          'Gampangnya gini: jauh sebelum ada Crunchyroll atau Netflix, akar gaya visual Jepang udah mulai dari gulungan lukisan lucu zaman dulu (Chojugiga) dan cetak kayu Ukiyo-e era Edo. Baru tahun 1960-an, Osamu Tezuka bikin Astro Boy (Tetsuwan Atom) buat TV — dari situ industri anime mingguan dengan mata besar ekspresif mulai ngebut!',
        ],
        blocks: [
          {
            type: 'table',
            headers: ['Era', 'Ciri Khas & Karya Kunci'],
            rows: [
              ['1960-an', 'Lahirnya format TV seri mingguan (Astro Boy, Speed Racer)'],
              ['1980-an', 'Era keemasan mecha & Studio Ghibli (Gundam, Akira, Totoro)'],
              ['1990-an–2000-an', 'Ledakan global di TV dunia (Dragon Ball, Sailormoon, One Piece, Naruto)'],
              ['2010-an–Sekarang', 'Era streaming & film bioskop pecah rekor (Your Name, Demon Slayer, Jujutsu Kaisen)'],
            ],
          },
          {
            type: 'paragraph',
            text: 'Yang bikin anime susah disaingi tuh keberaniannya bikin cerita buat SEMUA umur — bukan cuma buat anak kecil! Dari masak-masak, voli, sejarah pandai besi, sampe sci-fi filosofis semuanya ada.',
          },
        ],
      },
    ],
  },

  'art-5-alasan-harus-ke-jepang': {
    readMinutes: 8,
    sections: [
      {
        heading: '1. Lima Alasan Kenapa Jepang Wajib Masuk Bucket List',
        body: [
          'Baik buat liburan singkat, belajar bahasa, maupun ngejar karier, ini lima hal yang bikin banyak orang selalu kangen balik lagi ke Jepang:',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              '1. Transportasi & keamanan kelas dunia — jalan sendiri malam hari di kota besar pun tetap terasa tenang.',
              '2. Empat musim yang beneran kontras — sakura pink, kembang api musim panas, maple merah, dan salju tebal Hokkaido.',
              '3. Surga kuliner semua budget — dari onigiri konbini ¥150 yang enak sampai ramen lokal legendaris.',
              '4. Perpaduan ekstrem tradisi & modern — pagi di kuil tenang berusia ratusan tahun, malam di lampu neon Shinjuku.',
              '5. Peluang belajar & karier terbuka lebar buat WNI yang siap disiplin dan kuasai bahasanya.',
            ],
          },
        ],
      },
    ],
  },

  'art-kendou-guide': {
    readMinutes: 9,
    sections: [
      {
        heading: '1. Mengenal Kendou (剣道): Jalan Pedang Bambu & Mental',
        body: [
          'Kendou bukan sekadar adu cepat mukul pakai pedang bambu (Shinai). Tujuan aslinya membentuk karakter tenang, postur tegap, dan sikap hormat lewat prinsip Rei ni hajimari, rei ni owaru (dimulai dengan hormat, diakhiri dengan hormat).',
        ],
        blocks: [
          {
            type: 'table',
            headers: ['Komponen / Poin', 'Fungsi & Aturan'],
            rows: [
              ['Shinai', 'Pedang bambu 4 bilah yang ringan & aman buat latihan penuh'],
              ['Bogu', 'Pelindung kepala (Men), badan (Do), lengan (Kote) & pinggang (Tare)'],
              ['Ippon (1 Poin sah)', 'Tebasan akurat + kiai (teriakan mantap) + zanshin (tetap waspada)'],
              ['4 Target Sah', 'Men (kepala), Kote (pergelangan tangan), Do (samping perut), Tsuki (tenggorokan)'],
            ],
          },
        ],
      },
    ],
  },

  'art-karate-guide': {
    readMinutes: 9,
    sections: [
      {
        heading: '1. Asal-Usul Okinawa & Empat Aliran Besar Karate',
        body: [
          'Karate (空手 — "tangan kosong") lahir di Kepulauan Okinawa sebagai perpaduan bela diri lokal (Te) dengan pengaruh teknik Tiongkok selatan. Baru di awal abad ke-20, Gichin Funakoshi membantu memperkenalkannya luas ke daratan utama Jepang hingga akhirnya mendunia.',
        ],
        blocks: [
          {
            type: 'table',
            headers: ['Aliran Utama', 'Karakter Khas'],
            rows: [
              ['Shotokan', 'Kuda-kuda rendah & kokoh, gerakan lurus penuh tenaga'],
              ['Goju-ryu', 'Perpaduan keras & lembut, banyak napas dalam jarak dekat'],
              ['Shito-ryu', 'Koleksi kata (jurus) paling banyak & gerakan cepat'],
              ['Wado-ryu', 'Mengutamakan hindaran tubuh & kelenturan'],
            ],
          },
          {
            type: 'paragraph',
            text: 'Latihan Karate umumnya dibagi ke tiga pilar: Kihon (teknik dasar), Kata (rangkaian jurus imajiner), dan Kumite (latihan tanding terkontrol).',
          },
        ],
      },
    ],
  },

  'art-artis-legendaris-jepang': {
    readMinutes: 9,
    sections: [
      {
        heading: '1. Figur & Musisi Jepang yang Karyanya Awet Lintas Generasi',
        body: [
          'Jepang punya deretan legenda musik & film yang pengaruhnya masih terasa sampai playlist Gen Z hari ini:',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              'Tatsuro Yamashita & Mariya Takeuchi — ikon City Pop 80-an yang viral lagi di seluruh dunia (Plastic Love!).',
              'Joe Hisaishi — komposer langganan Studio Ghibli yang bikin soundtrack Spirited Away & Totoro langsung bikin merinding.',
              'YOSHIKI / X Japan — pelopor rock visual kei yang bikin stadion penuh air mata dan energi.',
              'Akira Kurosawa — sutradara Seven Samurai yang teknik kameranya menginspirasi Star Wars sampai film Hollywood modern.',
              'Utada Hikaru — penghubung era J-Pop akhir 90-an (First Love) sampai soundtrack game legendaris Kingdom Hearts.',
            ],
          },
        ],
      },
    ],
  },

  'art-5-artis-masuk-anime-ikonik': {
    readMinutes: 8,
    sections: [
      {
        heading: '1. Lima Figur Asli yang Pernah Muncul Jadi Karakter Anime',
        body: [
          'Gak cuma ngisi suara atau bikin OST, beberapa artis & figur asli Jepang bahkan muncul langsung sebagai cameo atau versi animasi di serial ikonik!',
        ],
        blocks: [
          {
            type: 'bullets',
            items: [
              '1. L’Arc-en-Ciel / Hyde & band rock Jepang yang sering muncul di cameo atau kolaborasi spesial musik anime.',
              '2. AKB48 — menginspirasi karakter & bahkan tampil lewat adaptasi dunia anime idol AKB0048.',
              '3. Shinzo Abe (eks PM Jepang) — ikonik banget saat tampil dalam kostum Mario di penutupan Olimpiade Rio menuju Tokyo.',
              '4. Shohei Ohtani & atlet Jepang — jadi rujukan cameo olahraga di berbagai serial animasi & dokumenter pendek.',
              '5. Tatsuya Fujiwara & aktor legendaris — banyak karakter game/anime Jepang yang wajah & geraknya dimodelkan langsung dari aktor asli!',
            ],
          },
        ],
      },
    ],
  },

  'art-daftar-festival-jepang-lengkap': {
    readMinutes: 11,
    sections: [
      {
        heading: '1. Kalender Lengkap Festival Jepang (Januari – Desember)',
        body: [
          'Simpan tabel ini kalau kamu lagi nyusun itinerary liburan atau pengen ngerasain matsuri asli di sekitar tempat kerjamu di Jepang — lengkap dengan bulan, lokasi, dan dresscode paling pas!',
        ],
        blocks: [
          {
            type: 'table',
            headers: ['Bulan', 'Festival', 'Lokasi', 'Dresscode / Catatan'],
            rows: [
              ['Januari', 'Hatsumode', 'Seluruh Jepang', 'Mantel musim dingin tebal / kimono'],
              ['Februari', 'Sapporo Snow Festival', 'Odori Park, Hokkaido', 'Jaket parka, heattech, sepatu salju anti-selip'],
              ['Maret–April', 'Hanami (Sakura)', 'Ueno, Kyoto, Yoshino', 'Jaket ringan spring + alas piknik'],
              ['Mei', 'Sanja Matsuri & Kanda Matsuri', 'Asakusa / Kanda, Tokyo', 'Baju kasual adem + sepatu jalan nyaman'],
              ['Juli', 'Gion Matsuri', 'Kyoto', 'Yukata musim panas atau baju tipis menyerap keringat'],
              ['Juli', 'Sumidagawa Hanabi', 'Tokyo', 'Yukata + kipas lipat + datang lebih awal'],
              ['Agustus', 'Aomori Nebuta & Awa Odori', 'Aomori / Tokushima', 'Yukata atau kostum Haneto (bisa sewa)'],
              ['September', 'Kishiwada Danjiri', 'Osaka', 'Baju kasual sporty (area ramai lari cepat)'],
              ['Oktober', 'Jidai Matsuri & Takayama Autumn', 'Kyoto / Gifu', 'Outer ringan / hoodie musim gugur'],
              ['November', 'Tori no Ichi', 'Shinjuku / Asakusa', 'Jaket hangat sedang + bawa uang tunai'],
              ['Desember', 'Chichibu Night Festival', 'Saitama', 'Mantel winter + syal + sarung tangan (malam beku!)'],
            ],
          },
        ],
      },
    ],
  },
};
