import type { JlptLevel } from '../types/lms';
import { openSourceApi } from '../services/openSourceApi';
import type { BattlePrompt, BossStage } from '../data/riderRpgData';

interface PromptEntry {
  question: string;
  answer: string;
  hint: string;
  speakText: string;
}

/** Convert Katakana characters (\u30a1-\u30f6) to Hiragana (\u3041-\u30f6). */
function toHiragana(input: string): string {
  return input
    .trim()
    .replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60))
    .replace(/[.\-\s()（）・〜～]/g, '');
}

function isPureKanaReading(input: string): boolean {
  return input.length >= 1 && /^[\u3041-\u3096\u30fc]+$/.test(input);
}

// Katakana -> Hiragana reading pool (zero romaji answers!)
const KATAKANA_TO_HIRAGANA_POOL: PromptEntry[] = [
  { question: 'ア', answer: 'あ', hint: 'カタカナ → ひらがな', speakText: 'あ' },
  { question: 'イ', answer: 'い', hint: 'カタカナ → ひらがな', speakText: 'い' },
  { question: 'ウ', answer: 'う', hint: 'カタカナ → ひらがな', speakText: 'う' },
  { question: 'エ', answer: 'え', hint: 'カタカナ → ひらがな', speakText: 'え' },
  { question: 'オ', answer: 'お', hint: 'カタカナ → ひらがな', speakText: 'お' },
  { question: 'カ', answer: 'か', hint: 'カタカナ → ひらがな', speakText: 'か' },
  { question: 'キ', answer: 'き', hint: 'カタカナ → ひらがな', speakText: 'き' },
  { question: 'ク', answer: 'く', hint: 'カタカナ → ひらがな', speakText: 'く' },
  { question: 'ケ', answer: 'け', hint: 'カタカナ → ひらがな', speakText: 'け' },
  { question: 'コ', answer: 'こ', hint: 'カタカナ → ひらがな', speakText: 'こ' },
  { question: 'サ', answer: 'さ', hint: 'カタカナ → ひらがな', speakText: 'さ' },
  { question: 'シ', answer: 'し', hint: 'カタカナ → ひらがな', speakText: 'し' },
  { question: 'ス', answer: 'す', hint: 'カタカナ → ひらがな', speakText: 'す' },
  { question: 'セ', answer: 'せ', hint: 'カタカナ → ひらがな', speakText: 'せ' },
  { question: 'ソ', answer: 'そ', hint: 'カタカナ → ひらがな', speakText: 'そ' },
  { question: 'タ', answer: 'た', hint: 'カタカナ → ひらがな', speakText: 'た' },
  { question: 'チ', answer: 'ち', hint: 'カタカナ → ひらがな', speakText: 'ち' },
  { question: 'ツ', answer: 'つ', hint: 'カタカナ → ひらがな', speakText: 'つ' },
  { question: 'テ', answer: 'て', hint: 'カタカナ → ひらがな', speakText: 'て' },
  { question: 'ト', answer: 'と', hint: 'カタカナ → ひらがな', speakText: 'と' },
  { question: 'ナ', answer: 'な', hint: 'カタカナ → ひらがな', speakText: 'な' },
  { question: 'ニ', answer: 'に', hint: 'カタカナ → ひらがな', speakText: 'に' },
  { question: 'ネ', answer: 'ね', hint: 'カタカナ → ひらがな', speakText: 'ね' },
  { question: 'ノ', answer: 'の', hint: 'カタカナ → ひらがな', speakText: 'の' },
  { question: 'ハ', answer: 'は', hint: 'カタカナ → ひらがな', speakText: 'は' },
  { question: 'マ', answer: 'ま', hint: 'カタカナ → ひらがな', speakText: 'ま' },
  { question: 'メ', answer: 'め', hint: 'カタカナ → ひらがな', speakText: 'め' },
  { question: 'ラ', answer: 'ら', hint: 'カタカナ → ひらがな', speakText: 'ら' },
  { question: 'リ', answer: 'り', hint: 'カタカナ → ひらがな', speakText: 'り' },
  { question: 'ル', answer: 'る', hint: 'カタカナ → ひらがな', speakText: 'る' },
  { question: 'ロ', answer: 'ろ', hint: 'カタカナ → ひらがな', speakText: 'ろ' },
  { question: 'ワ', answer: 'わ', hint: 'カタカナ → ひらがな', speakText: 'わ' },
  { question: 'ン', answer: 'ん', hint: 'カタカナ → ひらがな', speakText: 'ん' },
];

