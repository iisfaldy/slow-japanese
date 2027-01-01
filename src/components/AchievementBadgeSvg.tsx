import React from 'react';
import type { AchievementIconKey, AchievementTierLabel } from '../utils/achievements';

interface AchievementBadgeSvgProps {
  icon: AchievementIconKey;
  bgColor: string;
  borderColor: string;
  tier: AchievementTierLabel;
  unlocked: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  sm: 'w-14 h-14',
  md: 'w-20 h-20',
  lg: 'w-24 h-24',
};

function renderEmblem(icon: AchievementIconKey) {
  switch (icon) {
    case 'dragon':
      return (
        <g>
          {/* Fierce flat Chess.com-style dragon head silhouette */}
          <path
            d="M28 66 L32 48 L22 38 L28 24 L40 32 L46 20 L54 30 L68 24 L62 39 L74 44 L64 52 L60 66 Z"
            fill="#18181B"
            stroke="#18181B"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Winged crest accent */}
          <path d="M24 38 L16 26 L30 31 Z" fill="#18181B" />
          {/* Glowing fierce eye */}
          <polygon points="48,40 58,38 54,46" fill="#EF4444" />
          {/* Fang glint */}
          <polygon points="62,51 67,56 59,54" fill="#FEF08A" />
        </g>
      );

    case 'rider_first':
      return (
        <g>
          {/* Rider helmet visor + golden crest */}
          <rect x="28" y="24" width="44" height="44" rx="16" fill="#18181B" />
          <path d="M32 40 L48 48 L52 48 L68 40 L65 54 L50 58 L35 54 Z" fill="#EF4444" />
          <path d="M50 18 L42 36 L58 36 Z" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="50" cy="64" r="7" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2" />
        </g>
      );

    case 'clock_run':
      return (
        <g>
          {/* Marathon stopwatch inspired by Chess.com Nick of Time */}
          <rect x="42" y="18" width="16" height="8" rx="3" fill="#18181B" />
          <circle cx="50" cy="52" r="24" fill="#FFFFFF" stroke="#18181B" strokeWidth="5" />
          <line x1="50" y1="52" x2="50" y2="36" stroke="#EF4444" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="50" y1="52" x2="62" y2="56" stroke="#18181B" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="50" cy="52" r="4" fill="#18181B" />
        </g>
      );

    case 'duck_wood':
    case 'duck_bronze':
    case 'duck_silver':
    case 'duck_gold':
    case 'duck_platinum':
    case 'duck_legend': {
      const duckBody =
        icon === 'duck_wood'
          ? '#8D5A34'
          : icon === 'duck_bronze'
          ? '#B45309'
          : icon === 'duck_silver'
          ? '#E2E8F0'
          : icon === 'duck_gold'
          ? '#FFF3A3'
          : icon === 'duck_platinum'
          ? '#E0F2FE'
          : '#FACC15';
      const beak = icon === 'duck_legend' ? '#EF4444' : '#EA580C';
      return (
        <g>
          {/* Duck silhouette + bold red crosshair */}
          <ellipse cx="44" cy="56" rx="22" ry="14" fill={duckBody} stroke="#18181B" strokeWidth="3.5" />
          <circle cx="56" cy="36" r="12" fill={duckBody} stroke="#18181B" strokeWidth="3.5" />
          <polygon points="66,33 80,37 66,42" fill={beak} stroke="#18181B" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="59" cy="34" r="2.6" fill="#18181B" />
          <circle cx="30" cy="32" r="11" fill="none" stroke="#DC2626" strokeWidth="3.5" />
          <line x1="30" y1="16" x2="30" y2="48" stroke="#DC2626" strokeWidth="3" />
          <line x1="14" y1="32" x2="46" y2="32" stroke="#DC2626" strokeWidth="3" />
        </g>
      );
    }

    case 'kana_pair':
      return (
        <g>
          {/* Twin Kana tiles showing あ and ア side-by-side */}
          <rect x="16" y="24" width="34" height="44" rx="8" transform="rotate(-7 33 46)" fill="#FFFFFF" stroke="#18181B" strokeWidth="3.5" />
          <rect x="48" y="30" width="34" height="44" rx="8" transform="rotate(7 65 52)" fill="#FFD21E" stroke="#18181B" strokeWidth="3.5" />
          <text x="33" y="48" textAnchor="middle" dominantBaseline="central" fontSize="22" fontWeight="900" fill="#18181B">あ</text>
          <text x="65" y="54" textAnchor="middle" dominantBaseline="central" fontSize="21" fontWeight="900" fill="#18181B">ア</text>
        </g>
      );

    case 'course_n5':
    case 'course_n4':
    case 'course_n3':
    case 'course_n2':
    case 'course_n1': {
      const levelTxt = icon.replace('course_', '').toUpperCase();
      return (
        <g>
          {/* Flat graduation cap + bold JLPT level emblem */}
          <polygon points="50,18 82,32 50,46 18,32" fill="#18181B" />
          <path d="M30 39 V52 C30 58 70 58 70 52 V39 L50 47 Z" fill="#27272A" />
          <line x1="78" y1="34" x2="78" y2="54" stroke="#FFD21E" strokeWidth="4" strokeLinecap="round" />
          <rect x="26" y="58" width="48" height="22" rx="6" fill="#FFFFFF" stroke="#18181B" strokeWidth="3" />
          <text x="50" y="70" textAnchor="middle" dominantBaseline="central" fontSize="15" fontWeight="900" fill="#18181B">
            {levelTxt}
          </text>
        </g>
      );
    }

    case 'mock_perfect':
      return (
        <g>
          {/* Flat 100 mark red circle stamp (Japanese hanko style!) */}
          <circle cx="50" cy="48" r="28" fill="#FFFFFF" stroke="#18181B" strokeWidth="4" />
          <text x="50" y="45" textAnchor="middle" dominantBaseline="central" fontSize="23" fontWeight="900" fill="#DC2626">
            100
          </text>
          <line x1="30" y1="60" x2="70" y2="60" stroke="#DC2626" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="34" y1="66" x2="66" y2="66" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
        </g>
      );

    case 'mock_challenger':
      return (
        <g>
          {/* Exam sheet with bold checkmark */}
          <rect x="24" y="18" width="52" height="62" rx="8" fill="#FFFFFF" stroke="#18181B" strokeWidth="4" />
          <rect x="34" y="30" width="32" height="5" rx="2.5" fill="#94A3B8" />
          <rect x="34" y="41" width="22" height="5" rx="2.5" fill="#94A3B8" />
          <path d="M36 61 L46 70 L66 49" fill="none" stroke="#16A34A" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'scanner':
      return (
        <g>
          {/* Camera frame corners + Kanji scan lens */}
          <path d="M20 34 V20 H34 M66 20 H80 V34 M80 64 V78 H66 M34 78 H20 V64" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="30" y="30" width="40" height="38" rx="8" fill="#18181B" />
          <text x="50" y="50" textAnchor="middle" dominantBaseline="central" fontSize="22" fontWeight="900" fill="#FFD21E">
            漢
          </text>
          <line x1="22" y1="50" x2="78" y2="50" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
        </g>
      );

    case 'detective':
      return (
        <g>
          {/* Magnifying glass with Kanji 示 (Petunjuk / Clue) right inside the lens! */}
          <line x1="60" y1="60" x2="79" y2="79" stroke="#451A03" strokeWidth="11" strokeLinecap="round" />
          <line x1="60" y1="60" x2="78" y2="78" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
          <circle cx="44" cy="44" r="24" fill="#FFFFFF" stroke="#18181B" strokeWidth="6" />
          <circle cx="44" cy="44" r="19" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2.5" />
          <text x="44" y="45" textAnchor="middle" dominantBaseline="central" fontSize="24" fontWeight="900" fill="#18181B">
            示
          </text>
        </g>
      );

    case 'tools_unstoppable':
    case 'tools_hardworking':
      return (
        <g>
          {/* Flat stacked books + compass star */}
          <rect x="20" y="52" width="60" height="16" rx="4" fill="#FFD21E" stroke="#18181B" strokeWidth="3.5" />
          <rect x="24" y="36" width="52" height="16" rx="4" fill="#FFFFFF" stroke="#18181B" strokeWidth="3.5" />
          <polygon
            points="50,14 55,25 67,26 58,34 61,45 50,39 39,45 42,34 33,26 45,25"
            fill={icon === 'tools_hardworking' ? '#FACC15' : '#0F766E'}
            stroke="#18181B"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </g>
      );

    case 'brush':
      return (
        <g>
          {/* Japanese calligraphy brush (fude) + ink splash */}
          <path d="M26 70 C24 58 34 48 44 56 C48 64 38 74 26 70 Z" fill="#18181B" />
          <path d="M40 54 L66 20 L74 27 L48 61 Z" fill="#FDE68A" stroke="#18181B" strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="61" y="18" width="12" height="8" rx="2" transform="rotate(40 67 22)" fill="#78350F" />
          <circle cx="24" cy="34" r="5" fill="#FFFFFF" opacity="0.9" />
          <circle cx="34" cy="24" r="3" fill="#FFFFFF" opacity="0.8" />
        </g>
      );

    case 'shogi_tutorial':
    case 'shogi_win':
    case 'shogi_master': {
      const pieceKanji = icon === 'shogi_tutorial' ? '歩' : icon === 'shogi_win' ? '王' : '龍';
      const pieceTextColor = icon === 'shogi_master' ? '#DC2626' : '#18181B';
      return (
        <g>
          {/* Authentic pentagonal Shogi koma piece */}
          <polygon
            points="50,16 74,30 80,78 20,78 26,30"
            fill="#F3D59B"
            stroke="#451A03"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          <text
            x="50"
            y="54"
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="30"
            fontWeight="900"
            fill={pieceTextColor}
          >
            {pieceKanji}
          </text>
        </g>
      );
    }

    case 'article_reader':
    case 'article_insider':
      return (
        <g>
          {/* Open magazine / Japanese scroll reader */}
          <rect x="18" y="24" width="32" height="50" rx="5" fill="#FFFFFF" stroke="#18181B" strokeWidth="3.5" />
          <rect x="50" y="24" width="32" height="50" rx="5" fill="#FEF3C7" stroke="#18181B" strokeWidth="3.5" />
          <line x1="25" y1="36" x2="43" y2="36" stroke="#18181B" strokeWidth="3" strokeLinecap="round" />
          <line x1="25" y1="45" x2="43" y2="45" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          <line x1="25" y1="54" x2="39" y2="54" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          <circle cx="66" cy="48" r="10" fill={icon === 'article_insider' ? '#DC2626' : '#F59E0B'} />
        </g>
      );

    case 'feedback_heart':
      return (
        <g>
          {/* Flat chat bubble with crisp heart reaction */}
          <path
            d="M22 26 H78 C82 26 84 28 84 32 V62 C84 66 82 68 78 68 H46 L28 82 V68 H22 C18 68 16 66 16 62 V32 C16 28 18 26 22 26 Z"
            fill="#FFFFFF"
            stroke="#18181B"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path
            d="M50 58 L37 46 C33 42 35 35 41 35 C45 35 48 38 50 40 C52 38 55 35 59 35 C65 35 67 42 63 46 Z"
            fill="#F43F5E"
            stroke="#18181B"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </g>
      );

    case 'kanji_stack':
      return (
        <g>
          {/* Stacked flashcard tiles with bold 字 */}
          <rect x="28" y="20" width="48" height="48" rx="9" fill="#FFFFFF" stroke="#18181B" strokeWidth="3.5" opacity="0.7" />
          <rect x="22" y="28" width="52" height="52" rx="10" fill="#FFFFFF" stroke="#18181B" strokeWidth="4" />
          <text x="48" y="55" textAnchor="middle" dominantBaseline="central" fontSize="30" fontWeight="900" fill="#18181B">
            字
          </text>
        </g>
      );

    case 'quiz_bolt':
      return (
        <g>
          {/* Bold lightning bolt representing fast quiz mastery */}
          <polygon
            points="56,16 28,54 48,54 42,84 72,44 52,44"
            fill="#FFD21E"
            stroke="#18181B"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
        </g>
      );

    case 'lesson_scroll':
      return (
        <g>
          {/* Japanese diploma / makimono scroll */}
          <rect x="24" y="26" width="52" height="46" rx="6" fill="#FEF3C7" stroke="#18181B" strokeWidth="4" />
          <rect x="18" y="22" width="64" height="10" rx="5" fill="#92400E" stroke="#18181B" strokeWidth="3.5" />
          <rect x="18" y="68" width="64" height="10" rx="5" fill="#92400E" stroke="#18181B" strokeWidth="3.5" />
          <path d="M36 50 L45 59 L64 40" fill="none" stroke="#16A34A" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'shogi_veteran':
      return (
        <g>
          {/* Crossed mini wooden Shogi pieces badge */}
          <polygon points="36,24 52,33 56,74 16,74 20,33" transform="rotate(-12 36 52)" fill="#F3D59B" stroke="#451A03" strokeWidth="3.5" strokeLinejoin="round" />
          <polygon points="64,24 80,33 84,74 44,74 48,33" transform="rotate(12 64 52)" fill="#E6BE7A" stroke="#451A03" strokeWidth="3.5" strokeLinejoin="round" />
          <text x="63" y="54" textAnchor="middle" dominantBaseline="central" fontSize="22" fontWeight="900" fill="#18181B" transform="rotate(12 63 54)">
            金
          </text>
        </g>
      );

    case 'login_streak':
      return (
        <g>
          {/* Duolingo-inspired crisp flat streak flame */}
          <path
            d="M50 16 C56 30 74 36 74 56 C74 71 63 82 50 82 C37 82 26 71 26 56 C26 45 33 36 39 30 C40 39 45 40 46 34 C48 27 48 22 50 16 Z"
            fill="#F97316"
            stroke="#18181B"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          <path
            d="M50 42 C54 50 62 54 62 63 C62 71 57 76 50 76 C43 76 38 71 38 63 C38 56 44 50 50 42 Z"
            fill="#FEF08A"
          />
        </g>
      );

    case 'first_step':
    default:
      return (
        <g>
          {/* NihongoFlash iconic lightning bolt logo */}
          <polygon
            points="58,14 26,54 47,54 40,86 74,44 53,44"
            fill="#FFD21E"
            stroke="#FFFFFF"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        </g>
      );
  }
}

export const AchievementBadgeSvg: React.FC<AchievementBadgeSvgProps> = ({
  icon,
  bgColor,
  borderColor,
  tier,
  unlocked,
  size = 'md',
}) => {
  const showCornerTag = tier !== 'SPECIAL';
  const isFirstStepBottomLeft = icon === 'first_step';
  return (
    <div
      className={`relative ${SIZE_MAP[size]} shrink-0 select-none transition-transform duration-150 ${
        unlocked ? 'opacity-100' : 'opacity-45 grayscale'
      }`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm" aria-hidden="true">
        {/* Chess.com thick rounded-square border */}
        <rect
          x="5"
          y="5"
          width="90"
          height="90"
          rx="20"
          fill={borderColor}
        />
        {/* Flat vivid inner square */}
        <rect
          x="12"
          y="12"
          width="76"
          height="76"
          rx="14"
          fill={bgColor}
        />
        {/* Subtle flat diagonal sheen */}
        <path
          d="M26 12 H74 C82 12 88 18 88 26 V40 L12 64 V26 C12 18 18 12 26 12 Z"
          fill="#FFFFFF"
          opacity="0.09"
        />
        {renderEmblem(icon)}
      </svg>

      {showCornerTag && (
        <span
          className={`absolute ${
            isFirstStepBottomLeft
              ? 'bottom-0.5 left-0.5 px-1.5 py-0.5 rounded-md'
              : '-bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md'
          } text-[9px] font-black tracking-wide leading-none border whitespace-nowrap ${
            tier === 'MAX' || tier === 'LEGEND' || isFirstStepBottomLeft
              ? 'bg-zinc-950 text-[#FFD21E] border-[#FFD21E]'
              : 'bg-white text-zinc-950 border-zinc-900'
          }`}
        >
          {tier}
        </span>
      )}
    </div>
  );
};
