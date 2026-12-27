import type { JlptLevel, JlptQuestion } from '../types/lms';
import { LISTENING_BANK, type ListeningQuestion } from '../data/jlptListeningBank';
import { LISTENING_N4_BANK } from '../data/jlptListeningN4';
import { LISTENING_N3_BANK } from '../data/jlptListeningN3';
import { LISTENING_N3_EXTRA } from '../data/jlptListeningN3Extra';
import { LISTENING_N2_BANK } from '../data/jlptListeningN2';
import { LISTENING_N2_EXTRA } from '../data/jlptListeningN2Extra';
import { LISTENING_N1_BANK } from '../data/jlptListeningN1';
import { LISTENING_N1_EXTRA } from '../data/jlptListeningN1Extra';
import { PICTURE_LABELS } from '../components/ListeningPictureArt';
import { shuffleArray } from './quizShuffle';

export interface UnifiedExamQuestion extends JlptQuestion {
  isListening?: boolean;
  listeningScriptJa?: string;
  listeningScriptEn?: string;
  listeningExplanation?: string;
  listeningLines?: { speaker: string; ja: string; en: string }[];
  listeningPictureOptions?: string[];
}

export function getAllListeningBank(): ListeningQuestion[] {
  return [
    ...LISTENING_BANK,
    ...LISTENING_N4_BANK,
    ...LISTENING_N3_BANK,
    ...LISTENING_N3_EXTRA,
    ...LISTENING_N2_BANK,
    ...LISTENING_N2_EXTRA,
    ...LISTENING_N1_BANK,
    ...LISTENING_N1_EXTRA,
  ];
}

export function buildUnifiedListeningQuestions(
  level: JlptLevel | 'ALL',
  limit: number
): UnifiedExamQuestion[] {
  const pool = getAllListeningBank().filter((q) => {
    if (level !== 'ALL' && q.level !== level) return false;
    // Ensure question always has selectable options
    return (
      (Array.isArray(q.textOptions) && q.textOptions.length >= 2) ||
      (Array.isArray(q.pictureOptions) && q.pictureOptions.length >= 2) ||
      (Array.isArray(q.audioChoices) && q.audioChoices.length >= 2)
    );
  });

  const picked = shuffleArray(pool).slice(0, limit);

  return picked.map((lq) => {
    const rawOpts =
      lq.textOptions && lq.textOptions.length >= 2
        ? lq.textOptions
        : lq.audioChoices && lq.audioChoices.length >= 2
        ? lq.audioChoices
        : (lq.pictureOptions || []).map((pid) => {
            const meta = PICTURE_LABELS[pid as keyof typeof PICTURE_LABELS];
            return meta ? `${meta.ja} (${meta.en})` : String(pid);
          });

    const scriptJa = lq.audioLines.map((l) => l.ja).join('。 ');
    const scriptEn = lq.audioLines.map((l) => `${l.speaker}: ${l.en}`).join(' | ');

    return {
      id: `uni_ls_${lq.id}`,
      level: lq.level,
      source: 'daily-bank',
      sectionTitle: `Listening (聴解) · ${lq.kind === 'picture' ? 'Picture' : 'Dialogue'}`,
      question: lq.questionJa || lq.prompt || '音声を聞いて、正しい答えを選んでください。',
      options: rawOpts,
      answerIndex: lq.answerIndex,
      isListening: true,
      listeningScriptJa: scriptJa,
      listeningScriptEn: scriptEn,
      listeningExplanation: lq.explanation,
      listeningLines: lq.audioLines,
      listeningPictureOptions: lq.pictureOptions as string[] | undefined,
    };
  });
}
