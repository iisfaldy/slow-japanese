import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

interface ShogiTutorialCarouselProps {
  open: boolean;
  onClose: () => void;
  onComplete?: () => void;
}

interface SlideDef {
  title: string;
  subtitle: string;
  summary: string;
  points: string[];
  renderVisual: () => React.ReactNode;
}

// Crisp mini pentagonal koma piece helper for SVG tutorial slides
const MiniKoma: React.FC<{
  x: number;
  y: number;
  kanji: string;
  size?: number;
  flipped?: boolean;
  promoted?: boolean;
}> = ({ x, y, kanji, size = 32, flipped = false, promoted = false }) => {
  const s = size / 40;
  return (
    <g transform={`translate(${x}, ${y}) ${flipped ? 'rotate(180)' : ''} scale(${s})`}>
      <polygon
        points="0,-19 14,-10 17,18 -17,18 -14,-10"
        fill="#F4D594"
        stroke="#4A2E14"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <text
        x="0"
        y="3"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={kanji.length > 1 ? '13' : '19'}
        fontWeight="900"
        fill={promoted ? '#B91C1C' : '#18181B'}
        className="jp-font"
      >
        {kanji}
      </text>
    </g>
  );
};

// Reusable 5x5 movement diagram grid matching the user's attached reference style
const MoveMiniGrid: React.FC<{
  label: string;
  kanji: string;
  center: [number, number];
  highlights: [number, number][];
}> = ({ label, kanji, center, highlights }) => {
  const cell = 18;
  const set = new Set(highlights.map(([r, c]) => `${r}-${c}`));
  return (
    <div className="flex flex-col items-center gap-1">
      <svg viewBox="0 0 92 92" className="w-[78px] h-[78px] sm:w-[88px] sm:h-[88px]">
        {Array.from({ length: 5 }).map((_, r) =>
          Array.from({ length: 5 }).map((__, c) => {
            const hl = set.has(`${r}-${c}`);
            const isCenter = center[0] === r && center[1] === c;
            return (
              <g key={`${r}-${c}`}>
                <rect
                  x={1 + c * cell}
                  y={1 + r * cell}
                  width={cell}
                  height={cell}
                  fill={hl ? '#DC2626' : '#FAF3E3'}
                  stroke="#3E240E"
                  strokeWidth="1.2"
                />
                {isCenter && (
                  <MiniKoma
                    x={1 + c * cell + cell / 2}
                    y={1 + r * cell + cell / 2}
                    kanji={kanji}
                    size={15}
                  />
                )}
              </g>
            );
          })
        )}
      </svg>
      <span className="text-[10px] font-bold text-zinc-800">{label}</span>
    </div>
  );
};

