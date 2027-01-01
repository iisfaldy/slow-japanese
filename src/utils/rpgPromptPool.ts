import type { JlptLevel } from '../types/lms';
import { openSourceApi } from '../services/openSourceApi';
import { KANJI_CARD_THEMES } from '../data/japaneseLibraryGamesData';
import type { BattlePrompt, BossStage, PromptDetailInfo } from '../data/riderRpgData';

interface PromptEntry {
  question: string;
  answer: string;
  hint: string;
  speakText: string;
  detail: PromptDetailInfo;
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
const KATAKANA_RAW: [string, string, string][] = [
  ['ア', 'あ', 'a'], ['イ', 'い', 'i'], ['ウ', 'う', 'u'], ['エ', 'え', 'e'], ['オ', 'お', 'o'],
  ['カ', 'か', 'ka'], ['キ', 'き', 'ki'], ['ク', 'く', 'ku'], ['ケ', 'け', 'ke'], ['コ', 'こ', 'ko'],
  ['サ', 'さ', 'sa'], ['シ', 'し', 'shi'], ['ス', 'す', 'su'], ['セ', 'せ', 'se'], ['ソ', 'そ', 'so'],
  ['タ', 'た', 'ta'], ['チ', 'ち', 'chi'], ['ツ', 'つ', 'tsu'], ['テ', 'て', 'te'], ['ト', 'と', 'to'],
  ['ナ', 'な', 'na'], ['ニ', 'に', 'ni'], ['ネ', 'ね', 'ne'], ['ノ', 'の', 'no'], ['ハ', 'は', 'ha'],
  ['マ', 'ま', 'ma'], ['メ', 'め', 'me'], ['ラ', 'ら', 'ra'], ['リ', 'り', 'ri'], ['ル', 'る', 'ru'],
  ['ロ', 'ろ', 'ro'], ['ワ', 'わ', 'wa'], ['ン', 'ん', 'n'],
];

const KATAKANA_TO_HIRAGANA_POOL: PromptEntry[] = KATAKANA_RAW.map(([kata, hira, romaji]) => ({
  question: kata,
  answer: hira,
  hint: 'カタカナ → ひらがな',
  speakText: hira,
  detail: {
    kanji: kata,
    reading: hira,
    romaji,
    meaningId: `Huruf katakana "${kata}" yang dibaca "${hira}" (${romaji})`,
    jlpt: 'KANA',
    usage: 'Dipakai untuk kata serapan asing, nama luar negeri, dan efek suara.',
    exampleJp: `カタカナの「${kata}」はひらがなの「${hira}」です。`,
    exampleRomaji: `Katakana no "${kata}" wa hiragana no "${hira}" desu.`,
    exampleId: `Katakana "${kata}" sama bunyinya dengan hiragana "${hira}".`,
  },
}));

const HIRA_DIGRAPHS: Record<string, string> = {
  きゃ: 'kya', きゅ: 'kyu', きょ: 'kyo', しゃ: 'sha', しゅ: 'shu', しょ: 'sho',
  ちゃ: 'cha', ちゅ: 'chu', ちょ: 'cho', にゃ: 'nya', にゅ: 'nyu', にょ: 'nyo',
  ひゃ: 'hya', ひゅ: 'hyu', ひょ: 'hyo', みゃ: 'mya', みゅ: 'myu', みょ: 'myo',
  りゃ: 'rya', りゅ: 'ryu', りょ: 'ryo', ぎゃ: 'gya', ぎゅ: 'gyu', ぎょ: 'gyo',
  じゃ: 'ja', じゅ: 'ju', じょ: 'jo', びゃ: 'bya', びゅ: 'byu', びょ: 'byo',
  ぴゃ: 'pya', ぴゅ: 'pyu', ぴょ: 'pyo',
};

const HIRA_MAP: Record<string, string> = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o',
  か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so',
  た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no',
  は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo',
  や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro',
  わ: 'wa', を: 'o', ん: 'n',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go',
  ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do',
  ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po',
  ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o',
};

function kanaToRomaji(input: string): string {
  const hira = input.replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
  let out = '';
  for (let i = 0; i < hira.length; i++) {
    const ch = hira[i];
    if (ch === 'っ') {
      const nextPair = hira.slice(i + 1, i + 3);
      const nextRom = HIRA_DIGRAPHS[nextPair] || HIRA_MAP[hira[i + 1]] || '';
      if (nextRom) out += nextRom[0];
      continue;
    }
    if (ch === 'ー') {
      if (out.length) out += out[out.length - 1];
      continue;
    }
    const pair = hira.slice(i, i + 2);
    if (HIRA_DIGRAPHS[pair]) {
      out += HIRA_DIGRAPHS[pair];
      i++;
      continue;
    }
    out += HIRA_MAP[ch] ?? ch;
  }
  return out;
}

const HAS_KANJI_RE = /[\u3400-\u4dbf\u4e00-\u9faf]/;

function kanaToCleanRomaji(input: string): string | undefined {
  const rom = kanaToRomaji(input);
  if (!rom || HAS_KANJI_RE.test(rom)) return undefined;
  return rom;
}

function makeJukugo(
  level: JlptLevel,
  question: string,
  answer: string,
  romaji: string,
  meaningId: string,
  usage: string,
  exampleJp: string,
  exampleRomaji: string,
  exampleId: string
): PromptEntry {
  return {
    question,
    answer,
    hint: `${level} 熟語 · Read in ひらがな`,
    speakText: answer,
    detail: { kanji: question, reading: answer, romaji, meaningId, jlpt: level, usage, exampleJp, exampleRomaji, exampleId },
  };
}

function makeVerb(
  level: JlptLevel,
  question: string,
  answer: string,
  romaji: string,
  meaningId: string,
  usage: string,
  exampleJp: string,
  exampleRomaji: string,
  exampleId: string
): PromptEntry {
  return {
    question,
    answer,
    hint: `${level} 動詞 · Read in ひらがな`,
    speakText: answer,
    detail: { kanji: question, reading: answer, romaji, meaningId, jlpt: level, usage, exampleJp, exampleRomaji, exampleId },
  };
}

function makeSingleWord(
  level: JlptLevel,
  question: string,
  answer: string,
  romaji: string,
  meaningId: string,
  usage: string,
  exampleJp: string,
  exampleRomaji: string,
  exampleId: string
): PromptEntry {
  return {
    question,
    answer,
    hint: `${level} 単語 · Read in ひらがな`,
    speakText: answer,
    detail: { kanji: question, reading: answer, romaji, meaningId, jlpt: level, usage, exampleJp, exampleRomaji, exampleId },
  };
}

// Only allow standalone single kanji that function as real, concrete standalone words in everyday Japanese
const STANDALONE_CONTEXT_KANJI = new Set<string>([
  '港', '浜', '海', '山', '川', '島', '湖', '池', '沼', '潟', '湾', '岸', '岬', '丘', '坂', '谷', '滝', '泉',
  '森', '林', '木', '草', '花', '桜', '空', '雲', '雨', '雪', '風', '波', '嵐', '雷', '炎', '火', '水', '氷',
  '光', '影', '闇', '星', '月', '石', '岩', '砂', '鉄', '金', '銀', '銅', '宝', '剣', '盾', '弓', '矢', '鎧',
  '鏡', '扉', '鍵', '船', '車', '駅', '町', '村', '国', '都', '家', '店', '道', '橋', '城', '塔', '門', '窓',
  '庭', '畑', '田', '魚', '鳥', '犬', '猫', '馬', '牛', '羊', '鹿', '虎', '狼', '熊', '竜', '龍', '蛇', '亀',
  '鬼', '神', '王', '心', '魂', '命', '夢', '愛', '声', '歌', '音', '色', '力', '技', '旅', '戦', '春', '夏',
  '秋', '冬', '朝', '昼', '夜', '晩', '米', '麦', '茶', '酒', '塩', '薬', '紙', '筆', '本', '服', '靴', '傘',
  '時計', '皿', '箱', '糸', '縄', '網', '鐘', '笛', '太鼓', '翼', '牙', '爪', '角', '霧', '露', '虹', '霜',
]);

const VERB_OKURIGANA_RE = /^[\u4e00-\u9faf]+[\u3041-\u3096]+$/;
const VERB_ENDING_RE = /[うくぐすつぬぶむる]$/;
const I_ADJ_OKURIGANA_RE = /^[\u4e00-\u9faf]+[\u3041-\u3096]*い$/;

type PromptCategory =
  | 'jukugo'
  | 'jukugo_verb'
  | 'jukugo_adj'
  | 'single_adj'
  | 'single_kanji'
  | 'single_verb';

function makeAdjective(
  level: JlptLevel,
  question: string,
  answer: string,
  romaji: string,
  meaningId: string,
  usage: string,
  exampleJp: string,
  exampleRomaji: string,
  exampleId: string
): PromptEntry {
  return {
    question,
    answer,
    hint: `${level} 形容詞 · Read in ひらがな`,
    speakText: answer,
    detail: { kanji: question, reading: answer, romaji, meaningId, jlpt: level, usage, exampleJp, exampleRomaji, exampleId },
  };
}

function classifyPromptCategory(entry: PromptEntry): PromptCategory {
  const q = entry.question;
  const h = entry.hint || '';
  const u = (entry.detail?.usage || '').toLowerCase();
  const kanjiMatches = q.match(/[\u4e00-\u9faf]/g) || [];
  const kanjiCount = kanjiMatches.length;

  const isVerb = h.includes('動詞') || u.includes('verb') || u.includes('kata kerja') || (VERB_OKURIGANA_RE.test(q) && VERB_ENDING_RE.test(q) && !q.endsWith('い'));
  const isAdj =
    h.includes('形容詞') ||
    u.includes('adj') ||
    u.includes('kata sifat') ||
    u.includes('形容') ||
    (I_ADJ_OKURIGANA_RE.test(q) && kanjiCount >= 1);

  if (kanjiCount >= 2 && isVerb) return 'jukugo_verb';
  if (kanjiCount >= 2 && isAdj) return 'jukugo_adj';
  if (kanjiCount >= 2) return 'jukugo';
  if (kanjiCount === 1 && isAdj) return 'single_adj';
  if (kanjiCount === 1 && isVerb) return 'single_verb';
  return 'single_kanji';
}