// Curated Jukugo reading banks (ALL answers in pure Hiragana, zero romaji hints!)
const FALLBACK_JUKUGO: Record<JlptLevel, PromptEntry[]> = {
  N5: [
    { question: '火山', answer: 'かざん', hint: 'N5 Jukugo · Read in ひらがな', speakText: 'かざん' },
    { question: '電気', answer: 'でんき', hint: 'N5 Jukugo · Read in ひらがな', speakText: 'でんき' },
    { question: '毎日', answer: 'まいにち', hint: 'N5 Jukugo · Read in ひらがな', speakText: 'まいにち' },
    { question: '天気', answer: 'てんき', hint: 'N5 Jukugo · Read in ひらがな', speakText: 'てんき' },
    { question: '花火', answer: 'はなび', hint: 'N5 Jukugo · Read in ひらがな', speakText: 'はなび' },
    { question: '今日', answer: 'きょう', hint: 'N5 Jukugo · Read in ひらがな', speakText: 'きょう' },
    { question: '学生', answer: 'がくせい', hint: 'N5 Jukugo · Read in ひらがな', speakText: 'がくせい' },
    { question: '電車', answer: 'でんしゃ', hint: 'N5 Jukugo · Read in ひらがな', speakText: 'でんしゃ' },
    { question: '先生', answer: 'せんせい', hint: 'N5 Jukugo · Read in ひらがな', speakText: 'せんせい' },
    { question: '日本', answer: 'にほん', hint: 'N5 Jukugo · Read in ひらがな', speakText: 'にほん' },
    { question: '名前', answer: 'なまえ', hint: 'N5 Jukugo · Read in ひらがな', speakText: 'なまえ' },
    { question: '電話', answer: 'でんわ', hint: 'N5 Jukugo · Read in ひらがな', speakText: 'でんわ' },
    { question: '元気', answer: 'げんき', hint: 'N5 Jukugo · Read in ひらがな', speakText: 'げんき' },
    { question: '時間', answer: 'じかん', hint: 'N5 Jukugo · Read in ひらがな', speakText: 'じかん' },
    { question: '学校', answer: 'がっこう', hint: 'N5 Jukugo · Read in ひらがな', speakText: 'がっこう' },
    { question: '明日', answer: 'あした', hint: 'N5 Jukugo · Read in ひらがな', speakText: 'あした' },
  ],
  N4: [
    { question: '台風', answer: 'たいふう', hint: 'N4 Jukugo · Read in ひらがな', speakText: 'たいふう' },
    { question: '計画', answer: 'けいかく', hint: 'N4 Jukugo · Read in ひらがな', speakText: 'けいかく' },
    { question: '世界', answer: 'せかい', hint: 'N4 Jukugo · Read in ひらがな', speakText: 'せかい' },
    { question: '経験', answer: 'けいけん', hint: 'N4 Jukugo · Read in ひらがな', speakText: 'けいけん' },
    { question: '安心', answer: 'あんしん', hint: 'N4 Jukugo · Read in ひらがな', speakText: 'あんしん' },
    { question: '空気', answer: 'くうき', hint: 'N4 Jukugo · Read in ひらがな', speakText: 'くうき' },
    { question: '海岸', answer: 'かいがん', hint: 'N4 Jukugo · Read in ひらがな', speakText: 'かいがん' },
    { question: '空港', answer: 'くうこう', hint: 'N4 Jukugo · Read in ひらがな', speakText: 'くうこう' },
    { question: '準備', answer: 'じゅんび', hint: 'N4 Jukugo · Read in ひらがな', speakText: 'じゅんび' },
    { question: '練習', answer: 'れんしゅう', hint: 'N4 Jukugo · Read in ひらがな', speakText: 'れんしゅう' },
    { question: '交通', answer: 'こうつう', hint: 'N4 Jukugo · Read in ひらがな', speakText: 'こうつう' },
    { question: '地図', answer: 'ちず', hint: 'N4 Jukugo · Read in ひらがな', speakText: 'ちず' },
  ],
  N3: [
    { question: '勝利', answer: 'しょうり', hint: 'N3 Jukugo · Read in ひらがな', speakText: 'しょうり' },
    { question: '勇気', answer: 'ゆうき', hint: 'N3 Jukugo · Read in ひらがな', speakText: 'ゆうき' },
    { question: '冒険', answer: 'ぼうけん', hint: 'N3 Jukugo · Read in ひらがな', speakText: 'ぼうけん' },
    { question: '伝説', answer: 'でんせつ', hint: 'N3 Jukugo · Read in ひらがな', speakText: 'でんせつ' },
    { question: '奇跡', answer: 'きせき', hint: 'N3 Jukugo · Read in ひらがな', speakText: 'きせき' },
    { question: '決意', answer: 'けつい', hint: 'N3 Jukugo · Read in ひらがな', speakText: 'けつい' },
    { question: '挑戦', answer: 'ちょうせん', hint: 'N3 Jukugo · Read in ひらがな', speakText: 'ちょうせん' },
    { question: '希望', answer: 'きぼう', hint: 'N3 Jukugo · Read in ひらがな', speakText: 'きぼう' },
    { question: '努力', answer: 'どりょく', hint: 'N3 Jukugo · Read in ひらがな', speakText: 'どりょく' },
    { question: '自然', answer: 'しぜん', hint: 'N3 Jukugo · Read in ひらがな', speakText: 'しぜん' },
    { question: '秘密', answer: 'ひみつ', hint: 'N3 Jukugo · Read in ひらがな', speakText: 'ひみつ' },
    { question: '記憶', answer: 'きおく', hint: 'N3 Jukugo · Read in ひらがな', speakText: 'きおく' },
  ],
  N2: [
    { question: '疾風', answer: 'しっぷう', hint: 'N2 Jukugo · Read in ひらがな', speakText: 'しっぷう' },
    { question: '運命', answer: 'うんめい', hint: 'N2 Jukugo · Read in ひらがな', speakText: 'うんめい' },
    { question: '覚悟', answer: 'かくご', hint: 'N2 Jukugo · Read in ひらがな', speakText: 'かくご' },
    { question: '突破', answer: 'とっぱ', hint: 'N2 Jukugo · Read in ひらがな', speakText: 'とっぱ' },
    { question: '光栄', answer: 'こうえい', hint: 'N2 Jukugo · Read in ひらがな', speakText: 'こうえい' },
    { question: '衝撃', answer: 'しょうげき', hint: 'N2 Jukugo · Read in ひらがな', speakText: 'しょうげき' },
    { question: '無限', answer: 'むげん', hint: 'N2 Jukugo · Read in ひらがな', speakText: 'むげん' },
    { question: '雷鳴', answer: 'らいめい', hint: 'N2 Jukugo · Read in ひらがな', speakText: 'らいめい' },
    { question: '逆襲', answer: 'ぎゃくしゅう', hint: 'N2 Jukugo · Read in ひらがな', speakText: 'ぎゃくしゅう' },
    { question: '絶壁', answer: 'ぜっぺき', hint: 'N2 Jukugo · Read in ひらがな', speakText: 'ぜっぺき' },
  ],
  N1: [
    { question: '一閃', answer: 'いっせん', hint: 'N1 Jukugo · Read in ひらがな', speakText: 'いっせん' },
    { question: '覚醒', answer: 'かくせい', hint: 'N1 Jukugo · Read in ひらがな', speakText: 'かくせい' },
    { question: '電光', answer: 'でんこう', hint: 'N1 Jukugo · Read in ひらがな', speakText: 'でんこう' },
    { question: '覇王', answer: 'はおう', hint: 'N1 Jukugo · Read in ひらがな', speakText: 'はおう' },
    { question: '逆転', answer: 'ぎゃくてん', hint: 'N1 Jukugo · Read in ひらがな', speakText: 'ぎゃくてん' },
    { question: '極限', answer: 'きょくげん', hint: 'N1 Jukugo · Read in ひらがな', speakText: 'きょくげん' },
    { question: '黎明', answer: 'れいめい', hint: 'N1 Jukugo · Read in ひらがな', speakText: 'れいめい' },
    { question: '烈火', answer: 'れっか', hint: 'N1 Jukugo · Read in ひらがな', speakText: 'れっか' },
    { question: '激闘', answer: 'げきとう', hint: 'N1 Jukugo · Read in ひらがな', speakText: 'げきとう' },
    { question: '疾走', answer: 'しっそう', hint: 'N1 Jukugo · Read in ひらがな', speakText: 'しっそう' },
  ],
};