const SLIDES: SlideDef[] = [
  {
    title: '1. Tujuan Permainan (Objektif)',
    subtitle: 'Skakmat Raja Lawan — Tsumi (詰み)',
    summary:
      'Sama seperti catur Barat, tujuan utamamu adalah menjebak Raja lawan (王将 / 玉将) agar tidak memiliki satu pun petak aman untuk menghindar.',
    points: [
      'Menyerang Raja secara langsung disebut Oute (王手 / Skak).',
      'Jika Raja lawan tidak bisa kabur, menutup, atau memakan penyerang, kamu menang dengan Tsumi (詰み / Skakmat).',
      'Karena bidak yang tertangkap bisa dipakai lagi, serangan kombinasi di sekitar Raja sangat mematikan!',
    ],
    renderVisual: () => (
      <div className="bg-[#DCEBF4] rounded-2xl p-4 flex items-center justify-center border border-sky-200">
        <svg viewBox="0 0 280 180" className="w-full max-w-[300px] h-auto">
          {Array.from({ length: 4 }).map((_, r) =>
            Array.from({ length: 6 }).map((__, c) => {
              const danger = (r === 0 && c >= 3) || (r === 1 && c >= 3) || (r === 2 && c === 3);
              return (
                <rect
                  key={`${r}-${c}`}
                  x={10 + c * 42}
                  y={10 + r * 40}
                  width={42}
                  height={40}
                  fill={danger ? '#DC2626' : '#FAF3E3'}
                  stroke="#3E240E"
                  strokeWidth="1.6"
                />
              );
            })
          )}
          <MiniKoma x={10 + 4 * 42 + 21} y={10 + 0 * 40 + 20} kanji="王将" size={34} flipped />
          <MiniKoma x={10 + 3 * 42 + 21} y={10 + 3 * 40 + 20} kanji="飛車" size={34} />
          <MiniKoma x={10 + 2 * 42 + 21} y={10 + 2 * 40 + 20} kanji="角行" size={34} />
          <MiniKoma x={10 + 5 * 42 + 21} y={10 + 2 * 40 + 20} kanji="歩兵" size={34} />
        </svg>
      </div>
    ),
  },
  {
    title: '2. Jumlah Bidak Shogi',
    subtitle: 'Total 20 Bidak Per Pemain (40 di Papan)',
    summary:
      'Setiap pemain memiliki 8 jenis bidak kayu berbentuk segilima dengan jumlah tetap. Arah ujung lancip menentukan milik siapa bidak tersebut!',
    points: [
      'Pion (歩兵) ×9 · Tombak (香車) ×2 · Kuda (桂馬) ×2 · Perak (銀将) ×2',
      'Jenderal Emas (金将) ×2 · Gajah (角行) ×1 · Benteng (飛車) ×1 · Raja (王将/玉将) ×1',
      'Semua bidak berwarna sama — gunakan arah hadap dan huruf kanji untuk membedakan Sente & Gote.',
    ],
    renderVisual: () => (
      <div className="bg-[#DCEBF4] rounded-2xl p-4 border border-sky-200 grid grid-cols-4 gap-3 text-center">
        {[
          ['歩兵', 'Pion ×9'],
          ['香車', 'Tombak ×2'],
          ['桂馬', 'Kuda ×2'],
          ['銀将', 'Perak ×2'],
          ['金将', 'Emas ×2'],
          ['角行', 'Gajah ×1'],
          ['飛車', 'Benteng ×1'],
          ['玉将', 'Raja ×1'],
        ].map(([k, lbl]) => (
          <div key={lbl} className="flex flex-col items-center gap-1">
            <svg viewBox="0 0 46 46" className="w-12 h-12">
              <MiniKoma x={23} y={24} kanji={k} size={38} />
            </svg>
            <span className="text-[11px] font-extrabold text-zinc-900">{lbl}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: '3. Kekuatan & Gerakan Bidak',
    subtitle: 'Petak Merah = Arah Gerak Legal',
    summary:
      'Kenali arah langkah seluruh 8 bidak dasar Shogi. Hanya Kuda (桂馬) yang mampu melompati bidak lain!',
    points: [
      'Raja melangkah 1 petak ke segala arah; Emas 1 petak kecuali diagonal belakang.',
      'Perak melangkah 1 petak ke depan lurus + 4 arah diagonal.',
      'Benteng & Gajah meluncur bebas tanpa batas seperti di catur Barat.',
    ],
    renderVisual: () => (
      <div className="bg-[#DCEBF4] rounded-2xl p-3 border border-sky-200 grid grid-cols-4 gap-2 justify-items-center">
        <MoveMiniGrid label="Pion" kanji="歩" center={[2, 2]} highlights={[[1, 2]]} />
        <MoveMiniGrid label="Tombak" kanji="香" center={[4, 2]} highlights={[[0, 2], [1, 2], [2, 2], [3, 2]]} />
        <MoveMiniGrid label="Kuda" kanji="桂" center={[3, 2]} highlights={[[1, 1], [1, 3]]} />
        <MoveMiniGrid label="Perak" kanji="銀" center={[2, 2]} highlights={[[1, 1], [1, 2], [1, 3], [3, 1], [3, 3]]} />
        <MoveMiniGrid label="Emas" kanji="金" center={[2, 2]} highlights={[[1, 1], [1, 2], [1, 3], [2, 1], [2, 3], [3, 2]]} />
        <MoveMiniGrid label="Gajah" kanji="角" center={[2, 2]} highlights={[[0, 0], [1, 1], [3, 3], [4, 4], [0, 4], [1, 3], [3, 1], [4, 0]]} />
        <MoveMiniGrid label="Benteng" kanji="飛" center={[2, 2]} highlights={[[0, 2], [1, 2], [3, 2], [4, 2], [2, 0], [2, 1], [2, 3], [2, 4]]} />
        <MoveMiniGrid label="Raja" kanji="王" center={[2, 2]} highlights={[[1, 1], [1, 2], [1, 3], [2, 1], [2, 3], [3, 1], [3, 2], [3, 3]]} />
      </div>
    ),
  },
  {
    title: '4. Tata Letak Awal (9×9)',
    subtitle: 'Simetris Tiga Baris Terdepan',
    summary:
      'Semua bidak disusun rapi di 3 baris paling dekat dengan pemain. Perhatikan posisi Benteng & Gajah di baris kedua yang saling menyilang!',
    points: [
      'Baris belakang: 香 · 桂 · 銀 · 金 · 王 · 金 · 銀 · 桂 · 香.',
      'Baris kedua: Gajah (角) di kiri, Benteng (飛) di kanan (dilihat dari sudut pandang pemain).',
      'Baris ketiga: Deretan penuh 9 Pion (歩) menutup seluruh kolom 9 hingga 1.',
    ],
    renderVisual: () => (
      <div className="bg-[#DCEBF4] rounded-2xl p-3 border border-sky-200 flex justify-center">
        <svg viewBox="0 0 272 272" className="w-full max-w-[235px] h-auto">
          {Array.from({ length: 9 }).map((_, r) =>
            Array.from({ length: 9 }).map((__, c) => (
              <rect
                key={`${r}-${c}`}
                x={1 + c * 30}
                y={1 + r * 30}
                width={30}
                height={30}
                fill={r < 3 ? '#FDE6C4' : r >= 6 ? '#F6DEB3' : '#FAF3E3'}
                stroke="#4A2E14"
                strokeWidth="1"
              />
            ))
          )}
          {['香', '桂', '銀', '金', '王', '金', '銀', '桂', '香'].map((k, c) => (
            <React.Fragment key={c}>
              <MiniKoma x={16 + c * 30} y={16} kanji={k} size={23} flipped />
              <MiniKoma x={16 + c * 30} y={256} kanji={k === '王' ? '玉' : k} size={23} />
              <MiniKoma x={16 + c * 30} y={76} kanji="歩" size={23} flipped />
              <MiniKoma x={16 + c * 30} y={196} kanji="歩" size={23} />
            </React.Fragment>
          ))}
          <MiniKoma x={16 + 1 * 30} y={46} kanji="飛" size={23} flipped />
          <MiniKoma x={16 + 7 * 30} y={46} kanji="角" size={23} flipped />
          <MiniKoma x={16 + 1 * 30} y={226} kanji="角" size={23} />
          <MiniKoma x={16 + 7 * 30} y={226} kanji="飛" size={23} />
        </svg>
      </div>
    ),
  },
  {
    title: '5. Cara Promosi (Nari / 成り)',
    subtitle: 'Zona 3 Baris Terjauh Lawan',
    summary:
      'Begitu bidakmu bergerak masuk, di dalam, atau keluar dari 3 baris terakhir sisi lawan, kamu boleh membalik bidak menjadi sisi kanji MERAH yang lebih kuat!',
    points: [
      'Pion, Tombak, Kuda, dan Perak yang promosi semuanya bergerak seperti Jenderal Emas (金).',
      'Benteng promosi (龍王 / Naga) dapat meluncur + 1 petak diagonal; Gajah promosi (龍馬 / Kuda Naga) + 1 petak lurus!',
      'Wajib promosi jika Pion/Tombak sampai baris paling ujung, atau Kuda sampai 2 baris terakhir.',
    ],
    renderVisual: () => (
      <div className="bg-[#DCEBF4] rounded-2xl p-4 border border-sky-200 flex flex-col items-center gap-3">
        <div className="grid grid-cols-3 gap-2 w-full max-w-[300px]">
          {[
            ['歩', 'と', 'Pion → Tokin'],
            ['飛', '龍', 'Benteng → Naga'],
            ['角', '馬', 'Gajah → Kuda Naga'],
          ].map(([base, pro, lbl]) => (
            <div key={lbl} className="bg-white/85 rounded-xl p-2 flex flex-col items-center gap-1 border border-sky-200">
              <div className="flex items-center gap-1">
                <svg viewBox="0 0 36 36" className="w-8 h-8">
                  <MiniKoma x={18} y={19} kanji={base} size={30} />
                </svg>
                <span className="text-red-600 font-black text-xs">→</span>
                <svg viewBox="0 0 36 36" className="w-8 h-8">
                  <MiniKoma x={18} y={19} kanji={pro} size={30} promoted />
                </svg>
              </div>
              <span className="text-[10px] font-bold text-zinc-800 text-center">{lbl}</span>
            </div>
          ))}
        </div>
        <p className="text-[11px] font-semibold text-red-700">
          Catatan: Raja (王) dan Jenderal Emas (金) tidak bisa dipromosikan.
        </p>
      </div>
    ),
  },
  {
    title: '6. Aturan Drop (Komadai / 駒台)',
    subtitle: 'Bidak Tertangkap Hidup Kembali!',
    summary:
      'Inilah jiwa permainan Shogi! Bidak lawan yang kamu tangkap disimpan di meja Komadai dan boleh dijatuhkan kembali ke papan pada giliranmu sebagai bidak milikmu sendiri.',
    points: [
      'Selalu dijatuhkan dalam kondisi belum promosi ke petak kosong mana pun.',
      'Nifu (二歩): Dilarang menaruh 2 Pion belum promosi dalam 1 kolom vertikal.',
      'Uchifuzume: Dilarang menjatuhkan Pion yang langsung menyebabkan skakmat seketika.',
      'Dilarang menjatuhkan bidak di petak tanpa langkah legal (Pion/Tombak baris akhir, Kuda 2 baris akhir).',
    ],
    renderVisual: () => (
      <div className="bg-[#DCEBF4] rounded-2xl p-4 border border-sky-200 flex items-center justify-center gap-4">
        <div className="bg-[#5C3A1E] text-amber-200 rounded-xl px-4 py-3 text-center">
          <div className="text-[10px] font-bold mb-1">Komadai (Tangan)</div>
          <div className="flex items-center justify-center gap-1">
            <svg viewBox="0 0 36 36" className="w-9 h-9">
              <MiniKoma x={18} y={19} kanji="金" size={30} />
            </svg>
            <svg viewBox="0 0 36 36" className="w-9 h-9">
              <MiniKoma x={18} y={19} kanji="歩" size={30} />
            </svg>
          </div>
        </div>
        <div className="text-2xl font-black text-sky-700">➔</div>
        <div className="bg-[#FAF3E3] border-2 border-[#4A2E14] rounded-xl p-2 grid grid-cols-3 gap-1">
          {Array.from({ length: 9 }).map((_, i) => (
            <div
              key={i}
              className={`w-8 h-8 border border-[#5A3A1E]/50 flex items-center justify-center rounded-sm ${
                i === 4 ? 'bg-emerald-200 ring-2 ring-emerald-700' : ''
              }`}
            >
              {i === 4 && (
                <svg viewBox="0 0 30 30" className="w-7 h-7">
                  <MiniKoma x={15} y={16} kanji="金" size={24} />
                </svg>
              )}
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    title: '7. Perbedaan Shogi vs Catur Biasa',
    subtitle: 'Biar Tidak Salah Strategi Saat Bermain',
    summary:
      'Meskipun sama-sama permainan strategi Raja, Shogi terasa jauh lebih dinamis dan jarang berakhir seri dibandingkan catur Barat.',
    points: [
      'Ukuran papan: Shogi 9×9 (81 petak) vs Catur 8×8 (64 petak).',
      'Jumlah Benteng & Gajah: Shogi masing-masing 1 vs Catur masing-masing 2.',
      'Gerakan Pion: Pion Shogi memakan lurus ke depan; Pion Catur memakan diagonal.',
      'Drop Rule: Hanya di Shogi kamu boleh menghidupkan kembali bidak yang tertangkap!',
    ],
    renderVisual: () => (
      <div className="bg-[#DCEBF4] rounded-2xl p-4 border border-sky-200 grid grid-cols-2 gap-3 text-center">
        <div className="bg-white/90 rounded-xl p-3 space-y-2 border border-sky-200">
          <div className="text-xs font-black text-amber-800">Shogi (将棋)</div>
          <div className="text-[11px] text-zinc-700 space-y-1 font-semibold">
            <div>Papan 9×9</div>
            <div>1 Benteng · 1 Gajah</div>
            <div>Pion makan lurus ⬆️</div>
            <div className="text-emerald-700">Bidak bisa di-drop!</div>
          </div>
        </div>
        <div className="bg-white/90 rounded-xl p-3 space-y-2 border border-sky-200">
          <div className="text-xs font-black text-zinc-800">Catur Barat</div>
          <div className="text-[11px] text-zinc-700 space-y-1 font-semibold">
            <div>Papan 8×8</div>
            <div>2 Benteng · 2 Gajah</div>
            <div>Pion makan diagonal ↗️↖️</div>
            <div className="text-red-700">Bidak mati selamanya</div>
          </div>
        </div>
      </div>
    ),
  },
  {
    title: "8. Do's & Don'ts Shogi",
    subtitle: 'Kebiasaan Juara untuk Pemula',
    summary:
      'Ingat panduan cepat ini setiap kali bertanding agar pertahanan Rajamu rapat dan serangan selalu tajam!',
    points: [
      'DO: Bangun pertahanan Raja (benteng/Yagura) dengan Emas & Perak sejak awal.',
      'DO: Simpan bidak di Komadai untuk ancaman mendadak di sekitar Raja lawan.',
      "DON'T: Jangan asal mempromosikan Perak bila langkah mundur diagonal masih dibutuhkan.",
      "DON'T: Jangan lupa memeriksa ancaman Nifu atau membuka jalur Raja sendiri saat menyerang!",
    ],
    renderVisual: () => (
      <div className="bg-[#DCEBF4] rounded-2xl p-4 border border-sky-200 grid grid-cols-2 gap-3">
        <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-3 space-y-1">
          <div className="text-xs font-black text-emerald-800">✓ LAKUKAN (DO)</div>
          <ul className="text-[11px] text-emerald-950 space-y-1 list-disc pl-3.5">
            <li>Lindungi Raja sejak awal</li>
            <li>Kuasai petak tengah</li>
            <li>Aktifkan Benteng & Gajah</li>
          </ul>
        </div>
        <div className="bg-rose-50 border border-rose-300 rounded-xl p-3 space-y-1">
          <div className="text-xs font-black text-rose-800">✕ HINDARI (DON&apos;T)</div>
          <ul className="text-[11px] text-rose-950 space-y-1 list-disc pl-3.5">
            <li>Biarkan Raja sendirian</li>
            <li>Taruh 2 pion sekolom (Nifu)</li>
            <li>Buang bidak tanpa perhitungan</li>
          </ul>
        </div>
      </div>
    ),
  },
];

export const ShogiTutorialCarousel: React.FC<ShogiTutorialCarouselProps> = ({
  open,
  onClose,
  onComplete,
}) => {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setIdx((i) => (i + 1) % SLIDES.length);
      if (e.key === 'ArrowLeft') setIdx((i) => (i - 1 + SLIDES.length) % SLIDES.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  const slide = SLIDES[idx];
  const isLast = idx === SLIDES.length - 1;

  return (
    <div
      className="fixed inset-0 z-[90] bg-zinc-950/75 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-xl rounded-3xl bg-white border border-zinc-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Top bar */}
        <div className="px-5 py-3.5 bg-[#6B4423] text-amber-50 flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold text-amber-200">
              Panduan Step-by-Step · Slide {idx + 1} / {SLIDES.length}
            </div>
            <h2 className="text-base sm:text-lg font-extrabold leading-tight">
              {slide.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="w-9 h-9 rounded-full bg-black/25 hover:bg-black/40 text-white flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Slide Content */}
        <div className="p-5 overflow-y-auto space-y-4">
          <div className="text-xs font-extrabold text-amber-800 uppercase tracking-wide">
            {slide.subtitle}
          </div>

          {slide.renderVisual()}

          <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed font-medium">
            {slide.summary}
          </p>

          <ul className="space-y-1.5 text-xs text-zinc-600 list-disc pl-5 leading-relaxed">
            {slide.points.map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>
        </div>

        {/* Rounded Arrow Navigation Footer */}
        <div className="px-5 py-3.5 bg-zinc-50 border-t border-zinc-200 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setIdx((i) => (i - 1 + SLIDES.length) % SLIDES.length)}
            aria-label="Slide sebelumnya"
            className="w-10 h-10 rounded-full bg-white border-2 border-zinc-900 hover:bg-zinc-100 text-zinc-950 flex items-center justify-center transition-transform active:scale-90 shrink-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-1.5">
            {SLIDES.map((s, i) => (
              <button
                key={s.title}
                type="button"
                aria-label={`Ke slide ${i + 1}`}
                onClick={() => setIdx(i)}
                className={`h-2 rounded-full transition-all ${
                  i === idx ? 'w-6 bg-zinc-950' : 'w-2 bg-zinc-300 hover:bg-zinc-500'
                }`}
              />
            ))}
          </div>

          {isLast ? (
            <button
              type="button"
              onClick={() => {
                onComplete?.();
                onClose();
              }}
              className="px-4 h-10 rounded-full bg-zinc-950 hover:bg-zinc-800 text-[#FFD21E] text-xs font-extrabold whitespace-nowrap shrink-0"
            >
              Selesai ✓
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIdx((i) => (i + 1) % SLIDES.length)}
              aria-label="Slide berikutnya"
              className="w-10 h-10 rounded-full bg-zinc-950 hover:bg-zinc-800 text-[#FFD21E] flex items-center justify-center transition-transform active:scale-90 shrink-0"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