// Curated single & compound adjectives + compound verbs per level for rich boss battles
const BOSS_EXTRA_BANK: Record<JlptLevel, PromptEntry[]> = {
  N5: [
    makeAdjective('N5', '大きい', 'おおきい', 'ookii', 'Besar', 'Kata sifat -i (kanji tunggal).', '大きい竜が現れた。', 'Ookii ryuu ga arawareta.', 'Seekor naga besar muncul.'),
    makeAdjective('N5', '小さい', 'ちいさい', 'chiisai', 'Kecil', 'Kata sifat -i (kanji tunggal).', '小さい光が揺れる。', 'Chiisai hikari ga yureru.', 'Cahaya kecil bergoyang.'),
    makeAdjective('N5', '高い', 'たかい', 'takai', 'Tinggi / Mahal', 'Kata sifat -i (kanji tunggal).', '高い山を登る。', 'Takai yama wo noboru.', 'Mendaki gunung tinggi.'),
    makeAdjective('N5', '強い', 'つよい', 'tsuyoi', 'Kuat', 'Kata sifat -i (kanji tunggal).', '強い敵と戦う。', 'Tsuyoi teki to tatakau.', 'Bertarung melawan musuh kuat.'),
    makeAdjective('N5', '新しい', 'あたらしい', 'atarashii', 'Baru', 'Kata sifat -i (kanji tunggal).', '新しい剣を手に入れた。', 'Atarashii ken wo te ni ireta.', 'Mendapatkan pedang baru.'),
    makeAdjective('N5', '元気', 'げんき', 'genki', 'Sehat / Bersemangat', 'Jukugo kata sifat -na.', '今日も元気です。', 'Kyou mo genki desu.', 'Hari ini juga sehat.'),
    makeAdjective('N5', '有名', 'ゆうめい', 'yuumei', 'Terkenal', 'Jukugo kata sifat -na.', '有名な城を訪れた。', 'Yuumei na shiro wo otozureta.', 'Mengunjungi kastel terkenal.'),
    makeVerb('N5', '勉強する', 'べんきょうする', 'benkyou suru', 'Belajar', 'Jukugo kata kerja.', '毎日漢字を勉強する。', 'Mainichi kanji wo benkyou suru.', 'Belajar kanji setiap hari.'),
    makeVerb('N5', '買い物する', 'かいものする', 'kaimono suru', 'Berbelanja', 'Jukugo kata kerja.', '駅で買い物する。', 'Eki de kaimono suru.', 'Berbelanja di stasiun.'),
  ],
  N4: [
    makeAdjective('N4', '安全', 'あんぜん', 'anzen', 'Aman', 'Jukugo kata sifat -na.', 'ここは安全な町だ。', 'Koko wa anzen na machi da.', 'Ini adalah kota yang aman.'),
    makeAdjective('N4', '危険', 'きけん', 'kiken', 'Berbahaya', 'Jukugo kata sifat -na.', '危険な道を通る。', 'Kiken na michi wo tooru.', 'Melewati jalan berbahaya.'),
    makeAdjective('N4', '大切', 'たいせつ', 'taisetsu', 'Penting / Berharga', 'Jukugo kata sifat -na.', '大切な仲間を守る。', 'Taisetsu na nakama wo mamoru.', 'Melindungi rekan yang berharga.'),
    makeAdjective('N4', '特別', 'とくべつ', 'tokubetsu', 'Spesial / Khusus', 'Jukugo kata sifat -na.', '特別な力を秘めている。', 'Tokubetsu na chikara wo himete iru.', 'Menyimpan kekuatan khusus.'),
    makeAdjective('N4', '深い', 'ふかい', 'fukai', 'Dalam', 'Kata sifat -i (kanji tunggal).', '深い海へ潜る。', 'Fukai umi e moguru.', 'Menyelam ke laut dalam.'),
    makeAdjective('N4', '速い', 'はやい', 'hayai', 'Cepat', 'Kata sifat -i (kanji tunggal).', '速い風のように走る。', 'Hayai kaze no you ni hashiru.', 'Berlari secepat angin.'),
    makeAdjective('N4', '重い', 'おもい', 'omoi', 'Berat', 'Kata sifat -i (kanji tunggal).', '重い盾を構える。', 'Omoi tate wo kamaeru.', 'Mengangkat perisai berat.'),
    makeAdjective('N4', '暗い', 'くらい', 'kurai', 'Gelap', 'Kata sifat -i (kanji tunggal).', '暗い森を進む。', 'Kurai mori wo susumu.', 'Melangkah di hutan gelap.'),
    makeVerb('N4', '出発する', 'しゅっぱつする', 'shuppatsu suru', 'Berangkat', 'Jukugo kata kerja.', '朝早く出発する。', 'Asa hayaku shuppatsu suru.', 'Berangkat pagi-pagi.'),
    makeVerb('N4', '準備する', 'じゅんびする', 'junbi suru', 'Mempersiapkan', 'Jukugo kata kerja.', '旅の道具を準備する。', 'Tabi no dougu wo junbi suru.', 'Mempersiapkan perlengkapan perjalanan.'),
    makeVerb('N4', '練習する', 'れんしゅうする', 'renshuu suru', 'Berlatih', 'Jukugo kata kerja.', '技を何度も練習する。', 'Waza wo nando mo renshuu suru.', 'Melatih jurus berkali-kali.'),
  ],
  N3: [
    makeAdjective('N3', '正確', 'せいかく', 'seikaku', 'Akurat / Tepat', 'Jukugo kata sifat -na.', '正確な読み方を選ぶ。', 'Seikaku na yomikata wo erabu.', 'Memilih cara baca yang tepat.'),
    makeAdjective('N3', '重要', 'じゅうよう', 'juuyou', 'Penting / Krusial', 'Jukugo kata sifat -na.', '重要な決断を下す。', 'Juuyou na ketsudan wo kudasu.', 'Membuat keputusan penting.'),
    makeAdjective('N3', '複雑', 'ふくざつ', 'fukuzatsu', 'Rumit / Kompleks', 'Jukugo kata sifat -na.', '複雑な紋様が刻まれている。', 'Fukuzatsu na monyou ga kizamarete iru.', 'Ukiran motif rumit terukir di sana.'),
    makeAdjective('N3', '鋭い', 'するどい', 'surudoi', 'Tajam', 'Kata sifat -i (kanji tunggal).', '鋭い牙が光った。', 'Surudoi kiba ga hikatta.', 'Taring tajam berkilau.'),
    makeAdjective('N3', '激しい', 'はげしい', 'hageshii', 'Hebat / Sengit', 'Kata sifat -i (kanji tunggal).', '激しい嵐が吹き荒れる。', 'Hageshii arashi ga fukiareru.', 'Badai hebat bertiup kencang.'),
    makeAdjective('N3', '美しい', 'うつくしい', 'utsukushii', 'Indah / Cantik', 'Kata sifat -i (kanji tunggal).', '美しい星空を見上げる。', 'Utsukushii hoshizora wo miageru.', 'Menatap langit berbintang indah.'),
    makeAdjective('N3', '優しい', 'やさしい', 'yasashii', 'Lembut / Baik hati', 'Kata sifat -i (kanji tunggal).', '優しい光が包む。', 'Yasashii hikari ga tsutsumu.', 'Cahaya lembut menyelimuti.'),
    makeVerb('N3', '挑戦する', 'ちょうせんする', 'chousen suru', 'Menantang', 'Jukugo kata kerja.', '最強の竜に挑戦する。', 'Saikyou no ryuu ni chousen suru.', 'Menantang naga terkuat.'),
    makeVerb('N3', '発見する', 'はっけんする', 'hakken suru', 'Menemukan', 'Jukugo kata kerja.', '古い化石を発見する。', 'Furui kaseki wo hakken suru.', 'Menemukan fosil kuno.'),
    makeVerb('N3', '引き受ける', 'ひきうける', 'hikiukeru', 'Menanggung / Menerima tugas', 'Jukugo kata kerja majemuk.', '難しい役目を引き受ける。', 'Muzukashii yakume wo hikiukeru.', 'Menerima tugas sulit.'),
  ],
  N2: [
    makeAdjective('N2', '強烈', 'きょうれつ', 'kyouretsu', 'Dahsyat / Sangat kuat', 'Jukugo kata sifat -na.', '強烈な光線を放った。', 'Kyouretsu na kousen wo hanatta.', 'Menembakkan sinar yang dahsyat.'),
    makeAdjective('N2', '勇敢', 'ゆうかん', 'yuukan', 'Berani / Gagah', 'Jukugo kata sifat -na.', '勇敢な戦士が立ち向かう。', 'Yuukan na senshi ga tachimukau.', 'Prajurit berani menghadapi lawan.'),
    makeAdjective('N2', '壮大', 'そうだい', 'soudai', 'Megah / Luar biasa luas', 'Jukugo kata sifat -na.', '壮大な物語が始まる。', 'Soudai na monogatari ga hajimaru.', 'Kisah megah dimulai.'),
    makeAdjective('N2', '厳粛', 'げんしゅく', 'genshuku', 'Khidmat / Agung', 'Jukugo kata sifat -na.', '厳粛な空気が流れる。', 'Genshuku na kuuki ga nagareru.', 'Suasana khidmat mengalir.'),
    makeAdjective('N2', '険しい', 'けわしい', 'kewashii', 'Curam / Terjal', 'Kata sifat -i (kanji tunggal).', '険しい谷を越える。', 'Kewashii tani wo koeru.', 'Melewati lembah terjal.'),
    makeAdjective('N2', '尊い', 'とうとい', 'toutoi', 'Mulia / Berharga', 'Kata sifat -i (kanji tunggal).', '尊い命を守る。', 'Toutoi inochi wo mamoru.', 'Melindungi nyawa yang mulia.'),
    makeAdjective('N2', '厚い', 'あつい', 'atsui', 'Tebal', 'Kata sifat -i (kanji tunggal).', '厚い鱗が体を覆う。', 'Atsui uroko ga karada wo oou.', 'Sisik tebal menutupi tubuh.'),
    makeVerb('N2', '突破する', 'とっぱする', 'toppa suru', 'Menembus batas', 'Jukugo kata kerja.', '闇の結界を突破する。', 'Yami no kekkai wo toppa suru.', 'Menembus penghalang kegelapan.'),
    makeVerb('N2', '立ち向かう', 'たちむかう', 'tachimukau', 'Menghadapi dengan berani', 'Jukugo kata kerja majemuk.', '巨大な竜に立ち向かう。', 'Kyodai na ryuu ni tachimukau.', 'Menghadapi naga raksasa.'),
    makeVerb('N2', '解き放つ', 'ときはなつ', 'tokihanatsu', 'Melepaskan kekuatan', 'Jukugo kata kerja majemuk.', '封印された力を解き放つ。', 'Fuuin sareta chikara wo tokihanatsu.', 'Melepaskan kekuatan tersegel.'),
  ],
  N1: [
    makeAdjective('N1', '壮絶', 'そうぜつ', 'souzetsu', 'Luar biasa sengit / Heroik', 'Jukugo kata sifat -na.', '壮絶な戦いの幕開け。', 'Souzetsu na tatakai no makuake.', 'Pembukaan pertempuran yang luar biasa sengit.'),
    makeAdjective('N1', '冷徹', 'れいてつ', 'reitetsu', 'Dingin tajam / Tenang mematikan', 'Jukugo kata sifat -na.', '冷徹な瞳で見据える。', 'Reitetsu na hitomi de misueru.', 'Menatap dengan mata yang dingin tajam.'),
    makeAdjective('N1', '崇高', 'すうこう', 'suukou', 'Luhur / Agung mulia', 'Jukugo kata sifat -na.', '崇高な志を貫く。', 'Suukou na kokorozashi wo tsuranuku.', 'Meneguhkan cita-cita luhur.'),
    makeAdjective('N1', '頑強', 'がんきょう', 'gankyou', 'Kokoh tangguh tak tergoyahkan', 'Jukugo kata sifat -na.', '頑強な骨の鎧。', 'Gankyou na hone no yoroi.', 'Zirah tulang yang kokoh tangguh.'),
    makeAdjective('N1', '凄まじい', 'すさまじい', 'susamajii', 'Dahsyat mengerikan', 'Kata sifat -i (kanji tunggal).', '凄まじい雷が落ちた。', 'Susamajii kaminari ga ochita.', 'Petir dahsyat menyambar.'),
    makeAdjective('N1', '輝かしい', 'かがやかしい', 'kagayakashii', 'Gemilang / Cemerlang', 'Kata sifat -i (kanji tunggal).', '輝かしい勝利を掴む。', 'Kagayakashii shouri wo tsukamu.', 'Meraih kemenangan gemilang.'),
    makeAdjective('N1', '清い', 'きよい', 'kiyoi', 'Suci / Jernih murni', 'Kata sifat -i (kanji tunggal).', '清い風が吹き抜ける。', 'Kiyoi kaze ga fukinukeru.', 'Angin jernih berembus lewat.'),
    makeVerb('N1', '覚醒する', 'かくせいする', 'kakusei suru', 'Bangkit / Terjaga penuh', 'Jukugo kata kerja.', '古の龍が覚醒する。', 'Inishie no ryuu ga kakusei suru.', 'Naga kuno bangkit.'),
    makeVerb('N1', '凌駕する', 'りょうがする', 'ryouga suru', 'Melampaui batas lawan', 'Jukugo kata kerja.', '伝説の技を凌駕する。', 'Densetsu no waza wo ryouga suru.', 'Melampaui jurus legendaris.'),
    makeVerb('N1', '撃ち抜く', 'うちぬく', 'uchinuku', 'Menembak tembus', 'Jukugo kata kerja majemuk.', '光の矢で核心を撃ち抜く。', 'Hikari no ya de kakushin wo uchinuku.', 'Menembus inti dengan panah cahaya.'),
  ],
};

// Sliding anti-repeat history for long Boss battles so every question stays fresh!
const recentBossQuestions: Record<string, string[]> = {};

