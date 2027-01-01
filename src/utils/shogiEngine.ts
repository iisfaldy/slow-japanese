export type ShogiSide = 'sente' | 'gote';

export type ShogiPieceType =
  | 'FU' // Pawn (歩兵)
  | 'KY' // Lance (香車)
  | 'KE' // Knight (桂馬)
  | 'GI' // Silver (銀将)
  | 'KI' // Gold (金将)
  | 'KA' // Bishop (角行)
  | 'HI' // Rook (飛車)
  | 'OU'; // King (王将 / 玉将)

export interface ShogiPiece {
  side: ShogiSide;
  type: ShogiPieceType;
  promoted: boolean;
}

export type ShogiBoard = (ShogiPiece | null)[][]; // [row 0..8][col 0..8]; row 0 is Gote top, row 8 is Sente bottom

export type ShogiHands = {
  sente: Partial<Record<ShogiPieceType, number>>;
  gote: Partial<Record<ShogiPieceType, number>>;
};

export interface ShogiState {
  board: ShogiBoard;
  hands: ShogiHands;
  turn: ShogiSide;
  moveCount: number;
  lastMove: {
    fromRow?: number;
    fromCol?: number;
    toRow: number;
    toCol: number;
    dropped?: ShogiPieceType;
  } | null;
  historyKeys: Record<string, number>;
  historyCheckSide: Record<string, ShogiSide | null>;
  status: 'playing' | 'check' | 'checkmate' | 'sennichite' | 'perpetual_check_loss' | 'resigned';
  winner: ShogiSide | null;
  notationLog: string[];
}

export interface ShogiMove {
  kind: 'move' | 'drop';
  fromRow?: number;
  fromCol?: number;
  toRow: number;
  toCol: number;
  pieceType: ShogiPieceType;
  promote?: boolean;
}

export interface PieceMeta {
  type: ShogiPieceType;
  kanji: string;
  goteKanji?: string;
  promotedKanji: string;
  romaji: string;
  promotedRomaji: string;
  idName: string;
  promotedIdName: string;
  canPromote: boolean;
  value: number;
  promotedValue: number;
}

export const SHOGI_PIECE_META: Record<ShogiPieceType, PieceMeta> = {
  OU: {
    type: 'OU',
    kanji: '玉',
    goteKanji: '王',
    promotedKanji: '玉',
    romaji: 'Gyokusho',
    promotedRomaji: 'Osho',
    idName: 'Raja',
    promotedIdName: 'Raja',
    canPromote: false,
    value: 10000,
    promotedValue: 10000,
  },
  HI: {
    type: 'HI',
    kanji: '飛',
    promotedKanji: '龍',
    romaji: 'Hisha',
    promotedRomaji: 'Ryuou',
    idName: 'Benteng',
    promotedIdName: 'Raja Naga',
    canPromote: true,
    value: 900,
    promotedValue: 1250,
  },
  KA: {
    type: 'KA',
    kanji: '角',
    promotedKanji: '馬',
    romaji: 'Kakugyo',
    promotedRomaji: 'Ryuma',
    idName: 'Uskup / Gajah',
    promotedIdName: 'Kuda Naga',
    canPromote: true,
    value: 800,
    promotedValue: 1150,
  },
  KI: {
    type: 'KI',
    kanji: '金',
    promotedKanji: '金',
    romaji: 'Kinsho',
    promotedRomaji: 'Kinsho',
    idName: 'Jenderal Emas',
    promotedIdName: 'Jenderal Emas',
    canPromote: false,
    value: 580,
    promotedValue: 580,
  },
  GI: {
    type: 'GI',
    kanji: '銀',
    promotedKanji: '全',
    romaji: 'Ginsho',
    promotedRomaji: 'Narigin',
    idName: 'Jenderal Perak',
    promotedIdName: 'Perak Promosi',
    canPromote: true,
    value: 500,
    promotedValue: 570,
  },
  KE: {
    type: 'KE',
    kanji: '桂',
    promotedKanji: '圭',
    romaji: 'Keima',
    promotedRomaji: 'Narikei',
    idName: 'Kuda',
    promotedIdName: 'Kuda Promosi',
    canPromote: true,
    value: 340,
    promotedValue: 550,
  },
  KY: {
    type: 'KY',
    kanji: '香',
    promotedKanji: '杏',
    romaji: 'Kyosha',
    promotedRomaji: 'Narikyo',
    idName: 'Tombak',
    promotedIdName: 'Tombak Promosi',
    canPromote: true,
    value: 320,
    promotedValue: 550,
  },
  FU: {
    type: 'FU',
    kanji: '歩',
    promotedKanji: 'と',
    romaji: 'Fuhyo',
    promotedRomaji: 'Tokin',
    idName: 'Pion',
    promotedIdName: 'Tokin',
    canPromote: true,
    value: 100,
    promotedValue: 530,
  },
};

