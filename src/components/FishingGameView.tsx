import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface FishingGameViewProps {
  onBack: () => void;
}

/**
 * Wraps the self-contained Hirameki no Minato (閃きの港) fishing game HTML.
 * All original audio/music embedded inside the HTML (Coral_Bubbles title/dock,
 * Aqua_Bubbles fishing, Web Audio pentatonic market music, ocean/seagull house
 * ambience, and Japanese TTS) runs natively inside the iframe with no extra
 * music added. Unmounting this component stops all audio cleanly.
 */
export const FishingGameView: React.FC<FishingGameViewProps> = ({ onBack }) => {
  return (
    <div className="flex flex-col flex-1 min-h-[78vh] h-[calc(100dvh-110px)] rounded-3xl overflow-hidden border-2 border-zinc-950 bg-[#0b1726] shadow-md">
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-zinc-950 border-b border-zinc-800 text-white shrink-0">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold transition-colors active:scale-[0.97]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Games</span>
        </button>
        <div className="text-right min-w-0">
          <div className="jp-font text-xs font-extrabold text-[#FFD21E] truncate">
            閃きの港 · Hirameki Port Fishing
          </div>
        </div>
      </div>

      <iframe
        src="/assets/aistudio/pixel-archipelago_704be235.html"
        title="閃きの港 · Hirameki no Minato Fishing Game"
        className="w-full flex-1 border-0 bg-[#0b1726]"
        allow="autoplay; microphone"
      />
    </div>
  );
};
