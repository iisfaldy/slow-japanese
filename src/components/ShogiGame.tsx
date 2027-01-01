import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Flag,
  HelpCircle,
  Play,
  RotateCcw,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  HAND_ORDER,
  JAPANESE_RANKS,
  SHOGI_FILES,
  SHOGI_PIECE_META,
  applyMove,
  createInitialShogiState,
  findKing,
  getLegalDropsForPiece,
  getLegalMovesForSquare,
  isKingInCheck,
  pickAiMove,
  type ShogiBoard,
  type ShogiMove,
  type ShogiPiece,
  type ShogiPieceType,
  type ShogiSide,
  type ShogiState,
} from '../utils/shogiEngine';
import {
  recordShogiResult,
  recordShogiTutorialComplete,
} from '../utils/achievements';
import { ShogiTutorialCarousel } from './ShogiTutorialCarousel';

interface ShogiGameProps {
  initialMode?: 'play' | 'tutorial';
  onLogStudyMinutes?: (mins: number) => void;
  layoutMode?: 'mobile' | 'desktop';
}

function playKomaClack(muted: boolean, heavy = false) {
  if (muted || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(heavy ? 310 : 420, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.055);
    gain.gain.setValueAtTime(heavy ? 0.28 : 0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.08);
    window.setTimeout(() => void ctx.close(), 120);
  } catch {
    // ignore audio block
  }
}