export const HAND_ORDER: ShogiPieceType[] = ['HI', 'KA', 'KI', 'GI', 'KE', 'KY', 'FU'];
export const JAPANESE_RANKS = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];
export const SHOGI_FILES = ['９', '８', '７', '６', '５', '４', '３', '２', '１'];

export function createInitialShogiBoard(): ShogiBoard {
  const b: ShogiBoard = Array.from({ length: 9 }, () => Array<ShogiPiece | null>(9).fill(null));
  const backRow: ShogiPieceType[] = ['KY', 'KE', 'GI', 'KI', 'OU', 'KI', 'GI', 'KE', 'KY'];
  for (let c = 0; c < 9; c++) {
    b[0][c] = { side: 'gote', type: backRow[c], promoted: false };
    b[8][c] = { side: 'sente', type: backRow[c], promoted: false };
    b[2][c] = { side: 'gote', type: 'FU', promoted: false };
    b[6][c] = { side: 'sente', type: 'FU', promoted: false };
  }
  b[1][1] = { side: 'gote', type: 'HI', promoted: false };
  b[1][7] = { side: 'gote', type: 'KA', promoted: false };
  b[7][7] = { side: 'sente', type: 'HI', promoted: false };
  b[7][1] = { side: 'sente', type: 'KA', promoted: false };
  return b;
}

export function cloneBoard(board: ShogiBoard): ShogiBoard {
  return board.map((row) => row.map((p) => (p ? { ...p } : null)));
}

export function cloneHands(hands: ShogiHands): ShogiHands {
  return {
    sente: { ...hands.sente },
    gote: { ...hands.gote },
  };
}

export function otherSide(side: ShogiSide): ShogiSide {
  return side === 'sente' ? 'gote' : 'sente';
}

export function serializePositionKey(board: ShogiBoard, hands: ShogiHands, turn: ShogiSide): string {
  const rows = board
    .map((r) =>
      r
        .map((p) =>
          p ? `${p.side === 'sente' ? 'S' : 'G'}${p.promoted ? '+' : ''}${p.type}` : '..'
        )
        .join('')
    )
    .join('/');
  const hs = HAND_ORDER.map((t) => `${t}${hands.sente[t] || 0}`).join('');
  const hg = HAND_ORDER.map((t) => `${t}${hands.gote[t] || 0}`).join('');
  return `${turn}|${rows}|${hs}|${hg}`;
}

export function createInitialShogiState(): ShogiState {
  const board = createInitialShogiBoard();
  const hands: ShogiHands = { sente: {}, gote: {} };
  const key = serializePositionKey(board, hands, 'sente');
  return {
    board,
    hands,
    turn: 'sente',
    moveCount: 0,
    lastMove: null,
    historyKeys: { [key]: 1 },
    historyCheckSide: { [key]: null },
    status: 'playing',
    winner: null,
    notationLog: [],
  };
}

export function isInPromotionZone(row: number, side: ShogiSide): boolean {
  return side === 'sente' ? row <= 2 : row >= 6;
}

