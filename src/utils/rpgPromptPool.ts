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
    hint: `${level} Jukugo · Read in ひらがな`,
    speakText: answer,
    detail: { kanji: question, reading: answer, romaji, meaningId, jlpt: level, usage, exampleJp, exampleRomaji, exampleId },
  };
}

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

// Seed from curated FALLBACK_JUKUGO
for (const lvl of Object.keys(FALLBACK_JUKUGO) as JlptLevel[]) {
  for (const entry of FALLBACK_JUKUGO[lvl]) {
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
    openSourceApi.getKanjiList(level, 280).catch(() => ({ items: [] })),
    openSourceApi.getVocab(level, '', 360).catch(() => ({ items: [] })),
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

      const ex0 = v.examples?.[0];
      const existing = detailByQuestion.get(v.word);
      const meaningText = (v.meanings || []).slice(0, 3).join(', ') || 'Kosakata JLPT';
      const usageText = v.pos?.length ? `Jenis kata: ${v.pos.slice(0, 2).join(', ')}` : `Kosakata level ${level}`;
      const exJp = existing?.exampleJp || ex0?.ja;
      const exRomaji = existing?.exampleRomaji && !HAS_KANJI_RE.test(existing.exampleRomaji)
        ? existing.exampleRomaji
        : (exJp ? kanaToCleanRomaji(exJp.replace(v.word, hira)) : undefined);
      const detail: PromptDetailInfo = {
        kanji: v.word,
        reading: hira,
        romaji: v.romaji || kanaToRomaji(hira),
        meaningId: existing?.meaningId || meaningText,
        jlpt: level,
        usage: existing?.usage || usageText,
        exampleJp: exJp,
        exampleRomaji: exRomaji,
        exampleId: existing?.exampleId || ex0?.en,
      };
      registerDetail(hira, v.word, detail);

      jList.push({
        question: v.word,
        answer: hira,
        hint: `${level} Jukugo · Read in ひらがな`,
        speakText: hira,
        detail,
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
          hint: `${level} Jukugo · Read in ひらがな`,
          speakText: hira,
          detail,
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

/**
 * Deterministically partition a tier pool into non-overlapping island slices
 * so newly added islands (especially N4–N1 islands 6 & 7) serve distinct kanji!
 */
function pickIslandBucket(fullPool: PromptEntry[], islandIndexInTier: number, totalBuckets: number): PromptEntry[] {
  if (totalBuckets <= 1 || fullPool.length < totalBuckets * 3) return fullPool;
  const bucket: PromptEntry[] = [];
  for (let i = 0; i < fullPool.length; i++) {
    if (i % totalBuckets === islandIndexInTier % totalBuckets) {
      bucket.push(fullPool[i]);
    }
  }
  return bucket.length >= 3 ? bucket : fullPool;
}

export function buildStagePrompt(stage: BossStage): BattlePrompt {
  let basePool: PromptEntry[];

  if (stage.promptMode === 'katakana') {
    basePool = KATAKANA_TO_HIRAGANA_POOL;
  } else if (stage.promptMode === 'hiragana') {
    basePool = liveJukugoCache.N5?.length ? liveJukugoCache.N5 : FALLBACK_JUKUGO.N5;
  } else {
    const lvl = (stage.tier in FALLBACK_JUKUGO ? stage.tier : 'N5') as JlptLevel;
    const curated = FALLBACK_JUKUGO[lvl];
    const live = liveJukugoCache[lvl];
    // Merge curated entries first (with guaranteed Indonesian romaji examples) + unique live entries
    if (live?.length) {
      const seen = new Set(curated.map((c) => c.question));
      basePool = [...curated, ...live.filter((x) => !seen.has(x.question))];
    } else {
      basePool = curated;
    }
  }

  const totalIslandsInTier = stage.tier === 'KANA' ? 2 : stage.tier === 'N5' ? 5 : 7;
  const pool =
    stage.promptMode === 'katakana'
      ? basePool
      : pickIslandBucket(basePool, stage.islandIndexInTier, totalIslandsInTier);

  const target = pool[Math.floor(Math.random() * pool.length)];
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