const KomaPiece: React.FC<{
  piece: ShogiPiece;
  showLabels: boolean;
  compact?: boolean;
}> = ({ piece, showLabels, compact = false }) => {
  const meta = SHOGI_PIECE_META[piece.type];
  const isGote = piece.side === 'gote';
  const glyph = piece.promoted
    ? meta.promotedKanji
    : isGote && meta.goteKanji
    ? meta.goteKanji
    : meta.kanji;
  const subLabel = piece.promoted ? meta.promotedRomaji : meta.romaji;

  return (
    <div
      className={`relative flex items-center justify-center w-full h-full transition-transform duration-150 ${
        isGote ? 'rotate-180' : ''
      }`}
    >
      <svg
        viewBox="0 0 60 66"
        className={compact ? 'w-7 h-8' : 'w-[86%] h-[86%] drop-shadow-[0_2px_1.5px_rgba(40,20,0,0.38)]'}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`komaWood-${piece.side}-${piece.promoted ? 'p' : 'n'}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FBE6B8" />
            <stop offset="60%" stopColor="#EBC680" />
            <stop offset="100%" stopColor="#D7A75A" />
          </linearGradient>
        </defs>
        <polygon
          points="30,3 50,15 56,62 4,62 10,15"
          fill={`url(#komaWood-${piece.side}-${piece.promoted ? 'p' : 'n'})`}
          stroke="#4A2E14"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <text
          x="30"
          y={showLabels && !compact ? '36' : '40'}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={showLabels && !compact ? '27' : '30'}
          fontWeight="900"
          fill={piece.promoted ? '#B91C1C' : '#18181B'}
          className="jp-font"
        >
          {glyph}
        </text>
        {showLabels && !compact && (
          <text
            x="30"
            y="53"
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="7.5"
            fontWeight="800"
            fill={piece.promoted ? '#991B1B' : '#4A2E14'}
          >
            {subLabel.slice(0, 6)}
          </text>
        )}
      </svg>
    </div>
  );
};

// 5x5 movement diagram generator matching the user's attached Shogi reference cards!
interface DiagramEntry {
  id: string;
  title: string;
  jpName: string;
  romaji: string;
  kanji: string;
  promoted?: boolean;
  desc: string;
  dots?: [number, number][]; // relative to (2,2)
  stars?: [number, number][];
  slides?: [number, number][]; // directions from (2,2)
}

const TUTORIAL_PIECES: DiagramEntry[] = [
  {
    id: 'osho',
    title: 'Raja (King)',
    jpName: '王将',
    romaji: 'Osho',
    kanji: '王',
    desc: 'Bergerak satu petak ke segala arah. Jika Raja tidak punya langkah aman dari skak, maka kalah (Tsumi).',
    dots: [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1], [0, 1],
      [1, -1], [1, 0], [1, 1],
    ],
  },
  {
    id: 'gyokusho',
    title: 'Raja Penantang',
    jpName: '玉将',
    romaji: 'Gyokusho',
    kanji: '玉',
    desc: 'Sama persis seperti Osho — bergerak satu petak ke segala arah. Umumnya digunakan oleh pemain pertama (Sente).',
    dots: [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1], [0, 1],
      [1, -1], [1, 0], [1, 1],
    ],
  },
  {
    id: 'kinsho',
    title: 'Jenderal Emas',
    jpName: '金将',
    romaji: 'Kinsho',
    kanji: '金',
    desc: 'Bergerak satu petak ke segala arah KECUALI diagonal belakang. Tidak bisa dipromosikan.',
    dots: [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1], [0, 1],
      [1, 0],
    ],
  },
  {
    id: 'ginsho',
    title: 'Jenderal Perak',
    jpName: '銀将',
    romaji: 'Ginsho',
    kanji: '銀',
    desc: 'Bergerak satu petak diagonal ke empat arah, atau satu petak lurus ke depan.',
    dots: [
      [-1, -1], [-1, 0], [-1, 1],
      [1, -1], [1, 1],
    ],
  },
  {
    id: 'narigin',
    title: 'Perak Promosi',
    jpName: '成銀',
    romaji: 'Narigin',
    kanji: '全',
    promoted: true,
    desc: 'Setelah dipromosikan, Jenderal Perak bergerak persis seperti Jenderal Emas.',
    dots: [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1], [0, 1],
      [1, 0],
    ],
  },
  {
    id: 'keima',
    title: 'Kuda (Knight)',
    jpName: '桂馬',
    romaji: 'Keima',
    kanji: '桂',
    desc: 'Melompat 2 petak ke depan + 1 ke kiri/kanan. Satu-satunya bidak yang boleh melompati bidak lain!',
    stars: [
      [-2, -1],
      [-2, 1],
    ],
  },
  {
    id: 'narikei',
    title: 'Kuda Promosi',
    jpName: '成桂',
    romaji: 'Narikei',
    kanji: '圭',
    promoted: true,
    desc: 'Setelah dipromosikan, Kuda kehilangan lompatannya dan bergerak seperti Jenderal Emas.',
    dots: [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1], [0, 1],
      [1, 0],
    ],
  },
  {
    id: 'kyosha',
    title: 'Tombak (Lance)',
    jpName: '香車',
    romaji: 'Kyosha',
    kanji: '香',
    desc: 'Meluncur lurus ke depan sejauh petak yang kosong. Tidak bisa mundur atau bergerak menyamping.',
    slides: [[-1, 0]],
  },
  {
    id: 'narikyo',
    title: 'Tombak Promosi',
    jpName: '成香',
    romaji: 'Narikyo',
    kanji: '杏',
    promoted: true,
    desc: 'Setelah dipromosikan, Tombak bergerak seperti Jenderal Emas.',
    dots: [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1], [0, 1],
      [1, 0],
    ],
  },
  {
    id: 'kakugyo',
    title: 'Uskup / Gajah',
    jpName: '角行',
    romaji: 'Kakugyo',
    kanji: '角',
    desc: 'Meluncur bebas secara diagonal ke empat arah sejauh tidak terhalang bidak lain.',
    slides: [[-1, -1], [-1, 1], [1, -1], [1, 1]],
  },
  {
    id: 'ryuma',
    title: 'Kuda Naga (Uskup Promosi)',
    jpName: '龍馬',
    romaji: 'Ryuma / Uma',
    kanji: '馬',
    promoted: true,
    desc: 'Bisa meluncur bebas secara diagonal + melangkah 1 petak ke depan/belakang/kiri/kanan!',
    slides: [[-1, -1], [-1, 1], [1, -1], [1, 1]],
    dots: [[-1, 0], [1, 0], [0, -1], [0, 1]],
  },
  {
    id: 'hisha',
    title: 'Benteng (Rook)',
    jpName: '飛車',
    romaji: 'Hisha',
    kanji: '飛',
    desc: 'Meluncur bebas ke arah lurus (depan, belakang, kiri, kanan) sejauh petak yang kosong.',
    slides: [[-1, 0], [1, 0], [0, -1], [0, 1]],
  },
  {
    id: 'ryuou',
    title: 'Raja Naga (Benteng Promosi)',
    jpName: '龍王',
    romaji: 'Ryuou / Ryu',
    kanji: '龍',
    promoted: true,
    desc: 'Bidak terkuat di Shogi: meluncur lurus bebas + melangkah 1 petak diagonal ke segala arah!',
    slides: [[-1, 0], [1, 0], [0, -1], [0, 1]],
    dots: [[-1, -1], [-1, 1], [1, -1], [1, 1]],
  },
  {
    id: 'fuhyo',
    title: 'Pion (Pawn)',
    jpName: '歩兵',
    romaji: 'Fuhyo',
    kanji: '歩',
    desc: 'Maju 1 petak lurus ke depan dan menangkap tepat di petak depannya (bukan diagonal seperti catur Barat).',
    dots: [[-1, 0]],
  },
  {
    id: 'tokin',
    title: 'Tokin (Pion Promosi)',
    jpName: 'と金',
    romaji: 'Tokin',
    kanji: 'と',
    promoted: true,
    desc: 'Pion yang berhasil promosi menjadi sangat kuat — bergerak persis seperti Jenderal Emas!',
    dots: [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1], [0, 1],
      [1, 0],
    ],
  },
];