export function mustPromote(type: ShogiPieceType, toRow: number, side: ShogiSide): boolean {
  if (type === 'FU' || type === 'KY') {
    return side === 'sente' ? toRow === 0 : toRow === 8;
  }
  if (type === 'KE') {
    return side === 'sente' ? toRow <= 1 : toRow >= 7;
  }
  return false;
}

export function canPiecePromote(
  piece: ShogiPiece,
  fromRow: number,
  toRow: number
): boolean {
  if (piece.promoted) return false;
  if (!SHOGI_PIECE_META[piece.type].canPromote) return false;
  return isInPromotionZone(fromRow, piece.side) || isInPromotionZone(toRow, piece.side);
}

// Forward direction row delta: Sente moves UP (-1), Gote moves DOWN (+1)
function getStepDirs(piece: ShogiPiece): {
  steps: [number, number][];
  slides: [number, number][];
} {
  const fwd = piece.side === 'sente' ? -1 : 1;
  const goldSteps: [number, number][] = [
    [fwd, -1],
    [fwd, 0],
    [fwd, 1],
    [0, -1],
    [0, 1],
    [-fwd, 0],
  ];

  if (piece.promoted) {
    if (piece.type === 'FU' || piece.type === 'KY' || piece.type === 'KE' || piece.type === 'GI') {
      return { steps: goldSteps, slides: [] };
    }
    if (piece.type === 'KA') {
      // Ryuma (Horse): diagonal slides + 1 orthogonal step
      return {
        steps: [
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1],
        ],
        slides: [
          [-1, -1],
          [-1, 1],
          [1, -1],
          [1, 1],
        ],
      };
    }
    if (piece.type === 'HI') {
      // Ryuou (Dragon): orthogonal slides + 1 diagonal step
      return {
        steps: [
          [-1, -1],
          [-1, 1],
          [1, -1],
          [1, 1],
        ],
        slides: [
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1],
        ],
      };
    }
  }

  switch (piece.type) {
    case 'FU':
      return { steps: [[fwd, 0]], slides: [] };
    case 'KY':
      return { steps: [], slides: [[fwd, 0]] };
    case 'KE':
      return {
        steps: [
          [fwd * 2, -1],
          [fwd * 2, 1],
        ],
        slides: [],
      };
    case 'GI':
      return {
        steps: [
          [fwd, -1],
          [fwd, 0],
          [fwd, 1],
          [-fwd, -1],
          [-fwd, 1],
        ],
        slides: [],
      };
    case 'KI':
      return { steps: goldSteps, slides: [] };
    case 'KA':
      return {
        steps: [],
        slides: [
          [-1, -1],
          [-1, 1],
          [1, -1],
          [1, 1],
        ],
      };
    case 'HI':
      return {
        steps: [],
        slides: [
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1],
        ],
      };
    case 'OU':
      return {
        steps: [
          [-1, -1],
          [-1, 0],
          [-1, 1],
          [0, -1],
          [0, 1],
          [1, -1],
          [1, 0],
          [1, 1],
        ],
        slides: [],
      };
  }
}

function getPseudoTargetsForSquare(
  board: ShogiBoard,
  row: number,
  col: number
): [number, number][] {
  const piece = board[row][col];
  if (!piece) return [];
  const { steps, slides } = getStepDirs(piece);
  const targets: [number, number][] = [];

  for (const [dr, dc] of steps) {
    const nr = row + dr;
    const nc = col + dc;
    if (nr < 0 || nr > 8 || nc < 0 || nc > 8) continue;
    const dest = board[nr][nc];
    if (!dest || dest.side !== piece.side) {
      targets.push([nr, nc]);
    }
  }

  for (const [dr, dc] of slides) {
    let nr = row + dr;
    let nc = col + dc;
    while (nr >= 0 && nr <= 8 && nc >= 0 && nc <= 8) {
      const dest = board[nr][nc];
      if (!dest) {
        targets.push([nr, nc]);
      } else {
        if (dest.side !== piece.side) targets.push([nr, nc]);
        break;
      }
      nr += dr;
      nc += dc;
    }
  }
  return targets;
}

