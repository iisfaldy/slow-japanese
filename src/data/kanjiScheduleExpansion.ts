import type { JlptLevel, KanjiEntry } from '../types/lms';

export type KanjiScheduleGroup = 'A' | 'B';
export type KanjiScheduleFilter = 'today' | 'A' | 'B' | 'all';

export interface ScheduledKanjiEntry extends KanjiEntry {
  scheduleGroup: KanjiScheduleGroup;
  nuanceLabel: string;
}

/**
 * Senin–Kamis (1..4) => Nuansa A
 * Jumat–Minggu (5, 6, 0) => Nuansa B
 */
export function getTodayScheduleGroup(date = new Date()): KanjiScheduleGroup {
  const day = date.getDay();
  return day >= 1 && day <= 4 ? 'A' : 'B';
}

export function getScheduleGroupLabel(group: KanjiScheduleGroup): string {
  return group === 'A' ? 'Senin–Kamis · Nuansa A' : 'Jumat–Minggu · Nuansa B';
}

export function getKanjiScheduleGroupDeterministic(kanjiChar: string): KanjiScheduleGroup {
  const code = kanjiChar.codePointAt(0) ?? 0;
  return code % 2 === 0 ? 'A' : 'B';
}

function mk(
  level: JlptLevel,
  scheduleGroup: KanjiScheduleGroup,
  nuanceLabel: string,
  kanji: string,
  strokes: number,
  meanings: string[],
  kun: [string, string][],
  on: [string, string][],
  words: string[]
): ScheduledKanjiEntry {
  return {
    kanji,
    level,
    strokes,
    meanings,
    kunReadings: kun.map(([kana, romaji]) => ({ kana, romaji })),
    onReadings: on.map(([kana, romaji]) => ({ kana, romaji })),
    words,
    source: 'openjlpt',
    scheduleGroup,
    nuanceLabel,
  };
}