// Curated Jukugo reading banks with full Indonesian meanings, romaji & example sentences
const FALLBACK_JUKUGO: Record<JlptLevel, PromptEntry[]> = {
  N5: [
    makeJukugo('N5', '火山', 'かざん', 'kazan', 'Gunung berapi', 'Kata benda (火 api + 山 gunung).', '富士山は有名な火山です。', 'Fujisan wa yuumei na kazan desu.', 'Gunung Fuji adalah gunung berapi terkenal.'),
    makeJukugo('N5', '電気', 'でんき', 'denki', 'Listrik / Lampu', 'Kata benda (電 listrik + 気 energi).', '電気をつけてください。', 'Denki wo tsukete kudasai.', 'Tolong nyalakan lampunya.'),
    makeJukugo('N5', '毎日', 'まいにち', 'mainichi', 'Setiap hari', 'Kata keterangan waktu.', '毎日日本語を勉強します。', 'Mainichi nihongo wo benkyou shimasu.', 'Setiap hari saya belajar bahasa Jepang.'),
    makeJukugo('N5', '天気', 'てんき', 'tenki', 'Cuaca', 'Kata benda (天 langit + 気 udara).', '今日はいい天気ですね。', 'Kyou wa ii tenki desu ne.', 'Hari ini cuacanya bagus ya.'),
    makeJukugo('N5', '花火', 'はなび', 'hanabi', 'Kembang api', 'Kata benda (花 bunga + 火 api).', '夏に花火を見ました。', 'Natsu ni hanabi wo mimashita.', 'Saya melihat kembang api di musim panas.'),
    makeJukugo('N5', '今日', 'きょう', 'kyou', 'Hari ini', 'Bacaan khusus (jukujikun) dari 今+日.', '今日は月曜日です。', 'Kyou wa getsuyoubi desu.', 'Hari ini adalah hari Senin.'),
    makeJukugo('N5', '学生', 'がくせい', 'gakusei', 'Pelajar / Mahasiswa', 'Kata benda (学 belajar + 生 hidup).', '私は大学の学生です。', 'Watashi wa daigaku no gakusei desu.', 'Saya adalah mahasiswa universitas.'),
    makeJukugo('N5', '電車', 'でんしゃ', 'densha', 'Kereta listrik', 'Kata benda (電 listrik + 車 kendaraan).', '電車で東京へ行きます。', 'Densha de Toukyou e ikimasu.', 'Pergi ke Tokyo naik kereta.'),
    makeJukugo('N5', '先生', 'せんせい', 'sensei', 'Guru / Dokter', 'Panggilan hormat untuk pengajar.', '田中先生はやさしいです。', 'Tanaka-sensei wa yasashii desu.', 'Guru Tanaka sangat baik hati.'),
    makeJukugo('N5', '日本', 'にほん', 'nihon', 'Jepang', 'Bisa dibaca にほん atau にっぽん.', '日本へ旅行したいです。', 'Nihon e ryokou shitai desu.', 'Saya ingin berwisata ke Jepang.'),
    makeJukugo('N5', '名前', 'なまえ', 'namae', 'Nama', 'Kata benda sehari-hari.', 'お名前は何ですか。', 'Onamae wa nan desu ka.', 'Siapa nama Anda?'),
    makeJukugo('N5', '電話', 'でんわ', 'denwa', 'Telepon', 'Kata benda / suru-verb (する).', 'あとで電話します。', 'Ato de denwa shimasu.', 'Nanti saya telepon ya.'),
    makeJukugo('N5', '元気', 'げんき', 'genki', 'Sehat / Bersemangat', 'Kata sifat -na.', 'お元気ですか。', 'Ogenki desu ka.', 'Apa kabar / sehatkah Anda?'),
    makeJukugo('N5', '時間', 'じかん', 'jikan', 'Waktu / Jam', 'Kata benda (時 waktu + 間 jeda).', '時間がありません。', 'Jikan ga arimasen.', 'Saya tidak punya waktu.'),
    makeJukugo('N5', '学校', 'がっこう', 'gakkou', 'Sekolah', 'Konsonan ganda つ kecil: がっこう.', '八時に学校へ行きます。', 'Hachiji ni gakkou e ikimasu.', 'Pergi ke sekolah jam delapan.'),
    makeJukugo('N5', '明日', 'あした', 'ashita', 'Besok', 'Bacaan khusus (jukujikun).', '明日また会いましょう。', 'Ashita mata aimashou.', 'Sampai bertemu lagi besok.'),
    makeJukugo('N5', '先生', 'せんせい', 'sensei', 'Guru', 'Kata benda sapaan hormat.', '先生に質問しました。', 'Sensei ni shitsumon shimashita.', 'Bertanya kepada guru.'),
    makeJukugo('N5', '大学', 'だいがく', 'daigaku', 'Universitas', 'Kata benda (大 besar + 学 belajar).', '東京の大学へ通います。', 'Toukyou no daigaku e kayoimasu.', 'Kuliah di universitas Tokyo.'),
    makeJukugo('N5', '午前', 'ごぜん', 'gozen', 'Pagi / A.M.', 'Penanda waktu sebelum tengah hari.', '午前十時に会います。', 'Gozen juuji ni aimasu.', 'Bertemu pukul sepuluh pagi.'),
    makeJukugo('N5', '午後', 'ごご', 'gogo', 'Sore / P.M.', 'Penanda waktu sesudah tengah hari.', '午後は図書館へ行きます。', 'Gogo wa toshokan e ikimasu.', 'Sore hari pergi ke perpustakaan.'),
    makeJukugo('N5', '外国', 'がいこく', 'gaikoku', 'Luar negeri', 'Kata benda (外 luar + 国 negara).', '外国の料理を食べます。', 'Gaikoku no ryouri wo tabemasu.', 'Makan masakan luar negeri.'),
    makeJukugo('N5', '友達', 'ともだち', 'tomodachi', 'Teman', 'Kata benda sehari-hari.', '友達と映画を見ました。', 'Tomodachi to eiga wo mimashita.', 'Menonton film bersama teman.'),
    makeJukugo('N5', '毎月', 'まいつき', 'maitsuki', 'Setiap bulan', 'Kata keterangan waktu.', '毎月雑誌を買います。', 'Maitsuki zasshi wo kaimasu.', 'Membeli majalah setiap bulan.'),
    makeJukugo('N5', '毎年', 'まいとし', 'maitoshi', 'Setiap tahun', 'Bisa juga dibaca まいねん.', '毎年旅行に行きます。', 'Maitoshi ryokou ni ikimasu.', 'Setiap tahun pergi berwisata.'),
    makeJukugo('N5', '来週', 'らいしゅう', 'raishuu', 'Minggu depan', 'Kata benda waktu.', '来週テストがあります。', 'Raishuu tesuto ga arimasu.', 'Minggu depan ada ujian.'),
    makeJukugo('N5', '今週', 'こんしゅう', 'konshuu', 'Minggu ini', 'Kata benda waktu.', '今週はとても忙しいです。', 'Konshuu wa totemo isogashii desu.', 'Minggu ini sangat sibuk.'),
    makeJukugo('N5', '先週', 'せんしゅう', 'senshuu', 'Minggu lalu', 'Kata benda waktu.', '先週海へ行きました。', 'Senshuu umi e ikimashita.', 'Minggu lalu pergi ke laut.'),
    makeJukugo('N5', '図書館', 'としょかん', 'toshokan', 'Perpustakaan', 'Tempat meminjam buku.', '図書館で本を借ります。', 'Toshokan de hon wo karimasu.', 'Meminjam buku di perpustakaan.'),
    makeJukugo('N5', '飛行機', 'ひこうき', 'hikouki', 'Pesawat terbang', 'Kendaraan udara.', '飛行機で日本へ行きます。', 'Hikouki de Nihon e ikimasu.', 'Pergi ke Jepang naik pesawat.'),
    makeJukugo('N5', '自転車', 'じてんしゃ', 'jitensha', 'Sepeda', 'Kendaraan roda dua.', '自転車で駅へ行きます。', 'Jitensha de eki e ikimasu.', 'Pergi ke stasiun naik sepeda.'),
    makeJukugo('N5', '自動車', 'じどうしゃ', 'jidousha', 'Mobil', 'Kendaraan bermotor.', '父は自動車を運転します。', 'Chichi wa jidousha wo unten shimasu.', 'Ayah mengendarai mobil.'),
    makeJukugo('N5', '新聞', 'しんぶん', 'shinbun', 'Koran / Surat kabar', 'Kata benda.', '毎朝新聞を読みます。', 'Maiasa shinbun wo yomimasu.', 'Setiap pagi membaca koran.'),
    makeJukugo('N5', '料理', 'りょうり', 'ryouri', 'Masakan', 'Kata benda / suru-verb.', '母の料理はおいしいです。', 'Haha no ryouri wa oishii desu.', 'Masakan ibu sangat enak.'),
    makeJukugo('N5', '買い物', 'かいもの', 'kaimono', 'Belanja', 'Kata benda / suru-verb.', 'デパートで買い物します。', 'Depaato de kaimono shimasu.', 'Berbelanja di department store.'),
    makeJukugo('N5', '誕生日', 'たんじょうび', 'tanjoubi', 'Hari ulang tahun', 'Hari kelahiran.', '誕生日にケーキを食べます。', 'Tanjoubi ni keeki wo tabemasu.', 'Makan kue saat ulang tahun.'),
    makeJukugo('N5', '水泳', 'すいえい', 'suiei', 'Berenang / Olahraga renang', 'Kata benda.', '水泳が得意です。', 'Suiei ga tokui desu.', 'Saya mahir berenang.'),
    makeJukugo('N5', '天気予報', 'てんきよほう', 'tenkiyohou', 'Prakiraan cuaca', 'Kata benda berita.', '朝の天気予報を見ました。', 'Asa no tenkiyohou wo mimashita.', 'Menonton prakiraan cuaca pagi.'),
    makeJukugo('N5', '土曜日', 'どようび', 'doyoubi', 'Hari Sabtu', 'Hari keenam dalam seminggu.', '土曜日は休みです。', 'Doyoubi wa yasumi desu.', 'Hari Sabtu adalah hari libur.'),
    makeJukugo('N5', '日曜日', 'にちようび', 'nichiyoubi', 'Hari Minggu', 'Hari ketujuh dalam seminggu.', '日曜日に公園へ行きます。', 'Nichiyoubi ni kouen e ikimasu.', 'Hari Minggu pergi ke taman.'),
    makeJukugo('N5', '手紙', 'てがみ', 'tegami', 'Surat', 'Kata benda (手 tangan + 紙 kertas).', '友達に手紙を書きました。', 'Tomodachi ni tegami wo kakimashita.', 'Menulis surat untuk teman.'),
    makeJukugo('N5', '家族', 'かぞく', 'kazoku', 'Keluarga', 'Kata benda.', '家族みんなで出かけます。', 'Kazoku minna de dekakemasu.', 'Pergi keluar bersama seluruh keluarga.'),
    makeJukugo('N5', '両親', 'りょうしん', 'ryoushin', 'Kedua orang tua', 'Ayah dan ibu.', '両親にプレゼントを贈ります。', 'Ryoushin ni purezento wo okurimasu.', 'Memberi hadiah untuk orang tua.'),
    makeJukugo('N5', '食べ物', 'たべもの', 'tabemono', 'Makanan', 'Kata benda.', '好きな食べ物は何ですか。', 'Suki na tabemono wa nan desu ka.', 'Apa makanan kesukaanmu?'),
    makeJukugo('N5', '飲み物', 'のみもの', 'nomimono', 'Minuman', 'Kata benda.', '冷たい飲み物をください。', 'Tsumetai nomimono wo kudasai.', 'Tolong berikan minuman dingin.'),
    makeVerb('N5', '食べる', 'たべる', 'taberu', 'Makan', 'Kata kerja golongan 2 (ichidan).', '朝ごはんを食べる。', 'Asagohan wo taberu.', 'Makan sarapan.'),
    makeVerb('N5', '飲む', 'のむ', 'nomu', 'Minum', 'Kata kerja golongan 1 (godan).', '水をたくさん飲む。', 'Mizu wo takusan nomu.', 'Minum banyak air.'),
    makeVerb('N5', '行く', 'いく', 'iku', 'Pergi', 'Kata kerja golongan 1 (godan).', '毎日学校へ行く。', 'Mainichi gakkou e iku.', 'Pergi ke sekolah setiap hari.'),
    makeVerb('N5', '来る', 'くる', 'kuru', 'Datang', 'Kata kerja tidak beraturan.', '友達が家に来る。', 'Tomodachi ga ie ni kuru.', 'Teman datang ke rumah.'),
    makeVerb('N5', '見る', 'みる', 'miru', 'Melihat / Menonton', 'Kata kerja golongan 2.', '夜空の星を見る。', 'Yozora no hoshi wo miru.', 'Melihat bintang di langit malam.'),
    makeVerb('N5', '聞く', 'きく', 'kiku', 'Mendengar / Bertanya', 'Kata kerja golongan 1.', '音楽を聞きながら歩く。', 'Ongaku wo kikinagara aruku.', 'Berjalan sambil mendengar musik.'),
    makeVerb('N5', '読む', 'よむ', 'yomu', 'Membaca', 'Kata kerja golongan 1.', '図書館で本を読む。', 'Toshokan de hon wo yomu.', 'Membaca buku di perpustakaan.'),
    makeVerb('N5', '書く', 'かく', 'kaku', 'Menulis', 'Kata kerja golongan 1.', 'ノートに漢字を書く。', 'Nooto ni kanji wo kaku.', 'Menulis kanji di buku catatan.'),
    makeVerb('N5', '話す', 'はなす', 'hanasu', 'Berbicara', 'Kata kerja golongan 1.', '日本語で話す。', 'Nihongo de hanasu.', 'Berbicara dalam bahasa Jepang.'),
    makeVerb('N5', '買う', 'かう', 'kau', 'Membeli', 'Kata kerja golongan 1.', '駅で切符を買う。', 'Eki de kippu wo kau.', 'Membeli tiket di stasiun.'),
    makeVerb('N5', '歩く', 'あるく', 'aruku', 'Berjalan kaki', 'Kata kerja golongan 1.', '港の近くを歩く。', 'Minato no chikaku wo aruku.', 'Berjalan di dekat pelabuhan.'),
    makeVerb('N5', '泳ぐ', 'およぐ', 'oyogu', 'Berenang', 'Kata kerja golongan 1.', '夏に海で泳ぐ。', 'Natsu ni umi de oyogu.', 'Berenang di laut saat musim panas.'),
    makeSingleWord('N5', '港', 'みなと', 'minato', 'Pelabuhan', 'Kanji tunggal yang langsung bermakna utuh.', '港に大きな船が来た。', 'Minato ni ookina fune ga kita.', 'Kapal besar tiba di pelabuhan.'),
    makeSingleWord('N5', '浜', 'はま', 'hama', 'Pantai berpasir / Pesisir', 'Kanji tunggal yang langsung dipakai sebagai kata benda.', '朝の浜はとても静かだ。', 'Asa no hama wa totemo shizuka da.', 'Pantai di pagi hari sangat tenang.'),
    makeSingleWord('N5', '橋', 'はし', 'hashi', 'Jembatan', 'Kanji tunggal yang berdiri sendiri.', '長い橋を渡ります。', 'Nagai hashi wo watarimasu.', 'Menyeberangi jembatan panjang.'),
  ],
  N4: [
    makeJukugo('N4', '台風', 'たいふう', 'taifuu', 'Topan / Angin taifun', 'Istilah cuaca musim gugur di Jepang.', '台風が近づいています。', 'Taifuu ga chikazuite imasu.', 'Topan sedang mendekat.'),
    makeJukugo('N4', '計画', 'けいかく', 'keikaku', 'Rencana', 'Kata benda / suru-verb.', '旅行の計画を立てます。', 'Ryokou no keikaku wo tatemasu.', 'Membuat rencana perjalanan.'),
    makeJukugo('N4', '世界', 'せかい', 'sekai', 'Dunia', 'Kata benda (世 zaman + 界 batas).', '世界中を旅したいです。', 'Sekaijuu wo tabi shitai desu.', 'Saya ingin berkeliling dunia.'),
    makeJukugo('N4', '経験', 'けいけん', 'keiken', 'Pengalaman', 'Kata benda / suru-verb.', 'いい経験になりました。', 'Ii keiken ni narimashita.', 'Itu menjadi pengalaman yang baik.'),
    makeJukugo('N4', '安心', 'あんしん', 'anshin', 'Lega / Tenang hati', 'Kata sifat -na & suru-verb.', '無事に着いて安心しました。', 'Buji ni tsuite anshin shimashita.', 'Lega karena sudah sampai dengan selamat.'),
    makeJukugo('N4', '空気', 'くうき', 'kuuki', 'Udara / Suasana', 'Kata benda.', '山の空気はきれいです。', 'Yama no kuuki wa kirei desu.', 'Udara di gunung sangat bersih.'),
    makeJukugo('N4', '海岸', 'かいがん', 'kaigan', 'Pantai / Pesisir laut', 'Kata benda (海 laut + 岸 tepi).', '海岸を散歩しました。', 'Kaigan wo sanpo shimashita.', 'Saya jalan-jalan di tepi pantai.'),
    makeJukugo('N4', '空港', 'くうこう', 'kuukou', 'Bandara', 'Kata benda (空 langit + 港 pelabuhan).', '空港まで車で送ります。', 'Kuukou made kuruma de okurimasu.', 'Saya antar sampai bandara dengan mobil.'),
    makeJukugo('N4', '準備', 'じゅんび', 'junbi', 'Persiapan', 'Kata benda / suru-verb.', '出発の準備ができました。', 'Shuppatsu no junbi ga dekimashita.', 'Persiapan keberangkatan sudah selesai.'),
    makeJukugo('N4', '練習', 'れんしゅう', 'renshuu', 'Latihan', 'Kata benda / suru-verb.', '毎日漢字を練習します。', 'Mainichi kanji wo renshuu shimasu.', 'Setiap hari berlatih kanji.'),
    makeJukugo('N4', '交通', 'こうつう', 'koutsuu', 'Lalu lintas / Transportasi', 'Kata benda.', '東京は交通が便利です。', 'Toukyou wa koutsuu ga benri desu.', 'Transportasi di Tokyo sangat praktis.'),
    makeJukugo('N4', '地図', 'ちず', 'chizu', 'Peta', 'Kata benda (地 tanah + 図 gambar).', '地図を見ながら歩きます。', 'Chizu wo minagara arukimasu.', 'Berjalan sambil melihat peta.'),
    makeJukugo('N4', '灯台', 'とうだい', 'toudai', 'Mercusuar', 'Kata benda (灯 lentera + 台 menara).', '海に白い灯台が見えます。', 'Umi ni shiroi toudai ga miemasu.', 'Terlihat mercusuar putih di laut.'),
    makeJukugo('N4', '海峡', 'かいきょう', 'kaikyou', 'Selat laut', 'Kata benda geografis.', '船が海峡を渡ります。', 'Fune ga kaikyou wo watarimasu.', 'Kapal menyeberangi selat.'),
    makeJukugo('N4', '旅館', 'りょかん', 'ryokan', 'Penginapan tradisional Jepang', 'Akomodasi bertatami & onsen.', '京都の旅館に泊まります。', 'Kyouto no ryokan ni tomarimasu.', 'Menginap di ryokan Kyoto.'),
    makeJukugo('N4', '説明', 'せつめい', 'setsumei', 'Penjelasan', 'Kata benda / suru-verb.', 'もう一度説明してください。', 'Mou ichido setsumei shite kudasai.', 'Tolong jelaskan sekali lagi.'),
    makeJukugo('N4', '約束', 'やくそく', 'yakusoku', 'Janji', 'Kata benda / suru-verb.', '友達と約束があります。', 'Tomodachi to yakusoku ga arimasu.', 'Ada janji dengan teman.'),
    makeJukugo('N4', '出発', 'しゅっぱつ', 'shuppatsu', 'Keberangkatan', 'Kata benda / suru-verb.', 'バスは九時に出発します。', 'Basu wa kuji ni shuppatsu shimasu.', 'Bus berangkat pukul sembilan.'),
    makeJukugo('N4', '安全', 'あんぜん', 'anzen', 'Aman / Keselamatan', 'Kata sifat -na.', 'ここはとても安全です。', 'Koko wa totemo anzen desu.', 'Di sini sangat aman.'),
    makeJukugo('N4', '歴史', 'れきし', 'rekishi', 'Sejarah', 'Kata benda.', '日本の歴史が好きです。', 'Nihon no rekishi ga suki desu.', 'Saya suka sejarah Jepang.'),
    makeJukugo('N4', '文化', 'ぶんか', 'bunka', 'Budaya', 'Kata benda.', '外国の文化を学びます。', 'Gaikoku no bunka wo manabimasu.', 'Mempelajari budaya negara asing.'),
    makeJukugo('N4', '習慣', 'しゅうかん', 'shuukan', 'Kebiasaan / Adat', 'Kata benda.', '早起きの習慣をつけます。', 'Hayaoki no shuukan wo tsukemasu.', 'Membiasakan bangun pagi.'),
    makeJukugo('N4', '自由', 'じゆう', 'jiyuu', 'Bebas / Kebebasan', 'Kata benda & kata sifat -na.', '今日は自由な時間があります。', 'Kyou wa jiyuu na jikan ga arimasu.', 'Hari ini ada waktu bebas.'),
    makeJukugo('N4', '意見', 'いけん', 'iken', 'Pendapat / Opini', 'Kata benda.', 'あなたの意見を聞かせてください。', 'Anata no iken wo kikasete kudasai.', 'Tolong ceritakan pendapat Anda.'),
    makeJukugo('N4', '産業', 'さんぎょう', 'sangyou', 'Industri', 'Kata benda ekonomi.', 'この町は自動車産業が盛んです。', 'Kono machi wa jidousha sangyou ga sakan desu.', 'Kota ini industrinya maju.'),
    makeJukugo('N4', '教育', 'きょういく', 'kyouiku', 'Pendidikan', 'Kata benda / suru-verb.', '教育はとても大切です。', 'Kyouiku wa totemo taisetsu desu.', 'Pendidikan sangatlah penting.'),
    makeJukugo('N4', '社会', 'しゃかい', 'shakai', 'Masyarakat / Sosial', 'Kata benda.', '社会のルールを守ります。', 'Shakai no ruuru wo mamorimasu.', 'Mematuhi aturan masyarakat.'),
    makeJukugo('N4', '技術', 'ぎじゅつ', 'gijutsu', 'Teknologi / Keahlian', 'Kata benda.', '新しい技術を研究しています。', 'Atarashii gijutsu wo kenkyuu shite imasu.', 'Sedang meneliti teknologi baru.'),
    makeJukugo('N4', '研究', 'けんきゅう', 'kenkyuu', 'Penelitian / Riset', 'Kata benda / suru-verb.', '大学で科学を研究します。', 'Daigaku de kagaku wo kenkyuu shimasu.', 'Meneliti sains di universitas.'),
    makeJukugo('N4', '経済', 'けいざい', 'keizai', 'Ekonomi', 'Kata benda.', '経済のニュースを読みます。', 'Keizai no nyuusu wo yomimasu.', 'Membaca berita ekonomi.'),
    makeJukugo('N4', '政治', 'せいじ', 'seiji', 'Politik', 'Kata benda.', '日本の政治に関心があります。', 'Nihon no seiji ni kanshin ga arimasu.', 'Saya tertarik pada politik Jepang.'),
    makeJukugo('N4', '注意', 'ちゅうい', 'chuui', 'Perhatian / Peringatan', 'Kata benda / suru-verb.', '車に注意してください。', 'Kuruma ni chuui shite kudasai.', 'Harap berhati-hati terhadap mobil.'),
    makeJukugo('N4', '成功', 'せいこう', 'seikou', 'Berhasil / Sukses', 'Kata benda / suru-verb.', '実験は成功しました。', 'Jikken wa seikou shimashita.', 'Eksperimennya berhasil.'),
    makeJukugo('N4', '失敗', 'しっぱい', 'shippai', 'Gagal / Kegagalan', 'Kata benda / suru-verb.', '失敗から多くを学びます。', 'Shippai kara ooku wo manabimasu.', 'Belajar banyak dari kegagalan.'),
    makeJukugo('N4', '利用', 'りよう', 'riyou', 'Pemanfaatan / Menggunakan', 'Kata benda / suru-verb.', '毎日電車を利用します。', 'Mainichi densha wo riyou shimasu.', 'Setiap hari menggunakan kereta.'),
    makeJukugo('N4', '予約', 'よやく', 'yoyaku', 'Pemesanan / Reservasi', 'Kata benda / suru-verb.', 'ホテルを予約しました。', 'Hoteru wo yoyaku shimashita.', 'Sudah memesan kamar hotel.'),
    makeVerb('N4', '運ぶ', 'はこぶ', 'hakobu', 'Mengangkut / Membawa', 'Kata kerja golongan 1.', '荷物を船へ運ぶ。', 'Nimotsu wo fune e hakobu.', 'Mengangkut barang ke kapal.'),
    makeVerb('N4', '集める', 'あつめる', 'atsumeru', 'Mengumpulkan', 'Kata kerja golongan 2 (transitif).', '珍しい魚を集める。', 'Mezurashii sakana wo atsumeru.', 'Mengumpulkan ikan langka.'),
    makeVerb('N4', '調べる', 'しらべる', 'shiraberu', 'Memeriksa / Meneliti', 'Kata kerja golongan 2.', '辞書で意味を調べる。', 'Jisho de imi wo shiraberu.', 'Mencari arti di kamus.'),
    makeVerb('N4', '届ける', 'とどける', 'todokeru', 'Mengantar / Menyampaikan', 'Kata kerja golongan 2.', '手紙を友達に届ける。', 'Tegami wo tomodachi ni todokeru.', 'Mengantar surat kepada teman.'),
    makeVerb('N4', '決める', 'きめる', 'kimeru', 'Memutuskan', 'Kata kerja golongan 2.', '次の目的地を決める。', 'Tsugi no mokutekichi wo kimeru.', 'Memutuskan tujuan berikutnya.'),
    makeVerb('N4', '守る', 'まもる', 'mamoru', 'Melindungi / Mematuhi', 'Kata kerja golongan 1.', '仲間と村を守る。', 'Nakama to mura wo mamoru.', 'Melindungi desa bersama rekan.'),
    makeVerb('N4', '渡る', 'わたる', 'wataru', 'Menyeberang', 'Kata kerja golongan 1.', '海の橋を渡る。', 'Umi no hashi wo wataru.', 'Menyeberangi jembatan laut.'),
    makeVerb('N4', '進む', 'すすむ', 'susumu', 'Maju / Melangkah', 'Kata kerja golongan 1.', '光の方へ進む。', 'Hikari no hou e susumu.', 'Melangkah maju ke arah cahaya.'),
    makeVerb('N4', '残る', 'のこる', 'nokoru', 'Tersisa', 'Kata kerja golongan 1.', '心に記憶が残る。', 'Kokoro ni kioku ga nokoru.', 'Kenangan tersisa di hati.'),
    makeVerb('N4', '届く', 'とどく', 'todoku', 'Sampai / Terkirim', 'Kata kerja golongan 1 (intransitif).', '荷物が家に届く。', 'Nimotsu ga ie ni todoku.', 'Paket sampai di rumah.'),
    makeVerb('N4', '選ぶ', 'えらぶ', 'erabu', 'Memilih', 'Kata kerja golongan 1.', '好きな道具を選ぶ。', 'Suki na dougu wo erabu.', 'Memilih perlengkapan kesukaan.'),
    makeSingleWord('N4', '岬', 'みさき', 'misaki', 'Tanjung', 'Kanji tunggal geografis yang utuh.', '岬の先に灯台がある。', 'Misaki no saki ni toudai ga aru.', 'Ada mercusuar di ujung tanjung.'),
    makeSingleWord('N4', '湾', 'わん', 'wan', 'Teluk', 'Kanji tunggal geografis yang utuh.', '穏やかな湾で釣りをする。', 'Odayaka na wan de tsuri wo suru.', 'Memancing di teluk yang tenang.'),
  ],
  N3: [
    makeJukugo('N3', '勝利', 'しょうり', 'shouri', 'Kemenangan', 'Kata benda / suru-verb.', 'チームが勝利をつかんだ。', 'Chiimu ga shouri wo tsukanda.', 'Tim berhasil meraih kemenangan.'),
    makeJukugo('N3', '勇気', 'ゆうき', 'yuuki', 'Keberanian', 'Kata benda (勇 berani + 気 jiwa).', '勇気を出して挑戦する。', 'Yuuki wo dashite chousen suru.', 'Memberanikan diri untuk mencoba.'),
    makeJukugo('N3', '冒険', 'ぼうけん', 'bouken', 'Petualangan', 'Kata benda / suru-verb.', '新しい冒険が始まる。', 'Atarashii bouken ga hajimaru.', 'Petualangan baru akan dimulai.'),
    makeJukugo('N3', '伝説', 'でんせつ', 'densetsu', 'Legenda', 'Kata benda.', 'この剣には伝説がある。', 'Kono ken ni wa densetsu ga aru.', 'Pedang ini memiliki legenda.'),
    makeJukugo('N3', '奇跡', 'きせき', 'kiseki', 'Keajaiban', 'Kata benda.', 'まるで奇跡のようだった。', 'Marude kiseki no you datta.', 'Rasanya benar-benar seperti keajaiban.'),
    makeJukugo('N3', '決意', 'けつい', 'ketsui', 'Tekad bulat', 'Kata benda / suru-verb.', '強い決意を固めた。', 'Tsuyoi ketsui wo katameta.', 'Memantapkan tekad yang kuat.'),
    makeJukugo('N3', '挑戦', 'ちょうせん', 'chousen', 'Tantangan', 'Kata benda / suru-verb.', '難問に挑戦します。', 'Nanmon ni chousen shimasu.', 'Menantang soal yang sulit.'),
    makeJukugo('N3', '希望', 'きぼう', 'kibou', 'Harapan', 'Kata benda / suru-verb.', '未来に希望を持っている。', 'Mirai ni kibou wo motte iru.', 'Memiliki harapan pada masa depan.'),
    makeJukugo('N3', '努力', 'どりょく', 'doryoku', 'Usaha keras', 'Kata benda / suru-verb.', '努力は必ず実を結ぶ。', 'Doryoku wa kanarazu mi wo musubu.', 'Usaha keras pasti membuahkan hasil.'),
    makeJukugo('N3', '自然', 'しぜん', 'shizen', 'Alam / Alami', 'Kata benda & kata sifat -na.', '自然を大切にしましょう。', 'Shizen wo taisetsu ni shimashou.', 'Mari menjaga kelestarian alam.'),
    makeJukugo('N3', '秘密', 'ひみつ', 'himitsu', 'Rahasia', 'Kata benda.', 'これは二人だけの秘密だ。', 'Kore wa futari dake no himitsu da.', 'Ini rahasia kita berdua saja.'),
    makeJukugo('N3', '記憶', 'きおく', 'kioku', 'Ingatan / Memori', 'Kata benda / suru-verb.', 'あの日の記憶が残っている。', 'Ano hi no kioku ga nokotte iru.', 'Ingatan hari itu masih tersisa.'),
    makeJukugo('N3', '鍛冶', 'かじ', 'kaji', 'Tempa besi / Pandai besi', 'Kata benda klasik.', '名刀は熟練の鍛冶が作ります。', 'Meitou wa jukuren no kaji ga tsukurimasu.', 'Pedang legendaris dibuat oleh pandai besi ahli.'),
    makeJukugo('N3', '炎熱', 'えんねつ', 'ennetsu', 'Panas membara', 'Kata benda sastra.', '炎熱の大地を歩く。', 'Ennetsu no daichi wo aruku.', 'Berjalan di atas tanah yang panas membara.'),
    makeJukugo('N3', '守護', 'しゅご', 'shugo', 'Perlindungan', 'Kata benda / suru-verb.', '神々が都を守護する。', 'Kamigami ga miyako wo shugo suru.', 'Para dewa melindungi ibu kota.'),
    makeJukugo('N3', '仲間', 'なかま', 'nakama', 'Rekan / Teman seperjuangan', 'Kata benda.', '信頼できる仲間と進む。', 'Shinrai dekiru nakama to susumu.', 'Maju bersama rekan yang dapat dipercaya.'),
    makeJukugo('N3', '成長', 'せいちょう', 'seichou', 'Pertumbuhan / Perkembangan', 'Kata benda / suru-verb.', '毎日の訓練で成長した。', 'Mainichi no kunren de seichou shita.', 'Berkembang berkat latihan setiap hari.'),
    makeJukugo('N3', '信頼', 'しんらい', 'shinrai', 'Kepercayaan', 'Kata benda / suru-verb.', '互いを信頼している。', 'Tagai wo shinrai shite iru.', 'Saling mempercayai satu sama lain.'),
    makeJukugo('N3', '結果', 'けっか', 'kekka', 'Hasil', 'Kata benda.', 'いい結果が出てうれしい。', 'Ii kekka ga dete ureshii.', 'Senang karena hasil bagus keluar.'),
    makeJukugo('N3', '発見', 'はっけん', 'hakken', 'Penemuan', 'Kata benda / suru-verb.', '古い遺跡を発見した。', 'Furui iseki wo hakken shita.', 'Menemukan reruntuhan kuno.'),
    makeJukugo('N3', '感動', 'かんどう', 'kandou', 'Terharu / Kagum', 'Kata benda / suru-verb.', 'その映画に感動しました。', 'Sono eiga ni kandou shimashita.', 'Saya terharu dengan film itu.'),
    makeJukugo('N3', '感謝', 'かんしゃ', 'kansha', 'Rasa syukur / Terima kasih', 'Kata benda / suru-verb.', '助けてくれて感謝します。', 'Tasukete kurete kansha shimasu.', 'Terima kasih telah membantu.'),
    makeJukugo('N3', '想像', 'そうぞう', 'souzou', 'Imajinasi / Membayangkan', 'Kata benda / suru-verb.', '未来の姿を想像する。', 'Mirai no sugata wo souzou suru.', 'Membayangkan wujud masa depan.'),
    makeJukugo('N3', '現実', 'げんじつ', 'genjitsu', 'Kenyataan / Realitas', 'Kata benda.', '夢が現実になりました。', 'Yume ga genjitsu ni narimashita.', 'Mimpi menjadi kenyataan.'),
    makeJukugo('N3', '可能性', 'かのうせい', 'kanousei', 'Kemungkinan / Potensi', 'Kata benda.', 'まだ勝利の可能性はある。', 'Mada shouri no kanousei wa aru.', 'Masih ada kemungkinan menang.'),
    makeJukugo('N3', '責任', 'せきにん', 'sekinin', 'Tanggung jawab', 'Kata benda.', '自分の責任を果たす。', 'Jibun no sekinin wo hatasu.', 'Menunaikan tanggung jawab sendiri.'),
    makeJukugo('N3', '意識', 'いしき', 'ishiki', 'Kesadaran', 'Kata benda / suru-verb.', '健康を意識して歩く。', 'Kenkou wo ishiki shite aruku.', 'Berjalan dengan memperhatikan kesehatan.'),
    makeJukugo('N3', '協力', 'きょうりょく', 'kyouryoku', 'Kerja sama', 'Kata benda / suru-verb.', 'みんなで協力して直す。', 'Minna de kyouryoku shite naosu.', 'Memperbaiki dengan kerja sama semua orang.'),
    makeJukugo('N3', '目標', 'もくひょう', 'mokuhyou', 'Target / Tujuan', 'Kata benda.', '今年の目標を決めた。', 'Kotoshi no mokuhyou wo kimeta.', 'Menentukan target tahun ini.'),
    makeJukugo('N3', '表現', 'ひょうげん', 'hyougen', 'Ekspresi / Ungkapan', 'Kata benda / suru-verb.', '気持ちを言葉で表現する。', 'Kimochi wo kotoba de hyougen suru.', 'Mengungkapkan perasaan dengan kata.'),
    makeJukugo('N3', '影響', 'えいきょう', 'eikyou', 'Pengaruh / Dampak', 'Kata benda / suru-verb.', '天気が予定に影響する。', 'Tenki ga yotei ni eikyou suru.', 'Cuaca memengaruhi rencana.'),
    makeJukugo('N3', '比較', 'ひかく', 'hikaku', 'Perbandingan', 'Kata benda / suru-verb.', '二つの方法を比較する。', 'Futatsu no houhou wo hikaku suru.', 'Membandingkan dua cara.'),
    makeJukugo('N3', '解決', 'かいけつ', 'kaiketsu', 'Penyelesaian / Solusi', 'Kata benda / suru-verb.', '問題を早く解決しよう。', 'Mondai wo hayaku kaiketsu shiyou.', 'Mari segera selesaikan masalahnya.'),
    makeJukugo('N3', '変化', 'へんか', 'henka', 'Perubahan', 'Kata benda / suru-verb.', '季節の変化を感じる。', 'Kisetsu no henka wo kanjiru.', 'Merasakan perubahan musim.'),
    makeJukugo('N3', '状況', 'じょうきょう', 'joukyou', 'Situasi / Kondisi', 'Kata benda.', '今の状況を説明する。', 'Ima no joukyou wo setsumei suru.', 'Menjelaskan situasi saat ini.'),
    makeVerb('N3', '戦う', 'たたかう', 'tatakau', 'Bertarung / Berjuang', 'Kata kerja golongan 1.', '最後まで全力で戦う。', 'Saigo made zenryoku de tatakau.', 'Bertarung sekuat tenaga hingga akhir.'),
    makeVerb('N3', '信じる', 'しんじる', 'shinjiru', 'Mempercayai', 'Kata kerja golongan 2.', '自分の力を信じる。', 'Jibun no chikara wo shinjiru.', 'Mempercayai kekuatan diri sendiri.'),
    makeVerb('N3', '気づく', 'きづく', 'kizuku', 'Menyadari', 'Kata kerja golongan 1.', '敵の罠に気づく。', 'Teki no wana ni kizuku.', 'Menyadari jebakan musuh.'),
    makeVerb('N3', '支える', 'ささえる', 'sasaeru', 'Menopang / Mendukung', 'Kata kerja golongan 2.', '互いに支え合って進む。', 'Tagai ni sasaeatte susumu.', 'Maju saling menopang satu sama lain.'),
    makeVerb('N3', '乗り越える', 'のりこえる', 'norikoeru', 'Mengatasi / Melewati rintangan', 'Kata kerja majemuk.', '困難を乗り越える。', 'Konnan wo norikoeru.', 'Mengatasi kesulitan.'),
    makeVerb('N3', '求める', 'もとめる', 'motomeru', 'Mencari / Meminta', 'Kata kerja golongan 2.', '本当の答えを求める。', 'Hontou no kotae wo motomeru.', 'Mencari jawaban yang sebenarnya.'),
    makeVerb('N3', '響く', 'ひびく', 'hibiku', 'Bergema', 'Kata kerja golongan 1.', '雷の音が空に響く。', 'Kaminari no oto ga sora ni hibiku.', 'Suara petir bergema di langit.'),
    makeVerb('N3', '失う', 'うしなう', 'ushinau', 'Kehilangan', 'Kata kerja golongan 1.', '希望を失わずに進む。', 'Kibou wo ushinawazu ni susumu.', 'Melangkah maju tanpa kehilangan harapan.'),
    makeVerb('N3', '導く', 'みちびく', 'michibiku', 'Membimbing / Memimpin', 'Kata kerja golongan 1.', '仲間を勝利へ導く。', 'Nakama wo shouri e michibiku.', 'Membimbing rekan menuju kemenangan.'),
    makeSingleWord('N3', '嵐', 'あらし', 'arashi', 'Badai', 'Kanji tunggal yang umum berdiri sendiri.', '激しい嵐が近づいている。', 'Hageshii arashi ga chikazuite iru.', 'Badai hebat sedang mendekat.'),
    makeSingleWord('N3', '滝', 'たき', 'taki', 'Air terjun', 'Kanji tunggal alam yang utuh.', '山の奥に美しい滝がある。', 'Yama no oku ni utsukushii taki ga aru.', 'Ada air terjun indah jauh di gunung.'),
  ],
  N2: [
    makeJukugo('N2', '疾風', 'しっぷう', 'shippuu', 'Angin kencang / Badai cepat', 'Sering dipakai dalam karya aksi & sastra.', '疾風のように駆け抜けた。', 'Shippuu no you ni kakenuketa.', 'Melaju menembus secepat angin kencang.'),
    makeJukugo('N2', '運命', 'うんめい', 'unmei', 'Takdir', 'Kata benda.', '運命に立ち向かう。', 'Unmei ni tachimukau.', 'Menghadapi takdir dengan berani.'),
    makeJukugo('N2', '覚悟', 'かくご', 'kakugo', 'Kesiapan mental / Tekad', 'Kata benda / suru-verb.', '覚悟はできている。', 'Kakugo wa dekite iru.', 'Aku sudah siap sepenuhnya.'),
    makeJukugo('N2', '突破', 'とっぱ', 'toppa', 'Menembus / Melewati batas', 'Kata benda / suru-verb.', '限界を突破した。', 'Genkai wo toppa shita.', 'Berhasil menembus batas.'),
    makeJukugo('N2', '光栄', 'こうえい', 'kouei', 'Kehormatan', 'Kata benda & kata sifat -na.', 'お会いできて光栄です。', 'Oai dekite kouei desu.', 'Suatu kehormatan bisa bertemu Anda.'),
    makeJukugo('N2', '衝撃', 'しょうげき', 'shougeki', 'Guncangan / Kejutan keras', 'Kata benda.', '強い衝撃を受けた。', 'Tsuyoi shougeki wo uketa.', 'Menerima guncangan yang kuat.'),
    makeJukugo('N2', '無限', 'むげん', 'mugen', 'Tak terbatas', 'Kata benda.', '可能性は無限だ。', 'Kanousei wa mugen da.', 'Kemungkinannya tidak terbatas.'),
    makeJukugo('N2', '雷鳴', 'らいめい', 'raimei', 'Guntur / Suara petir', 'Kata benda (雷 petir + 鳴 berbunyi).', '空に雷鳴が響いた。', 'Sora ni raimei ga hibiita.', 'Suara guntur bergema di langit.'),
    makeJukugo('N2', '逆襲', 'ぎゃくしゅう', 'gyakushuu', 'Serangan balik', 'Kata benda / suru-verb.', 'ここから逆襲が始まる。', 'Koko kara gyakushuu ga hajimaru.', 'Dari sini serangan balik dimulai.'),
    makeJukugo('N2', '絶壁', 'ぜっぺき', 'zeppeki', 'Tebing curam', 'Kata benda.', '断崖絶壁に立っている。', 'Dangai zeppeki ni tatte iru.', 'Berdiri di atas tebing yang sangat curam.'),
    makeJukugo('N2', '翡翠', 'ひすい', 'hisui', 'Batu giok zamrud', 'Batu mulia hijau tua.', '翡翠の瞳が光った。', 'Hisui no hitomi ga hikatta.', 'Mata berwarna giok berkilau.'),
    makeJukugo('N2', '雲海', 'うんかい', 'unkai', 'Lautan awan', 'Pemandangan di puncak gunung.', '山頂から雲海を見渡す。', 'Sanchou kara unkai wo miwatasu.', 'Memandang lautan awan dari puncak gunung.'),
    makeJukugo('N2', '蒼穹', 'そうきゅう', 'soukyuu', 'Langit biru luas', 'Ungkapan puitis.', '蒼穹を竜が舞う。', 'Soukyuu wo ryuu ga mau.', 'Seekor naga menari di langit biru luas.'),
    makeJukugo('N2', '共鳴', 'きょうめい', 'kyoumei', 'Resonansi / Bergema bersama', 'Kata benda / suru-verb.', '二つの力が共鳴する。', 'Futatsu no chikara ga kyoumei suru.', 'Kedua kekuatan itu beresonansi.'),
    makeJukugo('N2', '洗練', 'せんれん', 'senren', 'Halus / Terasah sempurna', 'Kata benda / suru-verb.', '洗練された技を披露する。', 'Senren sareta waza wo hirou suru.', 'Memamerkan teknik yang sudah terasah halus.'),
    makeJukugo('N2', '奮闘', 'ふんとう', 'funtou', 'Berjuang mati-matian', 'Kata benda / suru-verb.', '最後まで奮闘した。', 'Saigo made funtou shita.', 'Berjuang gigih hingga akhir.'),
    makeJukugo('N2', '領域', 'りょういき', 'ryouiki', 'Wilayah / Domain', 'Kata benda.', '未知の領域へ入る。', 'Michi no ryouiki e hairu.', 'Memasuki wilayah yang belum dikenal.'),
    makeJukugo('N2', '孤高', 'ここう', 'kokou', 'Mulia dalam kesendirian', 'Kata sifat -na.', '孤高の騎士が立つ。', 'Kokou no kishi ga tatsu.', 'Ksatria penyendiri yang mulia berdiri tegak.'),
    makeJukugo('N2', '威厳', 'いげん', 'igen', 'Kewibawaan', 'Kata benda.', '威厳に満ちた王の姿。', 'Igen ni michita ou no sugata.', 'Sosok raja yang penuh kewibawaan.'),
    makeJukugo('N2', '試練', 'しれん', 'shiren', 'Ujian berat / Cobaan', 'Kata benda.', '厳しい試練を乗り越える。', 'Kibishii shiren wo norikoeru.', 'Melewati ujian berat.'),
    makeJukugo('N2', '閃光', 'せんこう', 'senkou', 'Kilatan cahaya', 'Kata benda.', '闇に閃光が走った。', 'Yami ni senkou ga hashitta.', 'Kilatan cahaya melintas di kegelapan.'),
    makeJukugo('N2', '圧倒', 'あっとう', 'attou', 'Menguasai / Melumpuhkan lawan', 'Kata benda / suru-verb.', '相手の実力を圧倒した。', 'Aite no jitsuryoku wo attou shita.', 'Unggul telak dari kekuatan lawan.'),
    makeJukugo('N2', '均衡', 'きんこう', 'kinkou', 'Keseimbangan', 'Kata benda.', '力の均衡が保たれている。', 'Chikara no kinkou ga tamotarete iru.', 'Keseimbangan kekuatan tetap terjaga.'),
    makeJukugo('N2', '象徴', 'しょうちょう', 'shouchou', 'Simbol / Lambang', 'Kata benda.', '平和の象徴として知られる。', 'Heiwa no shouchou toshite shirareru.', 'Dikenal sebagai lambang perdamaian.'),
    makeJukugo('N2', '維持', 'いじ', 'iji', 'Mempertahankan / Merawat', 'Kata benda / suru-verb.', '安全を維持する仕組み。', 'Anzen wo iji suru shikumi.', 'Mekanisme untuk menjaga keselamatan.'),
    makeJukugo('N2', '崩壊', 'ほうかい', 'houkai', 'Runtuh / Kehancuran', 'Kata benda / suru-verb.', '古い城壁が崩壊した。', 'Furui jouheki ga houkai shita.', 'Tembok kastel tua itu runtuh.'),
    makeJukugo('N2', '洞察', 'どうさつ', 'dousatsu', 'Wawasan tajam / Intuisi mendalam', 'Kata benda / suru-verb.', '鋭い洞察力で真実を見抜く。', 'Surudoi dousatsuryoku de shinjitsu wo minuku.', 'Melihat kebenaran lewat intuisi tajam.'),
    makeJukugo('N2', '蓄積', 'ちくせき', 'chikuseki', 'Akumulasi / Penumpukan', 'Kata benda / suru-verb.', '長年の知識を蓄積する。', 'Naganen no chishiki wo chikuseki suru.', 'Mengakumulasi pengetahuan bertahun-tahun.'),
    makeJukugo('N2', '克服', 'こくふく', 'kokufuku', 'Mengatasi / Menaklukkan', 'Kata benda / suru-verb.', '弱点を克服して強くなる。', 'Jakuten wo kokufuku shite tsuyoku naru.', 'Menaklukkan kelemahan agar jadi kuat.'),
    makeJukugo('N2', '発揮', 'はっき', 'hakki', 'Menunjukkan kemampuan penuh', 'Kata benda / suru-verb.', '本番で実力を発揮する。', 'Honban de jitsuryoku wo hakki suru.', 'Menunjukkan kemampuan terbaik saat laga.'),
    makeJukugo('N2', '継承', 'けいしょう', 'keishou', 'Mewarisi / Suksesi', 'Kata benda / suru-verb.', '伝統の技を継承する。', 'Dentou no waza wo keishou suru.', 'Mewarisi teknik tradisional.'),
    makeJukugo('N2', '鼓動', 'こどう', 'kodou', 'Detak jantung', 'Kata benda puitis.', '胸の鼓動が速くなる。', 'Mune no kodou ga hayaku naru.', 'Detak jantung di dada semakin cepat.'),
    makeJukugo('N2', '幽玄', 'ゆうげん', 'yuugen', 'Keindahan misterius mendalam', 'Konsep estetika klasik Jepang.', '幽玄な森の風景。', 'Yuugen na mori no fuukei.', 'Pemandangan hutan yang misterius mendalam.'),
    makeJukugo('N2', '迅雷', 'じんらい', 'jinrai', 'Petir cepat menyambar', 'Kata benda sastra.', '迅雷の如く切り込む。', 'Jinrai no gotoku kirikomu.', 'Menebas masuk bagaikan petir cepat.'),
    makeJukugo('N2', '剛剣', 'ごうけん', 'gouken', 'Pedang kokoh perkasa', 'Kata benda klasik.', '剛剣一閃で敵を斬る。', 'Gouken issen de teki wo kiru.', 'Menebas musuh dengan satu ayunan pedang kokoh.'),
    makeVerb('N2', '貫く', 'つらぬく', 'tsuranuku', 'Menembus / Meneguhkan', 'Kata kerja golongan 1.', '自分の信念を貫く。', 'Jibun no shinnen wo tsuranuku.', 'Meneguhkan keyakinan diri sendiri.'),
    makeVerb('N2', '挑む', 'いどむ', 'idomu', 'Menantang', 'Kata kerja golongan 1.', '強大な敵に挑む。', 'Kyoudai na teki ni idomu.', 'Menantang musuh yang sangat kuat.'),
    makeVerb('N2', '極める', 'きわめる', 'kiwameru', 'Menguasai hingga puncak', 'Kata kerja golongan 2.', '剣の道を極める。', 'Ken no michi wo kiwameru.', 'Menguasai jalan pedang hingga puncak.'),
    makeVerb('N2', '震える', 'ふるえる', 'furueru', 'Bergetar', 'Kata kerja golongan 2.', '地面が激しく震える。', 'Jimen ga hageshiku furueru.', 'Tanah bergetar hebat.'),
    makeVerb('N2', '操る', 'あやつる', 'ayatsuru', 'Mengendalikan / Mengoperasikan', 'Kata kerja golongan 1.', '光の力を操る。', 'Hikari no chikara wo ayatsuru.', 'Mengendalikan kekuatan cahaya.'),
    makeVerb('N2', '撃つ', 'うつ', 'utsu', 'Menembak / Menghantam', 'Kata kerja golongan 1.', '光の矢を撃つ。', 'Hikari no ya wo utsu.', 'Menembakkan panah cahaya.'),
    makeVerb('N2', '切り裂く', 'きりさく', 'kirisaku', 'Menyayat / Membelah', 'Kata kerja majemuk.', '闇を切り裂く一撃。', 'Yami wo kirisaku ichigeki.', 'Satu serangan yang membelah kegelapan.'),
    makeVerb('N2', '打ち破る', 'うちやぶる', 'uchiyaburu', 'Menghancurkan / Menumbangkan', 'Kata kerja majemuk.', '厚い壁を打ち破る。', 'Atsui kabe wo uchiyaburu.', 'Menumbangkan tembok tebal.'),
    makeVerb('N2', '潜む', 'ひそむ', 'hisomu', 'Bersembunyi / Mengintai', 'Kata kerja golongan 1.', '闇に影が潜む。', 'Yami ni kage ga hisomu.', 'Bayangan mengintai di dalam kegelapan.'),
  ],
  N1: [
    makeJukugo('N1', '一閃', 'いっせん', 'issen', 'Satu tebasan kilat', 'Ungkapan sastra / jurus pedang.', '光が一閃した。', 'Hikari ga issen shita.', 'Cahaya berkilat dalam satu tebasan.'),
    makeJukugo('N1', '覚醒', 'かくせい', 'kakusei', 'Kebangkitan / Terjaga', 'Kata benda / suru-verb.', '眠っていた力が覚醒した。', 'Nemutte ita chikara ga kakusei shita.', 'Kekuatan yang tertidur telah bangkit.'),
    makeJukugo('N1', '電光', 'でんこう', 'denkou', 'Kilatan petir / Cahaya listrik', 'Biasa dalam ungkapan 電光石火.', '電光のように速い。', 'Denkou no you ni hayai.', 'Secepat kilatan petir.'),
    makeJukugo('N1', '覇王', 'はおう', 'haou', 'Raja penguasa / Kaisar', 'Kata benda bergaya epik.', '覇王の風格がある。', 'Haou no fuukaku ga aru.', 'Memiliki wibawa seorang raja penguasa.'),
    makeJukugo('N1', '逆転', 'ぎゃくてん', 'gyakuten', 'Membalikkan keadaan', 'Kata benda / suru-verb.', '最後の一撃で逆転した。', 'Saigo no ichigeki de gyakuten shita.', 'Membalikkan keadaan dengan pukulan terakhir.'),
    makeJukugo('N1', '極限', 'きょくげん', 'kyokugen', 'Batas paling ekstrem', 'Kata benda.', '極限まで集中する。', 'Kyokugen made shuuchuu suru.', 'Berkonsentrasi hingga batas maksimal.'),
    makeJukugo('N1', '黎明', 'れいめい', 'reimei', 'Fajar / Awal era baru', 'Kata benda sastrawi.', '新しい時代の黎明だ。', 'Atarashii jidai no reimei da.', 'Ini adalah fajar dari era baru.'),
    makeJukugo('N1', '烈火', 'れっか', 'rekka', 'Api yang berkobar hebat', 'Ungkapan 烈火のごとく.', '烈火のように燃え上がる。', 'Rekka no you ni moeagaru.', 'Berkobar hebat bagaikan api menyala.'),
    makeJukugo('N1', '激闘', 'げきとう', 'gekitou', 'Pertarungan sengit', 'Kata benda / suru-verb.', '長い激闘の末に勝った。', 'Nagai gekitou no sue ni katta.', 'Menang setelah pertarungan sengit yang panjang.'),
    makeJukugo('N1', '疾走', 'しっそう', 'shissou', 'Berlari kencang melesat', 'Kata benda / suru-verb.', '闇の中を疾走する。', 'Yami no naka wo shissou suru.', 'Melesat kencang menembus kegelapan.'),
    makeJukugo('N1', '深淵', 'しんえん', 'shinen', 'Jurang kegelapan tak berdasar', 'Ungkapan puitis / fantasi.', '深淵を覗き込む。', 'Shinen wo nozokikomu.', 'Mengintip ke dalam jurang kegelapan.'),
    makeJukugo('N1', '虚空', 'こくう', 'kokuu', 'Langit hampa / Ruang kosong', 'Kata benda klasik.', '虚空に剣を振るう。', 'Kokuu ni ken wo furuu.', 'Mengayunkan pedang ke ruang hampa.'),
    makeJukugo('N1', '黒曜', 'こくよう', 'kokuyou', 'Batu obsidian hitam legam', 'Batu vulkanik hitam berkilau.', '黒曜の翼が広がる。', 'Kokuyou no tsubasa ga hirogaru.', 'Sayap obsidian hitam terbentang.'),
    makeJukugo('N1', '輪廻', 'りんね', 'rinne', 'Siklus reinkarnasi', 'Istilah filsafat / sastra.', '永遠の輪廻を越える。', 'Eien no rinne wo koeru.', 'Melampaui siklus reinkarnasi abadi.'),
    makeJukugo('N1', '天命', 'てんめい', 'tenmei', 'Takdir dari langit', 'Kata benda klasik.', '天命を全うする。', 'Tenmei wo mattou suru.', 'Menjalankan takdir langit sepenuhnya.'),
    makeJukugo('N1', '蒼炎', 'そうえん', 'souen', 'Api biru berkobar', 'Istilah sastra / aksi.', '蒼炎が夜空を照らす。', 'Souen ga yozora wo terasu.', 'Api biru menerangi langit malam.'),
    makeJukugo('N1', '劫火', 'ごうか', 'gouka', 'Kobaran api kiamat', 'Kata benda sastra kuno.', '劫火に包まれた城。', 'Gouka ni tsutsumareta shiro.', 'Kastel yang diselimuti kobaran api dahsyat.'),
    makeJukugo('N1', '峻厳', 'しゅんげん', 'shungen', 'Tegas dan keras / Curam megah', 'Kata sifat -na formal.', '峻厳な山脈が連なる。', 'Shungen na sanmyaku ga tsuranaru.', 'Pegunungan curam megah membentang.'),
    makeJukugo('N1', '威容', 'いよう', 'iyou', 'Penampilan gagah perkasa', 'Kata benda formal.', '竜の威容に圧倒される。', 'Ryuu no iyou ni attou sareru.', 'Terkesima oleh penampilan gagah sang naga.'),
    makeJukugo('N1', '覇道', 'はどう', 'hadou', 'Jalan sang penguasa', 'Kata benda klasik.', '己の覇道を貫く。', 'Onore no hadou wo tsuranuku.', 'Meneguhkan jalan penguasanya sendiri.'),
    makeJukugo('N1', '神域', 'しんいき', 'shiniki', 'Kawasan suci para dewa', 'Kata benda sastrawi.', '誰も踏み入れぬ神域。', 'Dare mo fumiirenu shiniki.', 'Kawasan suci yang tak terjamah siapa pun.'),
    makeJukugo('N1', '殲滅', 'せんめつ', 'senmetsu', 'Pemusnahan total', 'Kata benda / suru-verb.', '闇の軍勢を殲滅する。', 'Yami no gunzei wo senmetsu suru.', 'Memusnahkan pasukan kegelapan.'),
    makeJukugo('N1', '顕現', 'けんげん', 'kengen', 'Perwujudan / Manifestasi', 'Kata benda / suru-verb.', '真の力が顕現した。', 'Shin no chikara ga kengen shita.', 'Kekuatan sejati telah bermanifestasi.'),
    makeJukugo('N1', '凌駕', 'りょうが', 'ryouga', 'Melampaui / Mengungguli', 'Kata benda / suru-verb.', '師匠の技を凌駕する。', 'Shishou no waza wo ryouga suru.', 'Melampaui jurus sang guru.'),
    makeJukugo('N1', '永劫', 'えいごう', 'eigou', 'Keabadian sepanjang masa', 'Kata benda sastra.', '永劫の時を刻む。', 'Eigou no toki wo kizamu.', 'Mengukir waktu keabadian.'),
    makeJukugo('N1', '蒼穹', 'そうきゅう', 'soukyuu', 'Cakrawala biru agung', 'Kata benda sastra.', '蒼穹を貫く一撃。', 'Soukyuu wo tsuranuku ichigeki.', 'Serangan menembus cakrawala biru.'),
    makeJukugo('N1', '刹那', 'せつな', 'setsuna', 'Sekejap mata / Sepersekian detik', 'Kata benda klasik.', '刹那の隙を突く。', 'Setsuna no suki wo tsuku.', 'Menyerang celah dalam sekejap mata.'),
    makeJukugo('N1', '冥府', 'めいふ', 'meifu', 'Alam baka / Dunia bawah', 'Kata benda mitologi.', '冥府の門が開く。', 'Meifu no mon ga hiraku.', 'Gerbang dunia bawah terbuka.'),
    makeJukugo('N1', '終焉', 'しゅうえん', 'shuuen', 'Akhir zaman / Kematian akhir', 'Kata benda sastra.', '長い戦いの終焉が来る。', 'Nagai tatakai no shuuen ga kuru.', 'Akhir dari pertempuran panjang telah tiba.'),
    makeJukugo('N1', '創世', 'そうせい', 'sousei', 'Penciptaan dunia / Genesis', 'Kata benda.', '新世界の創世が始まる。', 'Shinsekai no sousei ga hajimaru.', 'Penciptaan dunia baru dimulai.'),
    makeJukugo('N1', '暁光', 'ぎょうこう', 'gyoukou', 'Cahaya fajar menyingsing', 'Kata benda puitis.', '雲間から暁光が差す。', 'Kumoma kara gyoukou ga sasu.', 'Cahaya fajar bersinar dari sela awan.'),
    makeJukugo('N1', '森羅', 'しんら', 'shinra', 'Segala ciptaan alam semesta', 'Bagian dari 森羅万象.', '森羅万象を司る力。', 'Shinra banshou wo tsukasadoru chikara.', 'Kekuatan yang mengatur seluruh alam semesta.'),
    makeJukugo('N1', '飛翔', 'ひしょう', 'hishou', 'Terbang membubung tinggi', 'Kata benda / suru-verb.', '黄金の翼で飛翔する。', 'Ougon no tsubasa de hishou suru.', 'Terbang tinggi dengan sayap emas.'),
    makeJukugo('N1', '揺籃', 'ようらん', 'youran', 'Buaian awal peradaban', 'Kata benda sastra.', '文明の揺籃の地。', 'Bunmei no youran no chi.', 'Tanah kelahiran peradaban.'),
    makeJukugo('N1', '熾烈', 'しれつ', 'shiretsu', 'Sengit membakar / Sengit ekstrem', 'Kata sifat -na.', '熾烈な攻防が続く。', 'Shiretsu na koubou ga tsuzuku.', 'Serang-bertahan yang sengit terus berlanjut.'),
    makeVerb('N1', '司る', 'つかさどる', 'tsukasadoru', 'Menguasai / Mengatur', 'Kata kerja formal sastra.', '海を司る神の力。', 'Umi wo tsukasadoru kami no chikara.', 'Kekuatan dewa yang mengatur lautan.'),
    makeVerb('N1', '掲げる', 'かかげる', 'kakageru', 'Mengibarkan / Mengangkat tinggi', 'Kata kerja golongan 2.', '新たな旗を掲げる。', 'Arata na hata wo kakageru.', 'Mengibarkan panji yang baru.'),
    makeVerb('N1', '覆す', 'くつがえす', 'kutsugaesu', 'Membalikkan / Menggulingkan', 'Kata kerja golongan 1.', '絶望的な運命を覆す。', 'Zetsubouteki na unmei wo kutsugaesu.', 'Membalikkan takdir yang penuh keputusasaan.'),
    makeVerb('N1', '紡ぐ', 'つむぐ', 'tsumugu', 'Merajut / Menenun kisah', 'Kata kerja sastra.', '新しい伝説を紡ぐ。', 'Atarashii densetsu wo tsumugu.', 'Merajut legenda yang baru.'),
    makeVerb('N1', '穿つ', 'うがつ', 'ugatsu', 'Menembus / Melubangi', 'Kata kerja klasik.', '岩を穿つ鋭い一撃。', 'Iwa wo ugatsu surudoi ichigeki.', 'Serangan tajam yang menembus batu.'),
    makeVerb('N1', '咆哮', 'ほうこう', 'houkou', 'Auman dahsyat', 'Kata benda / suru-verb.', '竜が夜空に咆哮した。', 'Ryuu ga yozora ni houkou shita.', 'Naga meraung di langit malam.'),
    makeVerb('N1', '阻む', 'はばむ', 'habamu', 'Menghalangi / Merintangi', 'Kata kerja golongan 1.', '巨大な影が道を阻む。', 'Kyodai na kage ga michi wo habamu.', 'Bayangan raksasa menghalangi jalan.'),
    makeVerb('N1', '轟く', 'とどろく', 'todoroku', 'Bergemuruh / Terkenal luas', 'Kata kerja golongan 1.', '雷鳴が山に轟く。', 'Raimei ga yama ni todoroku.', 'Suara guntur bergemuruh di gunung.'),
  ],
};