export function findKing(board: ShogiBoard, side: ShogiSide): [number, number] | null {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (p && p.side === side && p.type === 'OU') return [r, c];
    }
  }
  return null;
}

export function isKingInCheck(board: ShogiBoard, side: ShogiSide): boolean {
  const kingPos = findKing(board, side);
  if (!kingPos) return true;
  const [kr, kc] = kingPos;
  const enemy = otherSide(side);
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (!p || p.side !== enemy) continue;
      const targets = getPseudoTargetsForSquare(board, r, c);
      if (targets.some(([tr, tc]) => tr === kr && tc === kc)) return true;
    }
  }
  return false;
}

function applyRawMove(
  board: ShogiBoard,
  hands: ShogiHands,
  side: ShogiSide,
  move: ShogiMove
): { board: ShogiBoard; hands: ShogiHands } {
  const nb = cloneBoard(board);
  const nh = cloneHands(hands);
  if (move.kind === 'drop') {
    nh[side][move.pieceType] = Math.max(0, (nh[side][move.pieceType] || 0) - 1);
    if (nh[side][move.pieceType] === 0) delete nh[side][move.pieceType];
    nb[move.toRow][move.toCol] = { side, type: move.pieceType, promoted: false };
  } else {
    const piece = nb[move.fromRow!][move.fromCol!];
    if (!piece) return { board: nb, hands: nh };
    const captured = nb[move.toRow][move.toCol];
    if (captured && captured.type !== 'OU') {
      nh[side][captured.type] = (nh[side][captured.type] || 0) + 1;
    }
    nb[move.fromRow!][move.fromCol!] = null;
    nb[move.toRow][move.toCol] = {
      side,
      type: piece.type,
      promoted: piece.promoted || Boolean(move.promote),
    };
  }
  return { board: nb, hands: nh };
}

function isColumnHasUnpromotedPawn(board: ShogiBoard, col: number, side: ShogiSide): boolean {
  for (let r = 0; r < 9; r++) {
    const p = board[r][col];
    if (p && p.side === side && p.type === 'FU' && !p.promoted) return true;
  }
  return false;
}

export function getLegalMovesForSquare(
  board: ShogiBoard,
  hands: ShogiHands,
  side: ShogiSide,
  row: number,
  col: number
): ShogiMove[] {
  const piece = board[row][col];
  if (!piece || piece.side !== side) return [];
  const targets = getPseudoTargetsForSquare(board, row, col);
  const moves: ShogiMove[] = [];

  for (const [tr, tc] of targets) {
    const canProm = canPiecePromote(piece, row, tr);
    const forced = canProm && mustPromote(piece.type, tr, side);

    if (forced) {
      const m: ShogiMove = {
        kind: 'move',
        fromRow: row,
        fromCol: col,
        toRow: tr,
        toCol: tc,
        pieceType: piece.type,
        promote: true,
      };
      const sim = applyRawMove(board, hands, side, m);
      if (!isKingInCheck(sim.board, side)) moves.push(m);
    } else {
      const base: ShogiMove = {
        kind: 'move',
        fromRow: row,
        fromCol: col,
        toRow: tr,
        toCol: tc,
        pieceType: piece.type,
        promote: false,
      };
      const sim = applyRawMove(board, hands, side, base);
      if (!isKingInCheck(sim.board, side)) {
        moves.push(base);
        if (canProm) {
          moves.push({ ...base, promote: true });
        }
      }
    }
  }
  return moves;
}