// Expanded curated N5–N1 kanji stock divided cleanly into Nuansa A (Senin–Kamis) and Nuansa B (Jumat–Minggu)
export const EXTRA_SCHEDULED_KANJI: ScheduledKanjiEntry[] = [
  // ================= JLPT N5 (Nuansa A: Dasar & Aktivitas, Nuansa B: Waktu & Lingkungan) =================
  mk('N5', 'A', 'Arah & Posisi', '左', 5, ['Left', 'Kiri'], [['ひだり', 'hidari']], [['サ', 'sa']], ['左折', '左手']),
  mk('N5', 'A', 'Arah & Posisi', '右', 5, ['Right', 'Kanan'], [['みぎ', 'migi']], [['ウ', 'u']], ['右折', '右手']),
  mk('N5', 'A', 'Arah & Posisi', '外', 5, ['Outside', 'Luar'], [['そと', 'soto']], [['ガイ', 'gai']], ['外国', '外出']),
  mk('N5', 'A', 'Arah & Posisi', '内', 4, ['Inside', 'Dalam'], [['うち', 'uchi']], [['ナイ', 'nai']], ['国内', '案内']),
  mk('N5', 'A', 'Aktivitas Dasar', '買', 12, ['Buy', 'Beli'], [['か.う', 'kau']], [['バイ', 'bai']], ['買い物', '売買']),
  mk('N5', 'A', 'Aktivitas Dasar', '売', 7, ['Sell', 'Jual'], [['う.る', 'uru']], [['バイ', 'bai']], ['販売', '売り場']),
  mk('N5', 'A', 'Aktivitas Dasar', '帰', 10, ['Return home', 'Pulang'], [['かえ.る', 'kaeru']], [['キ', 'ki']], ['帰宅', '帰国']),
  mk('N5', 'A', 'Aktivitas Dasar', '待', 9, ['Wait', 'Menunggu'], [['ま.つ', 'matsu']], [['タイ', 'tai']], ['招待', '期待']),
  mk('N5', 'B', 'Alam & Waktu', '朝', 12, ['Morning', 'Pagi'], [['あさ', 'asa']], [['チョウ', 'chou']], ['朝食', '今朝']),
  mk('N5', 'B', 'Alam & Waktu', '昼', 9, ['Noon', 'Siang'], [['ひる', 'hiru']], [['チュウ', 'chuu']], ['昼食', '昼休み']),
  mk('N5', 'B', 'Alam & Waktu', '晩', 12, ['Evening', 'Malam'], [], [['バン', 'ban']], ['今晩', '晩ご飯']),
  mk('N5', 'B', 'Alam & Waktu', '週', 11, ['Week', 'Minggu'], [], [['シュウ', 'shuu']], ['今週', '来週']),
  mk('N5', 'B', 'Alam & Cuaca', '雪', 11, ['Snow', 'Salju'], [['ゆき', 'yuki']], [['セツ', 'setsu']], ['雪山', '大雪']),
  mk('N5', 'B', 'Alam & Cuaca', '風', 9, ['Wind', 'Angin'], [['かぜ', 'kaze']], [['フウ', 'fuu']], ['台風', '和風']),
  mk('N5', 'B', 'Benda Sehari-hari', '駅', 14, ['Station', 'Stasiun'], [], [['エキ', 'eki']], ['駅前', '東京駅']),
  mk('N5', 'B', 'Benda Sehari-hari', '銀', 14, ['Silver', 'Perak'], [], [['ギン', 'gin']], ['銀行', '銀色']),

  // ================= JLPT N4 (Nuansa A: Sosial & Kerja, Nuansa B: Perasaan & Perjalanan) =================
  mk('N4', 'A', 'Sosial & Kerja', '働', 13, ['Work', 'Bekerja'], [['はたら.く', 'hataraku']], [['ドウ', 'dou']], ['労働', '共働き']),
  mk('N4', 'A', 'Sosial & Kerja', '産', 11, ['Produce', 'Produksi'], [['う.む', 'umu']], [['サン', 'san']], ['産業', '生産']),
  mk('N4', 'A', 'Sosial & Kerja', '運', 12, ['Carry / Luck', 'Mengangkut'], [['はこ.ぶ', 'hakobu']], [['ウン', 'un']], ['運転', '運動']),
  mk('N4', 'A', 'Sosial & Kerja', '建', 9, ['Build', 'Membangun'], [['た.てる', 'tateru']], [['ケン', 'ken']], ['建物', '建設']),
  mk('N4', 'A', 'Komunikasi', '答', 12, ['Answer', 'Menjawab'], [['こた.える', 'kotaeru']], [['トウ', 'tou']], ['回答', '答案']),
  mk('N4', 'A', 'Komunikasi', '質', 15, ['Quality / Question', 'Kualitas'], [], [['シツ', 'shitsu']], ['質問', '品質']),
  mk('N4', 'A', 'Kehidupan', '薬', 16, ['Medicine', 'Obat'], [['くすり', 'kusuri']], [['ヤク', 'yaku']], ['薬局', '風邪薬']),
  mk('N4', 'A', 'Kehidupan', '病', 10, ['Illness', 'Sakit'], [['や.む', 'yamu']], [['ビョウ', 'byou']], ['病院', '病気']),
  mk('N4', 'B', 'Perasaan & Mental', '喜', 12, ['Joy', 'Senang'], [['よろこ.ぶ', 'yorokobu']], [['キ', 'ki']], ['喜び', '歓喜']),
  mk('N4', 'B', 'Perasaan & Mental', '怒', 9, ['Angry', 'Marah'], [['おこ.る', 'okoru']], [['ド', 'do']], ['怒り', '激怒']),
  mk('N4', 'B', 'Perasaan & Mental', '悲', 12, ['Sad', 'Sedih'], [['かな.しい', 'kanashii']], [['ヒ', 'hi']], ['悲劇', '悲しみ']),
  mk('N4', 'B', 'Perasaan & Mental', '驚', 22, ['Surprise', 'Terkejut'], [['おどろ.く', 'odoroku']], [['キョウ', 'kyou']], ['驚く', '驚異']),
  mk('N4', 'B', 'Perjalanan', '旅', 10, ['Travel', 'Perjalanan'], [['たび', 'tabi']], [['リョ', 'ryo']], ['旅行', '旅館']),
  mk('N4', 'B', 'Perjalanan', '港', 12, ['Port', 'Pelabuhan'], [['みなと', 'minato']], [['コウ', 'kou']], ['空港', '港町']),
  mk('N4', 'B', 'Perjalanan', '橋', 16, ['Bridge', 'Jembatan'], [['はし', 'hashi']], [['キョウ', 'kyou']], ['鉄橋', '歩道橋']),
  mk('N4', 'B', 'Perjalanan', '渡', 12, ['Cross over', 'Menyeberang'], [['わた.る', 'wataru']], [['ト', 'to']], ['渡航', '引渡']),

  // ================= JLPT N3 (Nuansa A: Masyarakat & Bisnis, Nuansa B: Abstrak & Sains) =================
  mk('N3', 'A', 'Masyarakat & Bisnis', '議', 20, ['Deliberate', 'Diskusi/Rapat'], [], [['ギ', 'gi']], ['会議', '議論']),
  mk('N3', 'A', 'Masyarakat & Bisnis', '政', 9, ['Politics', 'Politik'], [['まつりごと', 'matsurigoto']], [['セイ', 'sei']], ['政治', '政府']),
  mk('N3', 'A', 'Masyarakat & Bisnis', '経', 11, ['Economy / Pass', 'Ekonomi'], [['へ.る', 'heru']], [['ケイ', 'kei']], ['経済', '経験']),
  mk('N3', 'A', 'Masyarakat & Bisnis', '済', 11, ['Settle / Finish', 'Selesai'], [['す.む', 'sumu']], [['サイ', 'sai']], ['経済', '返済']),
  mk('N3', 'A', 'Hukum & Aturan', '法', 8, ['Law', 'Hukum'], [], [['ホウ', 'hou']], ['法律', '方法']),
  mk('N3', 'A', 'Hukum & Aturan', '責', 11, ['Responsibility', 'Tanggung jawab'], [['せ.める', 'semeru']], [['セキ', 'seki']], ['責任', '無責任']),
  mk('N3', 'A', 'Hukum & Aturan', '規', 11, ['Rule / Standard', 'Aturan'], [], [['キ', 'ki']], ['規則', '新規']),
  mk('N3', 'A', 'Hukum & Aturan', '際', 14, ['Occasion / Edge', 'Kesempatan'], [['きわ', 'kiwa']], [['サイ', 'sai']], ['国際', '実際']),
  mk('N3', 'B', 'Abstrak & Emosi', '希', 7, ['Hope / Rare', 'Harapan'], [['まれ', 'mare']], [['キ', 'ki']], ['希望', '希少']),
  mk('N3', 'B', 'Abstrak & Emosi', '望', 11, ['Desire / Hope', 'Berharap'], [['のぞ.む', 'nozomu']], [['ボウ', 'bou']], ['希望', '展望']),
  mk('N3', 'B', 'Abstrak & Emosi', '夢', 13, ['Dream', 'Mimpi'], [['ゆめ', 'yume']], [['ム', 'mu']], ['夢中', '悪夢']),
  mk('N3', 'B', 'Abstrak & Emosi', '感', 13, ['Feeling / Sense', 'Perasaan'], [], [['カン', 'kan']], ['感謝', '感動']),
  mk('N3', 'B', 'Sains & Alam', '宙', 8, ['Space / Air', 'Luar angkasa'], [], [['チュウ', 'chuu']], ['宇宙', '宙返り']),
  mk('N3', 'B', 'Sains & Alam', '星', 9, ['Star', 'Bintang'], [['ほし', 'hoshi']], [['セイ', 'sei']], ['星座', '惑星']),
  mk('N3', 'B', 'Sains & Alam', '光', 6, ['Light', 'Cahaya'], [['ひかり', 'hikari']], [['コウ', 'kou']], ['観光', '日光']),
  mk('N3', 'B', 'Sains & Alam', '波', 8, ['Wave', 'Ombak'], [['なみ', 'nami']], [['ハ', 'ha']], ['電波', '津波']),

  // ================= JLPT N2 (Nuansa A: Ekonomi & Organisasi, Nuansa B: Akademik & Sastra) =================
  mk('N2', 'A', 'Ekonomi & Industri', '貿', 12, ['Trade', 'Perdagangan'], [], [['ボウ', 'bou']], ['貿易', '自由貿易']),
  mk('N2', 'A', 'Ekonomi & Industri', '税', 12, ['Tax', 'Pajak'], [], [['ゼイ', 'zei']], ['税金', '消費税']),
  mk('N2', 'A', 'Ekonomi & Industri', '輸', 16, ['Transport', 'Ekspor/Impor'], [], [['ユ', 'yu']], ['輸出', '輸入']),
  mk('N2', 'A', 'Ekonomi & Industri', '儲', 18, ['Profit', 'Keuntungan'], [['もう.かる', 'moukaru']], [['チョ', 'cho']], ['儲ける', '大儲け']),
  mk('N2', 'A', 'Organisasi', '総', 14, ['General / Total', 'Total/Umum'], [], [['ソウ', 'sou']], ['総合', '総理']),
  mk('N2', 'A', 'Organisasi', '協', 8, ['Cooperate', 'Kerja sama'], [], [['キョウ', 'kyou']], ['協力', '協会']),
  mk('N2', 'A', 'Organisasi', '領', 14, ['Territory / Lead', 'Wilayah'], [], [['リョウ', 'ryou']], ['大統領', '領域']),
  mk('N2', 'A', 'Organisasi', '率', 11, ['Rate / Lead', 'Rasio/Persen'], [['ひき.いる', 'hikiiru']], [['リツ', 'ritsu']], ['確率', '効率']),
  mk('N2', 'B', 'Akademik', '論', 15, ['Theory / Argue', 'Teori/Argumen'], [], [['ロン', 'ron']], ['論文', '結論']),
  mk('N2', 'B', 'Akademik', '証', 12, ['Evidence / Proof', 'Bukti'], [['あかし', 'akashi']], [['ショウ', 'shou']], ['証明', '保証']),
  mk('N2', 'B', 'Akademik', '測', 12, ['Measure', 'Mengukur'], [['はか.る', 'hakaru']], [['ソク', 'soku']], ['測定', '予測']),
  mk('N2', 'B', 'Akademik', '析', 8, ['Analyze', 'Analisis'], [], [['セキ', 'seki']], ['分析', '解析']),
  mk('N2', 'B', 'Sastra & Seni', '詩', 13, ['Poem', 'Puisi'], [], [['シ', 'shi']], ['詩人', '漢詩']),
  mk('N2', 'B', 'Sastra & Seni', '描', 11, ['Draw / Depict', 'Menggambar'], [['えが.く', 'egaku']], [['ビョウ', 'byou']], ['描写', '素描']),
  mk('N2', 'B', 'Sastra & Seni', '劇', 15, ['Drama / Play', 'Drama'], [], [['ゲキ', 'geki']], ['劇場', '演劇']),
  mk('N2', 'B', 'Sastra & Seni', '響', 20, ['Echo / Resound', 'Bergema'], [['ひび.く', 'hibiku']], [['キョウ', 'kyou']], ['影響', '交響曲']),

  // ================= JLPT N1 (Nuansa A: Strategi & Formal, Nuansa B: Filosofi & Nuansa Tinggi) =================
  mk('N1', 'A', 'Strategi & Formal', '覇', 19, ['Supremacy', 'Supremasi'], [], [['ハ', 'ha']], ['制覇', '覇権']),
  mk('N1', 'A', 'Strategi & Formal', '盟', 13, ['Alliance', 'Aliansi'], [], [['メイ', 'mei']], ['同盟', '連盟']),
  mk('N1', 'A', 'Strategi & Formal', '徹', 15, ['Penetrate / Thorough', 'Tuntas'], [], [['テツ', 'tetsu']], ['徹底', '徹夜']),
  mk('N1', 'A', 'Strategi & Formal', '擁', 16, ['Embrace / Protect', 'Membela'], [], [['ヨウ', 'you']], ['擁護', '抱擁']),
  mk('N1', 'A', 'Diplomasi & Hukum', '償', 17, ['Reparation', 'Ganti rugi'], [['つぐな.う', 'tsugunau']], [['ショウ', 'shou']], ['補償', '賠償']),
  mk('N1', 'A', 'Diplomasi & Hukum', '裁', 12, ['Judge / Cut', 'Mengadili'], [['さば.く', 'sabaku']], [['サイ', 'sai']], ['裁判', '制裁']),
  mk('N1', 'A', 'Diplomasi & Hukum', '衡', 16, ['Equilibrium', 'Keseimbangan'], [], [['コウ', 'kou']], ['均衡', '平衡']),
  mk('N1', 'A', 'Diplomasi & Hukum', '凌', 10, ['Endure / Surpass', 'Melampaui'], [['しの.ぐ', 'shinogu']], [['リョウ', 'ryou']], ['凌駕', '凌ぐ']),
  mk('N1', 'B', 'Filosofi & Abstrak', '倫', 10, ['Ethics', 'Etika'], [], [['リン', 'rin']], ['倫理', '不倫']),
  mk('N1', 'B', 'Filosofi & Abstrak', '悟', 10, ['Enlightenment', 'Pencerahan'], [['さと.る', 'satoru']], [['ゴ', 'go']], ['覚悟', '悟り']),
  mk('N1', 'B', 'Filosofi & Abstrak', '幽', 9, ['Secluded / Subtle', 'Gaib/Samar'], [], [['ユウ', 'yuu']], ['幽霊', '幽玄']),
  mk('N1', 'B', 'Filosofi & Abstrak', '遥', 12, ['Far off', 'Jauh sekali'], [['はる.か', 'haruka']], [['ヨウ', 'you']], ['遥か', '逍遥']),
  mk('N1', 'B', 'Nuansa Tinggi', '煌', 13, ['Glitter / Brilliant', 'Berkilau'], [['きらめ.く', 'kirameku']], [['コウ', 'kou']], ['煌びやか', '輝煌']),
  mk('N1', 'B', 'Nuansa Tinggi', '凜', 15, ['Dignified / Cold', 'Berwibawa'], [], [['リン', 'rin']], ['凜々しい', '凜然']),
  mk('N1', 'B', 'Nuansa Tinggi', '刹', 8, ['Moment / Temple', 'Sekejap'], [], [['セツ', 'setsu']], ['刹那', '古刹']),
  mk('N1', 'B', 'Nuansa Tinggi', '霞', 17, ['Haze / Mist', 'Kabut senja'], [['かすみ', 'kasumi']], [['カ', 'ka']], ['朝霞', '春霞']),
];

export function mergeWithScheduledKanji(base: KanjiEntry[], level: JlptLevel): ScheduledKanjiEntry[] {
  const seen = new Set<string>();
  const merged: ScheduledKanjiEntry[] = [];

  for (const item of base) {
    if (seen.has(item.kanji)) continue;
    seen.add(item.kanji);
    const group = getKanjiScheduleGroupDeterministic(item.kanji);
    merged.push({
      ...item,
      scheduleGroup: group,
      nuanceLabel: group === 'A' ? 'Nuansa A (Sen–Kam)' : 'Nuansa B (Jum–Min)',
    });
  }

  for (const extra of EXTRA_SCHEDULED_KANJI) {
    if (extra.level !== level) continue;
    if (seen.has(extra.kanji)) continue;
    seen.add(extra.kanji);
    merged.push(extra);
  }

  return merged;
}