// Build lookup map indexed by reading (hiragana) AND kanji so any distractor option resolves rich details!
const detailByAnswer = new Map<string, PromptDetailInfo>();
const detailByQuestion = new Map<string, PromptDetailInfo>();

function registerDetail(answer: string, question: string, detail: PromptDetailInfo) {
  if (answer && !detailByAnswer.has(answer)) detailByAnswer.set(answer, detail);
  if (question && !detailByQuestion.has(question)) detailByQuestion.set(question, detail);
}

// Seed from Katakana pool
for (const entry of KATAKANA_TO_HIRAGANA_POOL) {
  registerDetail(entry.answer, entry.question, entry.detail);
}

// Seed from curated FALLBACK_JUKUGO + BOSS_EXTRA_BANK
for (const lvl of Object.keys(FALLBACK_JUKUGO) as JlptLevel[]) {
  for (const entry of [...FALLBACK_JUKUGO[lvl], ...BOSS_EXTRA_BANK[lvl]]) {
    registerDetail(entry.answer, entry.question, entry.detail);
  }
}

// Seed from KANJI_CARD_THEMES (all themes × rich Indonesian meanings & examples)
for (const theme of KANJI_CARD_THEMES) {
  for (const c of theme.cards) {
    const hira = toHiragana(c.reading);
    registerDetail(hira, c.kanji, {
      kanji: c.kanji,
      reading: c.reading,
      romaji: c.romaji,
      meaningId: c.meaningId,
      jlpt: c.jlpt,
      usage: `Tema ${theme.label} (${theme.jpLabel})`,
      exampleJp: c.exampleJp,
      exampleRomaji: c.exampleJp ? kanaToCleanRomaji(c.exampleJp.replace(c.kanji, c.reading)) : undefined,
      exampleId: c.exampleId,
    });
  }
}