export function getLegalDropsForPiece(
  board: ShogiBoard,
  hands: ShogiHands,
  side: ShogiSide,
  pieceType: ShogiPieceType,
  skipUchifuzumeCheck = false
): ShogiMove[] {
  if ((hands[side][pieceType] || 0) <= 0) return [];
  const drops: ShogiMove[] = [];

  for (let r = 0; r < 9; r++) {
    // Illegal dead-piece ranks
    if (mustPromote(pieceType, r, side)) continue;
    for (let c = 0; c < 9; c++) {
      if (board[r][c] !== null) continue;
      // Nifu rule: cannot drop unpromoted pawn in same file as own unpromoted pawn
      if (pieceType === 'FU' && isColumnHasUnpromotedPawn(board, c, side)) continue;

      const m: ShogiMove = {
        kind: 'drop',
        toRow: r,
        toCol: c,
        pieceType,
      };
      const sim = applyRawMove(board, hands, side, m);
      if (isKingInCheck(sim.board, side)) continue;

      // Uchifuzume rule: cannot drop pawn for immediate checkmate!
      if (
        pieceType === 'FU' &&
        !skipUchifuzumeCheck &&
        isKingInCheck(sim.board, otherSide(side))
      ) {
        const oppMoves = getAllLegalMoves(sim.board, sim.hands, otherSide(side), true);
        if (oppMoves.length === 0) continue;
      }

      drops.push(m);
    }
  }
  return drops;
}

export function getAllLegalMoves(
  board: ShogiBoard,
  hands: ShogiHands,
  side: ShogiSide,
  skipUchifuzumeCheck = false
): ShogiMove[] {
  const all: ShogiMove[] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (p && p.side === side) {
        all.push(...getLegalMovesForSquare(board, hands, side, r, c));
      }
    }
  }
  for (const t of HAND_ORDER) {
    if ((hands[side][t] || 0) > 0) {
      all.push(...getLegalDropsForPiece(board, hands, side, t, skipUchifuzumeCheck));
    }
  }
  return all;
}

export function formatMoveNotation(move: ShogiMove, side: ShogiSide): string {
  const sideGlyph = side === 'sente' ? '▲' : '△';
  const meta = SHOGI_PIECE_META[move.pieceType];
  const fileStr = String(9 - move.toCol);
  const rankStr = JAPANESE_RANKS[move.toRow];
  const pieceLabel = move.promote ? meta.promotedKanji : meta.kanji;
  if (move.kind === 'drop') {
    return `${sideGlyph}${fileStr}${rankStr}${pieceLabel}打`;
  }
  return `${sideGlyph}${fileStr}${rankStr}${pieceLabel}${move.promote ? '成' : ''}`;
}

export function applyMove(state: ShogiState, move: ShogiMove): ShogiState {
  if (state.status !== 'playing' && state.status !== 'check') return state;
  const { board, hands } = applyRawMove(state.board, state.hands, state.turn, move);
  const nextTurn = otherSide(state.turn);
  const inCheck = isKingInCheck(board, nextTurn);
  const oppMoves = getAllLegalMoves(board, hands, nextTurn);

  const key = serializePositionKey(board, hands, nextTurn);
  const historyKeys = {
    ...state.historyKeys,
    [key]: (state.historyKeys[key] || 0) + 1,
  };
  const historyCheckSide = {
    ...state.historyCheckSide,
    [key]: inCheck ? state.turn : null,
  };

  let status: ShogiState['status'] = inCheck ? 'check' : 'playing';
  let winner: ShogiSide | null = null;

  if (oppMoves.length === 0) {
    status = 'checkmate';
    winner = state.turn;
  } else if (historyKeys[key] >= 4) {
    if (historyCheckSide[key] === state.turn) {
      // Perpetual check (連続王手の千日手): checking side loses!
      status = 'perpetual_check_loss';
      winner = nextTurn;
    } else {
      status = 'sennichite';
      winner = null;
    }
  }

  return {
    board,
    hands,
    turn: nextTurn,
    moveCount: state.moveCount + 1,
    lastMove: {
      fromRow: move.fromRow,
      fromCol: move.fromCol,
      toRow: move.toRow,
      toCol: move.toCol,
      dropped: move.kind === 'drop' ? move.pieceType : undefined,
    },
    historyKeys,
    historyCheckSide,
    status,
    winner,
    notationLog: [...state.notationLog, formatMoveNotation(move, state.turn)],
  };
}