// Runtime caches populated lazily from the app's OpenJLPT library API (strictly hiragana readings!)
const liveJukugoCache: Partial<Record<JlptLevel, PromptEntry[]>> = {};
const loadingPromises: Partial<Record<JlptLevel, Promise<void>>> = {};

export function preloadTierLibrary(level: JlptLevel): Promise<void> {
  if (liveJukugoCache[level]) return Promise.resolve();
  if (loadingPromises[level]) return loadingPromises[level]!;

  loadingPromises[level] = Promise.all([
    openSourceApi.getKanjiList(level, 220).catch(() => ({ items: [] })),
    openSourceApi.getVocab(level, '', 260).catch(() => ({ items: [] })),
  ]).then(([kanjiRes, vocabRes]) => {
    const seen = new Set<string>();
    const jList: PromptEntry[] = [];

    for (const v of vocabRes.items || []) {
      if (!v.word || v.word.length < 2 || !/[\u4e00-\u9faf]{2,}/.test(v.word)) continue;
      if (!v.reading) continue;
      const hira = toHiragana(v.reading);
      if (!isPureKanaReading(hira) || hira.length > 8) continue;
      if (seen.has(v.word)) continue;
      seen.add(v.word);
      jList.push({
        question: v.word,
        answer: hira,
        hint: `${level} Jukugo · Read in ひらがな`,
        speakText: hira,
      });
    }

    // Also harvest any compound jukugo attached to kanji entries
    for (const k of kanjiRes.items || []) {
      for (const j of k.jukugo || []) {
        if (!j.word || j.word.length < 2 || !/[\u4e00-\u9faf]{2,}/.test(j.word)) continue;
        if (!j.reading) continue;
        const hira = toHiragana(j.reading);
        if (!isPureKanaReading(hira) || hira.length > 8) continue;
        if (seen.has(j.word)) continue;
        seen.add(j.word);
        jList.push({
          question: j.word,
          answer: hira,
          hint: `${level} Jukugo · Read in ひらがな`,
          speakText: hira,
        });
      }
    }

    if (jList.length >= 6) liveJukugoCache[level] = jList;
  });

  return loadingPromises[level]!;
}

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function buildStagePrompt(stage: BossStage): BattlePrompt {
  let pool: PromptEntry[];

  if (stage.promptMode === 'katakana') {
    pool = KATAKANA_TO_HIRAGANA_POOL;
  } else if (stage.promptMode === 'hiragana') {
    // Even the opening stage tests easy N5 Jukugo readings in pure hiragana
    pool = liveJukugoCache.N5?.length ? liveJukugoCache.N5 : FALLBACK_JUKUGO.N5;
  } else {
    // All JLPT tiers (N5-N1) ask how to read Jukugo in hiragana
    const lvl = (stage.tier in FALLBACK_JUKUGO ? stage.tier : 'N5') as JlptLevel;
    pool = liveJukugoCache[lvl]?.length ? liveJukugoCache[lvl]! : FALLBACK_JUKUGO[lvl];
  }

  const target = pool[Math.floor(Math.random() * pool.length)];
  const distinctWrongs = Array.from(
    new Set(pool.filter((p) => p.answer !== target.answer).map((p) => p.answer))
  );

  // Prefer distractors with a similar reading length so choices look realistic
  const similarLen = distinctWrongs.filter(
    (w) => Math.abs(w.length - target.answer.length) <= 1
  );
  const wrongSource = similarLen.length >= 2 ? similarLen : distinctWrongs;
  const wrongs = shuffle(wrongSource).slice(0, 2);

  return {
    question: target.question,
    hint: target.hint,
    answer: target.answer,
    options: shuffle([target.answer, ...wrongs]),
    speakText: target.speakText,
  };
}