const MovementDiagram: React.FC<{ entry: DiagramEntry }> = ({ entry }) => {
  const cellType = (r: number, c: number): 'center' | 'dot' | 'star' | 'slide-v' | 'slide-h' | 'slide-d1' | 'slide-d2' | null => {
    if (r === 2 && c === 2) return 'center';
    const dr = r - 2;
    const dc = c - 2;
    if (entry.stars?.some(([sr, sc]) => sr === dr && sc === dc)) return 'star';
    if (entry.dots?.some(([ar, ac]) => ar === dr && ac === dc)) return 'dot';
    if (entry.slides) {
      for (const [sr, sc] of entry.slides) {
        if (sr !== 0 && sc === 0 && dc === 0 && Math.sign(dr) === Math.sign(sr)) return 'slide-v';
        if (sr === 0 && sc !== 0 && dr === 0 && Math.sign(dc) === Math.sign(sc)) return 'slide-h';
        if (sr !== 0 && sc !== 0 && Math.abs(dr) === Math.abs(dc) && Math.sign(dr) === Math.sign(sr) && Math.sign(dc) === Math.sign(sc)) {
          return sr * sc > 0 ? 'slide-d1' : 'slide-d2';
        }
      }
    }
    return null;
  };

  return (
    <div className="flex items-center gap-3 shrink-0">
      {/* Large Koma Tile */}
      <div className="w-16 h-18 rounded-xl bg-[#FAF6ED] border border-zinc-300 flex items-center justify-center p-1.5">
        <svg viewBox="0 0 60 66" className="w-12 h-14">
          <polygon
            points="30,3 50,15 56,62 4,62 10,15"
            fill="#F4D59B"
            stroke="#4A2E14"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <text
            x="30"
            y="40"
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="29"
            fontWeight="900"
            fill={entry.promoted ? '#DC2626' : '#18181B'}
            className="jp-font"
          >
            {entry.kanji}
          </text>
        </svg>
      </div>

      {/* 5x5 Movement Grid */}
      <div className="grid grid-cols-5 border border-zinc-800 bg-white w-[100px] h-[100px] shrink-0">
        {Array.from({ length: 5 }).map((_, r) =>
          Array.from({ length: 5 }).map((_, c) => {
            const kind = cellType(r, c);
            return (
              <div
                key={`${r}-${c}`}
                className={`border border-zinc-300 flex items-center justify-center text-[11px] font-bold ${
                  kind && kind !== 'center' ? 'bg-amber-50' : 'bg-white'
                }`}
              >
                {kind === 'center' && (
                  <span
                    className={`jp-font text-[12px] font-black leading-none ${
                      entry.promoted ? 'text-red-600' : 'text-zinc-950'
                    }`}
                  >
                    {entry.kanji}
                  </span>
                )}
                {kind === 'dot' && (
                  <span className="w-2.5 h-2.5 rounded-full border-[1.5px] border-zinc-900 bg-white inline-block" />
                )}
                {kind === 'star' && (
                  <span className="text-amber-600 text-[12px] leading-none">★</span>
                )}
                {kind === 'slide-v' && <span className="text-zinc-900 font-black">│</span>}
                {kind === 'slide-h' && <span className="text-zinc-900 font-black">─</span>}
                {kind === 'slide-d1' && <span className="text-zinc-900 font-black">＼</span>}
                {kind === 'slide-d2' && <span className="text-zinc-900 font-black">／</span>}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

// Interactive 1-move Tsume-Shogi puzzle inside the tutorial!
function createPuzzleBoard(): ShogiBoard {
  const b: ShogiBoard = Array.from({ length: 9 }, () => Array<ShogiPiece | null>(9).fill(null));
  b[0][4] = { side: 'gote', type: 'OU', promoted: false };
  b[0][3] = { side: 'gote', type: 'GI', promoted: false };
  b[0][5] = { side: 'gote', type: 'KI', promoted: false };
  b[2][4] = { side: 'sente', type: 'KI', promoted: false };
  b[2][3] = { side: 'sente', type: 'FU', promoted: false };
  b[2][5] = { side: 'sente', type: 'FU', promoted: false };
  b[8][4] = { side: 'sente', type: 'OU', promoted: false };
  return b;
}

export const ShogiGame: React.FC<ShogiGameProps> = ({
  initialMode = 'play',
  onLogStudyMinutes,
  layoutMode = 'desktop',
}) => {
  const isMobile = layoutMode === 'mobile';
  const [tab, setTab] = useState<'play' | 'tutorial'>(initialMode);
  const [carouselOpen, setCarouselOpen] = useState(false);
  const [tutSection, setTutSection] = useState<'pieces' | 'rules' | 'puzzle'>('pieces');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [showLabels, setShowLabels] = useState(true);
  const [muted, setMuted] = useState(false);

  // Game state
  const [state, setState] = useState<ShogiState>(() => createInitialShogiState());
  const [history, setHistory] = useState<ShogiState[]>([]);
  const [selectedSq, setSelectedSq] = useState<[number, number] | null>(null);
  const [selectedHand, setSelectedHand] = useState<ShogiPieceType | null>(null);
  const [pendingPromo, setPendingPromo] = useState<{
    base: ShogiMove;
    promo: ShogiMove;
  } | null>(null);
  const [aiThinking, setAiThinking] = useState(false);
  const [recordedGameEnd, setRecordedGameEnd] = useState(false);
  const [tutorialMarkedDone, setTutorialMarkedDone] = useState(false);

  // Puzzle state (1-move mate: drop Gold on 5-二 [row 1, col 4]!)
  const [puzzleSolved, setPuzzleSolved] = useState(false);
  const [puzzleMsg, setPuzzleMsg] = useState(
    'Giliran Anda! Jatuhkan Jenderal Emas (金) dari tangan ke petak yang tepat untuk langsung skakmat (詰み)!'
  );
  const [puzzleBoard, setPuzzleBoard] = useState<ShogiBoard>(() => createPuzzleBoard());
  const [puzzlePickedGold, setPuzzlePickedGold] = useState(false);

  const aiTimerRef = useRef<number | null>(null);

  const clearAiTimer = () => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
  };

  useEffect(() => {
    return clearAiTimer;
  }, []);

  // Track legal move targets for selected square or hand piece
  const legalTargets = useMemo<ShogiMove[]>(() => {
    if (state.turn !== 'sente') return [];
    if (state.status !== 'playing' && state.status !== 'check') return [];
    if (selectedHand) {
      return getLegalDropsForPiece(state.board, state.hands, 'sente', selectedHand);
    }
    if (selectedSq) {
      return getLegalMovesForSquare(state.board, state.hands, 'sente', selectedSq[0], selectedSq[1]);
    }
    return [];
  }, [state, selectedSq, selectedHand]);

  const targetSquareMap = useMemo(() => {
    const map = new Map<string, ShogiMove[]>();
    for (const m of legalTargets) {
      const k = `${m.toRow}-${m.toCol}`;
      const list = map.get(k) || [];
      list.push(m);
      map.set(k, list);
    }
    return map;
  }, [legalTargets]);

  const commitMove = useCallback(
    (move: ShogiMove, recordUndo = true) => {
      const wasCapture = move.kind === 'move' && state.board[move.toRow][move.toCol] !== null;
      if (recordUndo) {
        setHistory((prev) => [...prev.slice(-30), state]);
      }
      const next = applyMove(state, move);
      setState(next);
      setSelectedSq(null);
      setSelectedHand(null);
      setPendingPromo(null);
      playKomaClack(muted, wasCapture || Boolean(move.promote));
      onLogStudyMinutes?.(0);
    },
    [state, muted, onLogStudyMinutes]
  );

  // Trigger AI turn when it is Gote's turn
  useEffect(() => {
    if (tab !== 'play') return;
    if (state.turn !== 'gote') return;
    if (state.status !== 'playing' && state.status !== 'check') return;

    setAiThinking(true);
    clearAiTimer();
    aiTimerRef.current = window.setTimeout(() => {
      const aiMove = pickAiMove(state, difficulty);
      setAiThinking(false);
      if (aiMove) {
        const wasCap =
          aiMove.kind === 'move' && state.board[aiMove.toRow][aiMove.toCol] !== null;
        setState((prev) => applyMove(prev, aiMove));
        playKomaClack(muted, wasCap || Boolean(aiMove.promote));
      }
    }, 520);

    return clearAiTimer;
  }, [state, tab, difficulty, muted]);

  // Record Shogi outcome into Achievements once per match
  useEffect(() => {
    if (recordedGameEnd) return;
    if (
      state.status === 'checkmate' ||
      state.status === 'sennichite' ||
      state.status === 'perpetual_check_loss'
    ) {
      setRecordedGameEnd(true);
      recordShogiResult(state.winner === 'sente');
      onLogStudyMinutes?.(2);
    }
  }, [state.status, state.winner, recordedGameEnd, onLogStudyMinutes]);

  const handleRestart = () => {
    clearAiTimer();
    setAiThinking(false);
    setState(createInitialShogiState());
    setHistory([]);
    setSelectedSq(null);
    setSelectedHand(null);
    setPendingPromo(null);
    setRecordedGameEnd(false);
  };

  const handleUndo = () => {
    if (history.length === 0 || aiThinking) return;
    clearAiTimer();
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setState(prev);
    setSelectedSq(null);
    setSelectedHand(null);
    setPendingPromo(null);
  };

  const handleResign = () => {
    if (state.status !== 'playing' && state.status !== 'check') return;
    clearAiTimer();
    setRecordedGameEnd(true);
    recordShogiResult(false);
    setState((prev) => ({
      ...prev,
      status: 'resigned',
      winner: 'gote',
      notationLog: [...prev.notationLog, '▲投了'],
    }));
  };

  const handleSquareClick = (r: number, c: number) => {
    if (aiThinking || state.turn !== 'sente') return;
    if (state.status !== 'playing' && state.status !== 'check') return;

    const matchingMoves = targetSquareMap.get(`${r}-${c}`);
    if (matchingMoves && matchingMoves.length > 0) {
      if (matchingMoves.length === 2) {
        const base = matchingMoves.find((m) => !m.promote) || matchingMoves[0];
        const promo = matchingMoves.find((m) => m.promote) || matchingMoves[1];
        setPendingPromo({ base, promo });
      } else {
        commitMove(matchingMoves[0]);
      }
      return;
    }

    const piece = state.board[r][c];
    if (piece && piece.side === 'sente') {
      setSelectedHand(null);
      setSelectedSq(selectedSq && selectedSq[0] === r && selectedSq[1] === c ? null : [r, c]);
    } else {
      setSelectedSq(null);
      setSelectedHand(null);
    }
  };

  const handleHandClick = (pieceType: ShogiPieceType) => {
    if (aiThinking || state.turn !== 'sente') return;
    if (state.status !== 'playing' && state.status !== 'check') return;
    if ((state.hands.sente[pieceType] || 0) <= 0) return;
    setSelectedSq(null);
    setSelectedHand((prev) => (prev === pieceType ? null : pieceType));
  };

  const handlePuzzleCellClick = (r: number, c: number) => {
    if (puzzleSolved || !puzzlePickedGold) return;
    if (puzzleBoard[r][c] !== null) return;
    if (r === 1 && c === 4) {
      const nb = puzzleBoard.map((row) => row.map((p) => (p ? { ...p } : null)));
      nb[1][4] = { side: 'sente', type: 'KI', promoted: false };
      setPuzzleBoard(nb);
      setPuzzleSolved(true);
      setPuzzlePickedGold(false);
      playKomaClack(muted, true);
      setPuzzleMsg('Benar sekali! 詰み (Tsumi)! Raja lawan tidak bisa memakan Emas karena dilindungi Emas di belakangnya.');
      recordShogiTutorialComplete();
      setTutorialMarkedDone(true);
    } else {
      setPuzzleMsg('Belum skakmat! Coba jatuhkan Jenderal Emas tepat di depan Raja lawan (petak 5二).');
    }
  };

  const handleFinishTutorial = () => {
    recordShogiTutorialComplete();
    setTutorialMarkedDone(true);
  };

  const checkedKingPos: [number, number] | null = useMemo(() => {
    if (state.status !== 'check' && state.status !== 'checkmate') return null;
    return findKing(state.board, state.turn);
  }, [state]);

  const statusLabel = (() => {
    if (state.status === 'checkmate') {
      return state.winner === 'sente' ? 'Tsumi! Anda Menang!' : 'Tsumi! Komputer Menang.';
    }
    if (state.status === 'sennichite') return 'Sennichite (Repetisi 4×) — Seri';
    if (state.status === 'perpetual_check_loss') {
      return state.winner === 'sente' ? 'Skak Abadi — Anda Menang!' : 'Skak Abadi — Anda Kalah.';
    }
    if (state.status === 'resigned') return 'Anda Menyerah (Toryo)';
    if (state.status === 'check') {
      return state.turn === 'sente' ? 'Oute! Raja Anda sedang skak!' : 'Oute! Raja lawan sedang skak!';
    }
    return aiThinking
      ? 'Komputer sedang berpikir...'
      : state.turn === 'sente'
      ? 'Giliran Anda (Sente ▲)'
      : 'Giliran Komputer (Gote △)';
  })();

  const renderHandBar = (side: ShogiSide, label: string) => {
    const hand = state.hands[side];
    const items = HAND_ORDER.filter((t) => (hand[t] || 0) > 0);
    return (
      <div className="rounded-2xl bg-[#3D2817] text-[#FCEFD2] px-3 py-2 flex items-center justify-between gap-2 min-h-[52px]">
        <div className="text-[11px] font-bold whitespace-nowrap shrink-0 text-amber-200">
          {label}
        </div>
        <div className="flex items-center gap-1.5 flex-wrap justify-end">
          {items.length === 0 ? (
            <span className="text-[11px] text-amber-100/50">Kosong</span>
          ) : (
            items.map((t) => {
              const count = hand[t] || 0;
              const isSelected = side === 'sente' && selectedHand === t;
              return (
                <button
                  key={t}
                  type="button"
                  disabled={side !== 'sente' || aiThinking}
                  onClick={() => side === 'sente' && handleHandClick(t)}
                  className={`relative w-10 h-11 rounded-lg flex items-center justify-center transition-transform ${
                    side === 'sente' ? 'cursor-pointer hover:scale-105' : 'cursor-default opacity-90'
                  } ${isSelected ? 'ring-2 ring-[#FFD21E] bg-amber-300/25 scale-105' : 'bg-black/20'}`}
                  title={`${SHOGI_PIECE_META[t].romaji} (${SHOGI_PIECE_META[t].idName})`}
                >
                  <KomaPiece
                    piece={{ side: 'sente', type: t, promoted: false }}
                    showLabels={false}
                    compact
                  />
                  {count > 1 && (
                    <span className="absolute -top-1 -right-1 px-1 min-w-[16px] h-4 rounded-full bg-[#FFD21E] text-zinc-950 text-[10px] font-black flex items-center justify-center tabular-nums">
                      {count}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Header Controls */}
      <div className="rounded-3xl bg-white border border-zinc-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-extrabold text-zinc-950 tracking-tight">
            Shogi <span className="jp-font text-amber-700 font-bold">将棋</span>
          </h1>
          <p className="text-xs text-zinc-500">
            Catur tradisional Jepang 9×9 dengan aturan Komadai, Nifu, Promosi &amp; Tutorial lengkap
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCarouselOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Slide Panduan</span>
          </button>

          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-zinc-100">
            <button
              type="button"
              onClick={() => setTab('play')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                tab === 'play' ? 'bg-zinc-950 text-[#FFD21E]' : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              <span>Main Shogi</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('tutorial')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                tab === 'tutorial' ? 'bg-zinc-950 text-[#FFD21E]' : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Tutorial Lengkap</span>
            </button>
          </div>
        </div>
      </div>

      {tab === 'play' ? (
        <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-[1fr_280px]'} gap-4 items-start`}>
          {/* Board Column */}
          <div className="space-y-2.5 max-w-[560px] w-full mx-auto">
            {renderHandBar('gote', 'Komputer (Gote △)')}

            {/* Wooden Shogi Board */}
            <div className="rounded-2xl bg-[#6B4423] p-2.5 sm:p-3.5 shadow-xl select-none">
              {/* Top File Numbers 9 -> 1 */}
              <div className="grid grid-cols-9 pr-5 mb-1">
                {SHOGI_FILES.map((f) => (
                  <div key={f} className="text-center text-[10px] font-bold text-amber-200/85">
                    {f}
                  </div>
                ))}
              </div>

              <div className="flex">
                {/* Fixed 9x9 Playable Grid — every cell strictly square like chess */}
                <div className="relative flex-1 grid grid-cols-9 grid-rows-9 aspect-square w-full bg-gradient-to-br from-[#F0CB85] via-[#E5B869] to-[#D6A454] border-2 border-[#3E240E]">
                  {state.board.map((row, r) =>
                    row.map((piece, c) => {
                      const isSel = selectedSq && selectedSq[0] === r && selectedSq[1] === c;
                      const isTarget = targetSquareMap.has(`${r}-${c}`);
                      const isLastFrom =
                        state.lastMove?.fromRow === r && state.lastMove?.fromCol === c;
                      const isLastTo =
                        state.lastMove?.toRow === r && state.lastMove?.toCol === c;
                      const isCheckedKing =
                        checkedKingPos && checkedKingPos[0] === r && checkedKingPos[1] === c;
                      const isDropHighlight = Boolean(selectedHand) && isTarget;

                      return (
                        <button
                          key={`${r}-${c}`}
                          type="button"
                          onClick={() => handleSquareClick(r, c)}
                          className={`relative aspect-square w-full h-full min-w-0 min-h-0 overflow-hidden border border-[#5A3A1E]/75 flex items-center justify-center p-[2px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-950 ${
                            isCheckedKing
                              ? 'bg-red-500/65'
                              : isSel
                              ? 'bg-[#FFD21E]/75'
                              : isLastTo
                              ? 'bg-amber-300/65'
                              : isLastFrom
                              ? 'bg-amber-200/35'
                              : ''
                          }`}
                        >
                          {/* Subtle hoshi star points */}
                          {((r === 3 && c === 3) ||
                            (r === 3 && c === 6) ||
                            (r === 6 && c === 3) ||
                            (r === 6 && c === 6)) && (
                            <span className="pointer-events-none absolute -top-[2.5px] -left-[2.5px] w-[5px] h-[5px] rounded-full bg-[#3E240E]" />
                          )}

                          {piece && (
                            <KomaPiece
                              piece={piece}
                              showLabels={showLabels && !isMobile}
                            />
                          )}

                          {/* Legal Move Dot or Capture Ring */}
                          {isTarget && !piece && (
                            <span
                              className={`pointer-events-none absolute w-3 h-3 rounded-full ${
                                isDropHighlight ? 'bg-sky-600/80' : 'bg-emerald-700/80'
                              }`}
                            />
                          )}
                          {isTarget && piece && (
                            <span className="pointer-events-none absolute inset-0.5 rounded-md ring-2 ring-emerald-700" />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Right Rank Labels 一 -> 九 */}
                <div className="w-5 flex flex-col justify-around items-center pl-1 text-[10px] font-bold text-amber-200/85 jp-font">
                  {JAPANESE_RANKS.map((rk) => (
                    <span key={rk}>{rk}</span>
                  ))}
                </div>
              </div>
            </div>

            {renderHandBar('sente', 'Anda (Sente ▲)')}
          </div>

          {/* Right Info & Controls Panel */}
          <div className="space-y-3">
            <div className="rounded-2xl bg-[#262421] text-white p-4 space-y-2">
              <div className="text-[11px] font-semibold text-amber-300">
                Status Permainan · Langkah #{state.moveCount}
              </div>
              <div className="text-sm font-extrabold">{statusLabel}</div>
              {selectedHand && (
                <div className="text-xs text-sky-300">
                  Pilih petak kosong biru untuk menjatuhkan{' '}
                  <strong>{SHOGI_PIECE_META[selectedHand].idName}</strong> ({SHOGI_PIECE_META[selectedHand].kanji}).
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-white border border-zinc-200 p-4 space-y-3">
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-zinc-700">Level Komputer</div>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-zinc-100">
                  {(
                    [
                      { id: 'easy', label: 'Pemula' },
                      { id: 'medium', label: 'Sedang' },
                      { id: 'hard', label: 'Sulit' },
                    ] as const
                  ).map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDifficulty(d.id)}
                      className={`py-1.5 rounded-lg text-xs font-bold transition-colors ${
                        difficulty === d.id
                          ? 'bg-white text-zinc-950 shadow-xs'
                          : 'text-zinc-500 hover:text-zinc-900'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={history.length === 0 || aiThinking}
                  className="min-h-[40px] px-3 rounded-xl bg-zinc-100 hover:bg-zinc-200 disabled:opacity-40 text-zinc-900 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span>Undo</span>
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="min-h-[40px] px-3 rounded-xl bg-[#FFD21E] hover:bg-amber-400 text-zinc-950 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Main Baru</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowLabels((v) => !v)}
                  className="min-h-[40px] px-3 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  {showLabels ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showLabels ? 'Kanji Saja' : 'Label Bantu'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  className="min-h-[40px] px-3 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{muted ? 'Suara Mati' : 'Suara Hidup'}</span>
                </button>
              </div>

              {(state.status === 'playing' || state.status === 'check') && (
                <button
                  type="button"
                  onClick={handleResign}
                  className="w-full min-h-[38px] px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Menyerah (Toryo)</span>
                </button>
              )}
            </div>

            {/* Notation History */}
            <div className="rounded-2xl bg-white border border-zinc-200 p-4 space-y-2">
              <div className="text-xs font-bold text-zinc-800">Riwayat Langkah (Kifu)</div>
              {state.notationLog.length === 0 ? (
                <p className="text-xs text-zinc-400">Belum ada langkah dimainkan.</p>
              ) : (
                <div className="max-h-40 overflow-y-auto grid grid-cols-2 gap-1 text-xs font-mono tabular-nums text-zinc-700">
                  {state.notationLog.map((n, i) => (
                    <div key={i} className="px-2 py-1 rounded bg-zinc-50">
                      {i + 1}. {n}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* ================= FULL SHOGI TUTORIAL ================= */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1 p-1 rounded-xl bg-zinc-100">
              {(
                [
                  { id: 'pieces', label: '1. Bidak & Gerakan (15)' },
                  { id: 'rules', label: '2. Aturan & Drop' },
                  { id: 'puzzle', label: '3. Latihan Skakmat' },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setTutSection(s.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                    tutSection === s.id ? 'bg-white text-zinc-950 shadow-xs' : 'text-zinc-600'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleFinishTutorial}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                tutorialMarkedDone
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#FFD21E] hover:bg-amber-400 text-zinc-950'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{tutorialMarkedDone ? 'Tutorial Selesai' : 'Tandai Selesai (+Badge)'}</span>
            </button>
          </div>

          {tutSection === 'pieces' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {TUTORIAL_PIECES.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-2xl bg-white border border-zinc-200 p-4 flex flex-col sm:flex-row items-center sm:items-start gap-4"
                >
                  <MovementDiagram entry={entry} />
                  <div className="space-y-1 text-center sm:text-left min-w-0">
                    <div className="text-xs font-semibold text-amber-700">
                      {entry.romaji} · <span className="jp-font">{entry.jpName}</span>
                    </div>
                    <h3 className="text-sm font-extrabold text-zinc-950">{entry.title}</h3>
                    <p className="text-xs text-zinc-600 leading-relaxed">{entry.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tutSection === 'rules' && (
            <div className="rounded-3xl bg-white border border-zinc-200 p-6 space-y-5 text-sm text-zinc-700 leading-relaxed max-w-3xl">
              <div className="space-y-1.5">
                <h2 className="text-lg font-extrabold text-zinc-950">Cara Bermain &amp; Aturan Resmi Shogi</h2>
                <p>
                  Shogi adalah permainan strategi dua pemain asal Jepang yang bertujuan menangkap
                  Raja lawan dengan cara skakmat (<strong>詰み · Tsumi</strong>). Keunikan terbesar
                  Shogi dibandingkan catur Barat adalah <strong>bidak yang ditangkap tidak mati</strong> —
                  Anda bisa menjatuhkannya kembali ke papan sebagai milik Anda!
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-base font-bold text-zinc-950">1. Menangkap &amp; Menjatuhkan Bidak (Komadai / Uchikomi)</h3>
                <p>
                  Saat bidak lawan ditangkap, bidak tersebut disimpan di papan kecil bernama{' '}
                  <strong>Komadai (駒台)</strong>. Pada giliran Anda, alih-alih menggerakkan bidak
                  di papan, Anda boleh menjatuhkan bidak dari Komadai ke <strong>petak kosong mana pun</strong>{' '}
                  dengan sisi belum promosi menghadap ke atas.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-base font-bold text-zinc-950">2. Tiga Larangan Wajib Saat Menjatuhkan Bidak</h3>
                <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm">
                  <li>
                    <strong>Nifu (二歩 / Dua Pion):</strong> Anda tidak boleh menjatuhkan Pion di
                    kolom yang sudah berisi Pion <em>belum promosi</em> milik Anda sendiri. (Jika
                    Pion di kolom itu sudah menjadi Tokin と, maka boleh.)
                  </li>
                  <li>
                    <strong>Uchifuzume (打ち歩詰め):</strong> Anda tidak boleh langsung menghasilkan
                    skakmat dengan menjatuhkan <strong>Pion</strong>. Bidak lain (Emas, Perak,
                    Benteng, Gajah, dll.) <em>boleh</em> dijatuhkan untuk langsung skakmat!
                  </li>
                  <li>
                    <strong>Larangan Bidak Tanpa Langkah Legal:</strong> Tidak boleh menjatuhkan{' '}
                    <strong>Pion</strong> atau <strong>Tombak</strong> di baris paling belakang
                    lawan, dan tidak boleh menjatuhkan <strong>Kuda</strong> di 2 baris paling
                    belakang lawan.
                  </li>
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="text-base font-bold text-zinc-950">3. Zona Promosi (3 Baris Terjauh)</h3>
                <p>
                  Tiga baris paling jauh di sisi lawan disebut <strong>Zona Promosi</strong>. Saat
                  bidak bergerak masuk, keluar, atau di dalam zona ini, Anda boleh membaliknya untuk
                  dipromosikan (tulisan menjadi merah dan lebih kuat). Pion, Tombak, dan Kuda{' '}
                  <strong>wajib promosi</strong> saat mencapai baris tanpa langkah legal.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-base font-bold text-zinc-950">4. Skak, Skakmat &amp; Seri (Repetisi)</h3>
                <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
                  <li>
                    <strong>Oute (王手):</strong> Kondisi saat Raja terancam ditangkap di langkah berikutnya.
                  </li>
                  <li>
                    <strong>Tsumi (詰み):</strong> Skakmat — Raja tidak punya langkah legal untuk lolos.
                  </li>
                  <li>
                    <strong>Sennichite (千日手):</strong> Jika posisi papan &amp; giliran yang sama
                    terulang <strong>4 kali</strong>, permainan berakhir seri — kecuali jika disebabkan
                    oleh <em>skak abadi</em>, maka pemain yang terus melakukan skak dinyatakan kalah.
                  </li>
                </ul>
              </div>
            </div>
          )}

          {tutSection === 'puzzle' && (
            <div className="rounded-3xl bg-white border border-zinc-200 p-5 sm:p-6 max-w-xl mx-auto space-y-4">
              <div className="flex items-start gap-2.5">
                <HelpCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-base font-extrabold text-zinc-950">
                    Latihan Tsume-Shogi: 1 Langkah Skakmat
                  </h3>
                  <p className="text-xs text-zinc-600 mt-0.5">{puzzleMsg}</p>
                </div>
              </div>

              {/* Compact 5x5 focused top-area board */}
              <div className="rounded-2xl bg-[#6B4423] p-2.5 max-w-[300px] mx-auto">
                <div className="grid grid-cols-5 bg-[#E6BE7A] border-2 border-[#3E240E]">
                  {[0, 1, 2].map((r) =>
                    [2, 3, 4, 5, 6].map((c) => {
                      const p = puzzleBoard[r][c];
                      const isGoal = !puzzleSolved && puzzlePickedGold && !p && r === 1 && c === 4;
                      return (
                        <button
                          key={`${r}-${c}`}
                          type="button"
                          onClick={() => handlePuzzleCellClick(r, c)}
                          className={`aspect-square border border-[#5A3A1E]/75 flex items-center justify-center p-1 ${
                            isGoal ? 'bg-sky-200/70 hover:bg-sky-300/80' : ''
                          }`}
                        >
                          {p && <KomaPiece piece={p} showLabels={false} />}
                          {!p && puzzlePickedGold && !puzzleSolved && (
                            <span className="w-2.5 h-2.5 rounded-full bg-sky-600/60" />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={puzzleSolved}
                  onClick={() => setPuzzlePickedGold((v) => !v)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border ${
                    puzzlePickedGold
                      ? 'bg-[#FFD21E] border-zinc-950 text-zinc-950 ring-2 ring-amber-400'
                      : 'bg-[#FAF6ED] border-amber-400 text-zinc-900'
                  }`}
                >
                  <span className="jp-font text-base font-black">金</span>
                  <span>{puzzlePickedGold ? 'Emas Terpilih — Klik Papan!' : 'Pilih Jenderal Emas (金)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPuzzleBoard(createPuzzleBoard());
                    setPuzzleSolved(false);
                    setPuzzlePickedGold(false);
                    setPuzzleMsg('Coba lagi! Pilih Jenderal Emas lalu jatuhkan tepat di depan Raja lawan.');
                  }}
                  className="px-3.5 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-xs font-bold text-zinc-800"
                >
                  Reset Puzzle
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Promotion Decision Modal */}
      {pendingPromo && (
        <div className="fixed inset-0 z-[80] bg-zinc-950/60 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-xs rounded-3xl bg-white border border-zinc-200 p-5 space-y-4 text-center shadow-2xl">
            <h3 className="text-base font-extrabold text-zinc-950">Promosikan Bidak?</h3>
            <p className="text-xs text-zinc-600">
              {SHOGI_PIECE_META[pendingPromo.base.pieceType].idName} memasuki zona promosi. Pilih
              promosi ke <strong>{SHOGI_PIECE_META[pendingPromo.base.pieceType].promotedIdName}</strong> (
              <span className="jp-font text-red-600 font-bold">
                {SHOGI_PIECE_META[pendingPromo.base.pieceType].promotedKanji}
              </span>
              ) atau tetap?
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => commitMove(pendingPromo.promo)}
                className="min-h-[42px] rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
              >
                Promosi (成)
              </button>
              <button
                type="button"
                onClick={() => commitMove(pendingPromo.base)}
                className="min-h-[42px] rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-900 text-xs font-bold"
              >
                Tetap (不成)
              </button>
            </div>
          </div>
        </div>
      )}
      <ShogiTutorialCarousel
        open={carouselOpen}
        onClose={() => setCarouselOpen(false)}
        onComplete={() => {
          recordShogiTutorialComplete();
        }}
      />
    </div>
  );
};