// ---------------------------------------------------------------------------
// Fast heuristic AI opponent (Easy / Medium / Hard)
// ---------------------------------------------------------------------------
function evaluatePosition(board: ShogiBoard, hands: ShogiHands, perspective: ShogiSide): number {
  let score = 0;
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (!p) continue;
      const meta = SHOGI_PIECE_META[p.type];
      let val = p.promoted ? meta.promotedValue : meta.value;
      // Subtle center & advancement positional bonus
      const centerBonus = 18 - Math.abs(4 - c) * 3;
      const adv = p.side === 'sente' ? 8 - r : r;
      if (p.type !== 'OU') val += centerBonus + adv * 4;
      score += p.side === perspective ? val : -val;
    }
  }
  for (const t of HAND_ORDER) {
    const val = SHOGI_PIECE_META[t].value * 1.08;
    score += (hands[perspective][t] || 0) * val;
    score -= (hands[otherSide(perspective)][t] || 0) * val;
  }
  return score;
}

export function pickAiMove(
  state: ShogiState,
  difficulty: 'easy' | 'medium' | 'hard'
): ShogiMove | null {
  const aiSide = state.turn;
  const moves = getAllLegalMoves(state.board, state.hands, aiSide);
  if (moves.length === 0) return null;

  // Score every legal move with 1-ply quick heuristic
  const scored = moves.map((m) => {
    const target = state.board[m.toRow][m.toCol];
    let quick = 0;
    if (target) {
      quick += (target.promoted ? SHOGI_PIECE_META[target.type].promotedValue : SHOGI_PIECE_META[target.type].value) * 2;
    }
    if (m.promote) quick += 240;
    const sim = applyRawMove(state.board, state.hands, aiSide, m);
    if (isKingInCheck(sim.board, otherSide(aiSide))) quick += 180;
    const evalScore = evaluatePosition(sim.board, sim.hands, aiSide);
    return { move: m, score: evalScore + quick * 0.2, sim };
  });

  scored.sort((a, b) => b.score - a.score);

  if (difficulty === 'easy') {
    const pool = scored.slice(0, Math.min(8, scored.length));
    return pool[Math.floor(Math.random() * pool.length)].move;
  }

  if (difficulty === 'medium') {
    const pool = scored.slice(0, Math.min(3, scored.length));
    return pool[Math.floor(Math.random() * pool.length)].move;
  }

  // Hard: 2-ply minimax over top 14 candidate moves
  const candidates = scored.slice(0, Math.min(14, scored.length));
  let bestMove = candidates[0].move;
  let bestVal = -Infinity;

  for (const cand of candidates) {
    const oppMoves = getAllLegalMoves(cand.sim.board, cand.sim.hands, otherSide(aiSide));
    if (oppMoves.length === 0) {
      return cand.move; // Immediate checkmate!
    }
    // Check opponent's best reply (top captures/promotions first)
    let worstForAi = Infinity;
    const rankedOpp = oppMoves
      .map((om) => {
        const cap = cand.sim.board[om.toRow][om.toCol];
        const prio =
          (cap ? SHOGI_PIECE_META[cap.type].value : 0) + (om.promote ? 200 : 0);
        return { om, prio };
      })
      .sort((a, b) => b.prio - a.prio)
      .slice(0, 12);

    for (const { om } of rankedOpp) {
      const sim2 = applyRawMove(cand.sim.board, cand.sim.hands, otherSide(aiSide), om);
      const val = evaluatePosition(sim2.board, sim2.hands, aiSide);
      if (val < worstForAi) worstForAi = val;
    }
    if (worstForAi > bestVal) {
      bestVal = worstForAi;
      bestMove = cand.move;
    }
  }
  return bestMove;
}