// Runtime caches populated lazily from the app's OpenJLPT library API (strictly hiragana readings!)
const liveJukugoCache: Partial<Record<JlptLevel, PromptEntry[]>> = {};
const loadingPromises: Partial<Record<JlptLevel, Promise<void>>> = {};

export function preloadTierLibrary(level: JlptLevel): Promise<void> {
  if (liveJukugoCache[level]) return Promise.resolve();
  if (loadingPromises[level]) return loadingPromises[level]!;

  loadingPromises[level] = Promise.all([
    openSourceApi.getKanjiList(level, 1000).catch(() => ({ items: [] })),
    openSourceApi.getVocab(level, '', 1200).catch(() => ({ items: [] })),
  ]).then(([kanjiRes, vocabRes]) => {
    const seen = new Set<string>();
    const jList: PromptEntry[] = [];

    for (const v of vocabRes.items || []) {
      const w = v.word || '';
      const isJukugo = w.length >= 2 && /[\u4e00-\u9faf]{2,}/.test(w);
      const isVerbOkurigana =
        w.length >= 2 && VERB_OKURIGANA_RE.test(w) && VERB_ENDING_RE.test(w);
      const isAdjOkurigana = w.length >= 2 && I_ADJ_OKURIGANA_RE.test(w);
      if (!isJukugo && !isVerbOkurigana && !isAdjOkurigana) continue;
      if (!v.reading) continue;
      const hira = toHiragana(v.reading);
      if (!isPureKanaReading(hira) || hira.length > 8) continue;
      if (seen.has(w)) continue;
      seen.add(w);

      const ex0 = v.examples?.[0];
      const existing = detailByQuestion.get(w);
      const meaningText = (v.meanings || []).slice(0, 3).join(', ') || 'Kosakata JLPT';
      const usageText = v.pos?.length ? `Jenis kata: ${v.pos.slice(0, 2).join(', ')}` : (isVerbOkurigana ? `Kata kerja level ${level}` : `Kosakata level ${level}`);
      const exJp = existing?.exampleJp || ex0?.ja;
      const exRomaji = existing?.exampleRomaji && !HAS_KANJI_RE.test(existing.exampleRomaji)
        ? existing.exampleRomaji
        : (exJp ? kanaToCleanRomaji(exJp.replace(w, hira)) : undefined);
      const detail: PromptDetailInfo = {
        kanji: w,
        reading: hira,
        romaji: v.romaji || kanaToRomaji(hira),
        meaningId: existing?.meaningId || meaningText,
        jlpt: level,
        usage: existing?.usage || usageText,
        exampleJp: exJp,
        exampleRomaji: exRomaji,
        exampleId: existing?.exampleId || ex0?.en,
      };
      registerDetail(hira, w, detail);

      jList.push({
        question: w,
        answer: hira,
        hint: `${level} ${isAdjOkurigana ? '形容詞' : isVerbOkurigana ? '動詞' : '熟語'} · Read in ひらがな`,
        speakText: hira,
        detail,
      });
    }

    // Harvest compound jukugo AND ONLY whitelisted standalone contextual single kanji (like 港, 浜, 海, 山)
    for (const k of kanjiRes.items || []) {
      for (const j of k.jukugo || []) {
        if (!j.word || j.word.length < 2 || !/[\u4e00-\u9faf]{2,}/.test(j.word)) continue;
        if (!j.reading) continue;
        const hira = toHiragana(j.reading);
        if (!isPureKanaReading(hira) || hira.length > 8) continue;
        if (seen.has(j.word)) continue;
        seen.add(j.word);

        const existing = detailByQuestion.get(j.word);
        const detail: PromptDetailInfo = {
          kanji: j.word,
          reading: hira,
          romaji: j.romaji || kanaToRomaji(hira),
          meaningId: existing?.meaningId || j.meaning || 'Jukugo JLPT',
          jlpt: level,
          usage: existing?.usage || `Jukugo dari kanji 「${k.kanji}」 (${(k.meanings || []).slice(0, 2).join(', ')})`,
          exampleJp: existing?.exampleJp,
          exampleRomaji: existing?.exampleRomaji,
          exampleId: existing?.exampleId,
        };
        registerDetail(hira, j.word, detail);

        jList.push({
          question: j.word,
          answer: hira,
          hint: `${level} 熟語 · Read in ひらがな`,
          speakText: hira,
          detail,
        });
      }

      if (k.kanji && STANDALONE_CONTEXT_KANJI.has(k.kanji) && !seen.has(k.kanji)) {
        const rawRead = k.kunReadings?.[0]?.kana || k.onReadings?.[0]?.kana;
        if (rawRead) {
          const hira = toHiragana(rawRead);
          if (isPureKanaReading(hira) && hira.length <= 6) {
            seen.add(k.kanji);
            const existing = detailByQuestion.get(k.kanji);
            const detail: PromptDetailInfo = {
              kanji: k.kanji,
              reading: hira,
              romaji: kanaToRomaji(hira),
              meaningId: existing?.meaningId || (k.meanings || []).slice(0, 3).join(', ') || 'Kanji JLPT',
              jlpt: level,
              usage: existing?.usage || `Kanji tunggal bermakna utuh (level ${level})`,
              exampleJp: existing?.exampleJp,
              exampleRomaji: existing?.exampleRomaji,
              exampleId: existing?.exampleId,
            };
            registerDetail(hira, k.kanji, detail);
            jList.push({
              question: k.kanji,
              answer: hira,
              hint: `${level} 単語 · Read in ひらがな`,
              speakText: hira,
              detail,
            });
          }
        }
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

/**
 * Deterministically partition a tier pool by Chapter (I/II/III) first,
 * and then into non-overlapping island slices so Chapters I, II & III serve distinct Kanji!
 */
function pickChapterIslandBucket(
  fullPool: PromptEntry[],
  chapter: 1 | 2 | 3,
  totalChapters: number,
  islandIndexInTier: number,
  totalIslandsInTier: number
): PromptEntry[] {
  const chapterPool =
    totalChapters > 1 && fullPool.length >= totalChapters * 4
      ? fullPool.filter((_, idx) => idx % totalChapters === (chapter - 1) % totalChapters)
      : fullPool;
  const activeChapterPool = chapterPool.length >= 4 ? chapterPool : fullPool;

  if (totalIslandsInTier <= 1 || activeChapterPool.length < totalIslandsInTier * 2) {
    return activeChapterPool;
  }
  const bucket = activeChapterPool.filter(
    (_, idx) => idx % totalIslandsInTier === islandIndexInTier % totalIslandsInTier
  );
  return bucket.length >= 2 ? bucket : activeChapterPool;
}

export function buildStagePrompt(stage: BossStage, isBossFight = false): BattlePrompt {
  let basePool: PromptEntry[];

  if (stage.promptMode === 'katakana') {
    basePool = KATAKANA_TO_HIRAGANA_POOL;
  } else if (stage.promptMode === 'hiragana') {
    basePool = liveJukugoCache.N5?.length ? liveJukugoCache.N5 : FALLBACK_JUKUGO.N5;
  } else {
    const lvl = (stage.tier in FALLBACK_JUKUGO ? stage.tier : 'N5') as JlptLevel;
    const curated = isBossFight
      ? [...FALLBACK_JUKUGO[lvl], ...BOSS_EXTRA_BANK[lvl]]
      : FALLBACK_JUKUGO[lvl];
    const live = liveJukugoCache[lvl];
    // Merge curated entries first (with guaranteed Indonesian romaji examples) + ALL unique live entries
    if (live?.length) {
      const seen = new Set(curated.map((c) => c.question));
      basePool = [...curated, ...live.filter((x) => !seen.has(x.question))];
    } else {
      basePool = curated;
    }
  }

  const totalIslandsInTier = stage.tier === 'KANA' ? 2 : stage.tier === 'N5' ? 5 : 7;
  const chapter: 1 | 2 | 3 = stage.chapter || 1;
  const totalChapters = stage.tier === 'KANA' ? 1 : 3;

  // For BOSS fights: unlock the ENTIRE database for that JLPT level (no chapter/island slicing!)
  const pool =
    stage.promptMode === 'katakana' || isBossFight
      ? basePool
      : pickChapterIslandBucket(basePool, chapter, totalChapters, stage.islandIndexInTier, totalIslandsInTier);

  let target: PromptEntry;
  if (isBossFight && stage.promptMode !== 'katakana') {
    // Anti-repeat sliding buffer so long dragon boss battles keep cycling fresh kanji across the whole DB!
    const historyKey = stage.tier;
    const recent = recentBossQuestions[historyKey] || [];
    const freshPool = pool.filter((p) => !recent.includes(p.question));
    const sourcePool = freshPool.length >= 4 ? freshPool : pool;

    // Group into the 6 requested priority categories
    const buckets: Record<PromptCategory, PromptEntry[]> = {
      jukugo: [],
      jukugo_verb: [],
      jukugo_adj: [],
      single_adj: [],
      single_kanji: [],
      single_verb: [],
    };
    for (const entry of sourcePool) {
      buckets[classifyPromptCategory(entry)].push(entry);
    }

    // Priority weighting in requested order:
    // 1. jukugo, 2. jukugo verb, 3. jukugo adj, 4. single adj, 5. single kanji, 6. single verb
    const weightedOrder: [PromptCategory, number][] = [
      ['jukugo', 30],
      ['jukugo_verb', 22],
      ['jukugo_adj', 18],
      ['single_adj', 12],
      ['single_kanji', 10],
      ['single_verb', 8],
    ];
    const available = weightedOrder.filter(([cat]) => buckets[cat].length > 0);
    if (available.length > 0) {
      const totalW = available.reduce((acc, [, w]) => acc + w, 0);
      let roll = Math.random() * totalW;
      let chosenCat = available[0][0];
      for (const [cat, w] of available) {
        roll -= w;
        if (roll <= 0) {
          chosenCat = cat;
          break;
        }
      }
      const chosenList = buckets[chosenCat];
      target = chosenList[Math.floor(Math.random() * chosenList.length)];
    } else {
      target = sourcePool[Math.floor(Math.random() * sourcePool.length)];
    }

    const maxHistory = Math.min(80, Math.max(12, Math.floor(pool.length * 0.6)));
    recentBossQuestions[historyKey] = [...recent, target.question].slice(-maxHistory);
  } else {
    // Strongly prioritize verbs (動詞) & jukugo (熟語) — allow contextual single kanji ~12% of the time
    const multiOrVerb = pool.filter((p) => p.question.length >= 2);
    const effectivePool =
      stage.promptMode !== 'katakana' && multiOrVerb.length >= 2 && Math.random() < 0.88
        ? multiOrVerb
        : pool;
    target = effectivePool[Math.floor(Math.random() * effectivePool.length)];
  }
  const distinctWrongEntries: PromptEntry[] = [];
  const seenAnswers = new Set<string>([target.answer]);
  for (const p of basePool) {
    if (!seenAnswers.has(p.answer)) {
      seenAnswers.add(p.answer);
      distinctWrongEntries.push(p);
    }
  }

  // Prefer distractors with a similar reading length so choices look realistic
  const similarLen = distinctWrongEntries.filter(
    (w) => Math.abs(w.answer.length - target.answer.length) <= 1
  );
  const wrongSource = similarLen.length >= 2 ? similarLen : distinctWrongEntries;
  const wrongEntries = shuffle(wrongSource).slice(0, 2);

  const chosenEntries = [target, ...wrongEntries];
  const optionDetails: Record<string, PromptDetailInfo> = {};
  for (const entry of chosenEntries) {
    const enriched =
      detailByQuestion.get(entry.question) ||
      entry.detail ||
      detailByAnswer.get(entry.answer) || {
        kanji: entry.question,
        reading: entry.answer,
        romaji: kanaToRomaji(entry.answer),
        meaningId: 'Kosakata bahasa Jepang',
        jlpt: stage.tier,
      };
    optionDetails[entry.answer] =
      enriched.exampleJp && (!enriched.exampleRomaji || HAS_KANJI_RE.test(enriched.exampleRomaji))
        ? { ...enriched, exampleRomaji: kanaToCleanRomaji(enriched.exampleJp.replace(enriched.kanji, enriched.reading)) }
        : enriched;
  }

  const options = shuffle(chosenEntries.map((e) => e.answer));

  return {
    question: target.question,
    hint: target.hint,
    answer: target.answer,
    options,
    speakText: target.speakText,
    optionDetails,
  };
}
