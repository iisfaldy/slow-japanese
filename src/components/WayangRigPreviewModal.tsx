import React, { useEffect, useRef, useState } from 'react';
import { X, RotateCcw } from 'lucide-react';
import type { RiderAura, RiderShield, RiderSkin, RiderWeapon } from '../data/riderRpgData';
import { drawWayangFlashRider, type WayangPoseState } from '../utils/wayangFlashRig';
import { drawRiderSprite } from '../utils/riderSprites';
import { playBuffPowerupAudio, stopBuffPowerupAudio } from '../utils/buffAudioPlayer';

interface WayangRigPreviewModalProps {
  skin: RiderSkin;
  weapon: RiderWeapon;
  shield: RiderShield | null;
  aura: RiderAura | null;
  characterStyle: 'pixel' | 'wayang';
  onChangeStyle: (style: 'pixel' | 'wayang') => void;
  onClose: () => void;
}

const POSES: { id: WayangPoseState; label: string }[] = [
  { id: 'idle', label: 'Idle' },
  { id: 'attack', label: 'Attack' },
  { id: 'guard', label: 'Defend' },
  { id: 'cast', label: 'Jutsu / Cast' },
  { id: 'powerup', label: 'Power-Up Buff' },
  { id: 'hurt', label: 'Hurt' },
  { id: 'victory', label: 'Victory' },
  { id: 'defeat', label: 'Defeat' },
];

export const WayangRigPreviewModal: React.FC<WayangRigPreviewModalProps> = ({
  skin,
  weapon,
  shield,
  aura,
  characterStyle,
  onChangeStyle,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [pose, setPose] = useState<WayangPoseState>('idle');
  const [showPins, setShowPins] = useState(true);
  const [comparePixel, setComparePixel] = useState(true);
  const [torsoOff, setTorsoOff] = useState(0);
  const [headOff, setHeadOff] = useState(0);
  const [pelvisYOff, setPelvisYOff] = useState(0);
  const [frontShOff, setFrontShOff] = useState(0);
  const [frontElOff, setFrontElOff] = useState(0);
  const [backShOff, setBackShOff] = useState(0);
  const [backElOff, setBackElOff] = useState(0);
  const [frontHipOff, setFrontHipOff] = useState(0);
  const [frontHipShiftX, setFrontHipShiftX] = useState(0);
  const [frontThighRot, setFrontThighRot] = useState(0);
  const [frontKneeOff, setFrontKneeOff] = useState(0);
  const [frontKneePush, setFrontKneePush] = useState(0);
  const [frontAnkleOff, setFrontAnkleOff] = useState(0);
  const [backHipOff, setBackHipOff] = useState(0);
  const [backHipShiftX, setBackHipShiftX] = useState(0);
  const [backThighRot, setBackThighRot] = useState(0);
  const [backKneeOff, setBackKneeOff] = useState(0);
  const [backKneePush, setBackKneePush] = useState(0);
  const [backAnkleOff, setBackAnkleOff] = useState(0);

  const resetJoints = () => {
    setTorsoOff(0);
    setHeadOff(0);
    setPelvisYOff(0);
    setFrontShOff(0);
    setFrontElOff(0);
    setBackShOff(0);
    setBackElOff(0);
    setFrontHipOff(0);
    setFrontHipShiftX(0);
    setFrontThighRot(0);
    setFrontKneeOff(0);
    setFrontKneePush(0);
    setFrontAnkleOff(0);
    setBackHipOff(0);
    setBackHipShiftX(0);
    setBackThighRot(0);
    setBackKneeOff(0);
    setBackKneePush(0);
    setBackAnkleOff(0);
  };

  const applyLv20Preset = () => {
    setPose('idle');
    setTorsoOff(0.04);
    setHeadOff(0.02);
    setPelvisYOff(4);
    setFrontShOff(-0.04);
    setFrontElOff(-0.08);
    setBackShOff(0.06);
    setBackElOff(-0.06);
    setFrontHipOff(-0.08);
    setFrontHipShiftX(1.5);
    setFrontThighRot(-0.04);
    setFrontKneeOff(0.14);
    setFrontKneePush(3);
    setFrontAnkleOff(-0.06);
    setBackHipOff(-0.06);
    setBackHipShiftX(-1);
    setBackThighRot(0.04);
    setBackKneeOff(0.18);
    setBackKneePush(5);
    setBackAnkleOff(-0.12);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Warm dojo / sand ground inspired by classic 2D battle arenas
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#CBD5E1');
      sky.addColorStop(0.55, '#E2E8F0');
      sky.addColorStop(0.56, '#A37B45');
      sky.addColorStop(1, '#78552B');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Subtle perspective arena horizon line & stones
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillRect(0, h * 0.56, w, 3);
      ctx.fillStyle = '#5C4021';
      ctx.beginPath();
      ctx.ellipse(w * (comparePixel ? 0.36 : 0.5) - 6, h * 0.86, 12, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Draw articulated Wayang 2D-Rigged Flash Rider!
      ctx.imageSmoothingEnabled = true;
      const heroX = comparePixel ? w * 0.36 : w * 0.5;
      const heroY = h * 0.87;
      const wayangScale = pose === 'powerup' ? 1.48 : 1.62;
      if (pose === 'powerup') {
        ctx.save();
        ctx.translate(
          heroX + (Math.random() - 0.5) * 2.2,
          heroY - 82 + (Math.random() - 0.5) * 2.2
        );
        ctx.scale(1.18, 1.18);
        ctx.translate(-heroX, -(heroY - 82));
      }
      drawWayangFlashRider(ctx, heroX, heroY, skin, weapon, t, {
        pose,
        scale: wayangScale,
        aura,
        shield,
        showJointPins: showPins,
        manualOffsets: {
          torso: torsoOff,
          head: headOff,
          pelvisY: pelvisYOff,
          frontShoulder: frontShOff,
          frontElbow: frontElOff,
          backShoulder: backShOff,
          backElbow: backElOff,
          frontHip: frontHipOff,
          frontHipShiftX,
          frontThighRot,
          frontKnee: frontKneeOff,
          frontKneePush,
          frontAnkle: frontAnkleOff,
          backHip: backHipOff,
          backHipShiftX,
          backThighRot,
          backKnee: backKneeOff,
          backKneePush,
          backAnkle: backAnkleOff,
        },
      });
      if (pose === 'powerup') ctx.restore();

      // Labels
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#09090B';
      ctx.fillText(
        'Wayang 2D Rig (Beta)',
        comparePixel ? w * 0.36 : w * 0.5,
        h * 0.94
      );

      // Side-by-side preserved classic Pixel character
      if (comparePixel) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.translate(w * 0.74, h * 0.62);
        ctx.scale(2.8, 2.8);
        drawRiderSprite(ctx, 0, 0, skin, weapon, t, {
          guard: pose === 'guard',
          hurt: pose === 'hurt',
          defeated: pose === 'defeat',
          deathProgress: 0.9,
          aura,
          shield,
        });
        ctx.restore();

        ctx.fillStyle = '#09090B';
        ctx.fillText('Pixel Klasik (Tetap Aman)', w * 0.74, h * 0.94);
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [
    aura,
    backAnkleOff,
    backElOff,
    backHipOff,
    backHipShiftX,
    backKneeOff,
    backKneePush,
    backShOff,
    backThighRot,
    comparePixel,
    frontAnkleOff,
    frontElOff,
    frontHipOff,
    frontHipShiftX,
    frontKneeOff,
    frontKneePush,
    frontShOff,
    frontThighRot,
    headOff,
    pelvisYOff,
    pose,
    shield,
    showPins,
    skin,
    torsoOff,
    weapon,
  ]);

  useEffect(() => {
    return () => {
      stopBuffPowerupAudio();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3">
      <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white border-2 border-zinc-950 shadow-2xl p-4 sm:p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-zinc-950 leading-tight">
              Uji Coba Rig Wayang 2D (Sendi Putar)
            </h2>
            <p className="text-xs text-zinc-600 mt-0.5">
              Prototipe karakter baru gaya Ninja Legends / Wayang. Karakter pixel lama tidak dihapus — bebas gonta-ganti kapan saja.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-9 h-9 rounded-xl border border-zinc-200 hover:bg-zinc-100 flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <canvas
          ref={canvasRef}
          width={720}
          height={340}
          className="w-full rounded-2xl border-2 border-zinc-950 block bg-zinc-200"
        />

        {/* Style Switch */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeStyle('wayang')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border-2 transition-all ${
                characterStyle === 'wayang'
                  ? 'bg-[#FFD21E] border-zinc-950 text-zinc-950'
                  : 'bg-zinc-100 border-zinc-200 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              {characterStyle === 'wayang' ? '✓ Aktif: Wayang 2D Rig' : 'Pakai Wayang 2D Rig'}
            </button>
            <button
              type="button"
              onClick={() => onChangeStyle('pixel')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border-2 transition-all ${
                characterStyle === 'pixel'
                  ? 'bg-zinc-950 border-zinc-950 text-[#FFD21E]'
                  : 'bg-zinc-100 border-zinc-200 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              {characterStyle === 'pixel' ? '✓ Aktif: Pixel Klasik' : 'Pakai Pixel Klasik'}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPins((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border ${
                showPins
                  ? 'bg-amber-100 border-amber-500 text-amber-950'
                  : 'bg-white border-zinc-300 text-zinc-600'
              }`}
            >
              {showPins ? 'Pin Sendi: ON' : 'Pin Sendi: OFF'}
            </button>
            <button
              type="button"
              onClick={() => setComparePixel((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border ${
                comparePixel
                  ? 'bg-zinc-900 border-zinc-900 text-white'
                  : 'bg-white border-zinc-300 text-zinc-600'
              }`}
            >
              Bandingkan Pixel
            </button>
          </div>
        </div>

        {/* Pose Animation Selector */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-500">
            Tes Animasi Pose
          </div>
          <div className="flex flex-wrap gap-1.5">
            {POSES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPose(p.id);
                  if (p.id === 'powerup') playBuffPowerupAudio(false);
                  else stopBuffPowerupAudio();
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  pose === p.id
                    ? 'bg-zinc-950 border-zinc-950 text-[#FFD21E]'
                    : 'bg-zinc-50 border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Manual Rotational Joint Controls */}
        <div className="rounded-2xl bg-zinc-50 border border-zinc-200 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="text-xs font-extrabold text-zinc-900">
              Putar Sendi Manual (FK Joints)
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={applyLv20Preset}
                className="px-2.5 py-1 rounded-lg bg-[#FFD21E] border border-zinc-950 text-[11px] font-extrabold text-zinc-950 hover:bg-amber-300"
              >
                Preset Lv20 Flash
              </button>
              <button
                type="button"
                onClick={resetJoints}
                className="px-2.5 py-1 rounded-lg bg-white border border-zinc-300 text-[11px] font-bold text-zinc-700 flex items-center gap-1 hover:bg-zinc-100"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-[11px] font-semibold text-zinc-700">
            <label className="space-y-1">
              <span>Badan ({Math.round((torsoOff * 180) / Math.PI)}°)</span>
              <input
                type="range"
                min={-0.6}
                max={0.6}
                step={0.02}
                value={torsoOff}
                onChange={(e) => setTorsoOff(parseFloat(e.target.value))}
                className="w-full accent-amber-500"
              />
            </label>
            <label className="space-y-1">
              <span>Kepala ({Math.round((headOff * 180) / Math.PI)}°)</span>
              <input
                type="range"
                min={-0.6}
                max={0.6}
                step={0.02}
                value={headOff}
                onChange={(e) => setHeadOff(parseFloat(e.target.value))}
                className="w-full accent-amber-500"
              />
            </label>
            <label className="space-y-1">
              <span>Tinggi Pinggul / Jongkok ({Math.round(pelvisYOff)}px)</span>
              <input
                type="range"
                min={-14}
                max={18}
                step={1}
                value={pelvisYOff}
                onChange={(e) => setPelvisYOff(parseFloat(e.target.value))}
                className="w-full accent-cyan-600"
              />
            </label>
            <label className="space-y-1">
              <span>Bahu Depan ({Math.round((frontShOff * 180) / Math.PI)}°)</span>
              <input
                type="range"
                min={-2.0}
                max={1.4}
                step={0.02}
                value={frontShOff}
                onChange={(e) => setFrontShOff(parseFloat(e.target.value))}
                className="w-full accent-amber-500"
              />
            </label>
            <label className="space-y-1">
              <span>Siku Depan ({Math.round((frontElOff * 180) / Math.PI)}°)</span>
              <input
                type="range"
                min={-1.6}
                max={1.2}
                step={0.02}
                value={frontElOff}
                onChange={(e) => setFrontElOff(parseFloat(e.target.value))}
                className="w-full accent-amber-500"
              />
            </label>
            <label className="space-y-1">
              <span>Bahu Belakang ({Math.round((backShOff * 180) / Math.PI)}°)</span>
              <input
                type="range"
                min={-2.0}
                max={1.4}
                step={0.02}
                value={backShOff}
                onChange={(e) => setBackShOff(parseFloat(e.target.value))}
                className="w-full accent-amber-500"
              />
            </label>
            <label className="space-y-1">
              <span>Siku Belakang ({Math.round((backElOff * 180) / Math.PI)}°)</span>
              <input
                type="range"
                min={-1.6}
                max={1.2}
                step={0.02}
                value={backElOff}
                onChange={(e) => setBackElOff(parseFloat(e.target.value))}
                className="w-full accent-amber-500"
              />
            </label>
          </div>
          <div className="pt-2 border-t border-zinc-200 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-500">
                Sendi Paha–Pinggul (Pin Biru), Lutut &amp; Pergelangan
              </div>
              <span className="text-[10px] font-semibold text-cyan-700">
                Pin biru = sendi putar pangkal paha &amp; pinggul
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] font-semibold text-zinc-700">
              <div className="rounded-xl bg-white border border-zinc-200 p-2.5 space-y-2">
                <div className="text-[11px] font-extrabold text-zinc-900">
                  Kaki Depan (Kanan)
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="space-y-1">
                    <span>Pinggul ({Math.round((frontHipOff * 180) / Math.PI)}°)</span>
                    <input
                      type="range"
                      min={-1.4}
                      max={1.4}
                      step={0.02}
                      value={frontHipOff}
                      onChange={(e) => setFrontHipOff(parseFloat(e.target.value))}
                      className="w-full accent-cyan-600"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>Putar Paha–Pinggul ({Math.round((frontThighRot * 180) / Math.PI)}°)</span>
                    <input
                      type="range"
                      min={-1.0}
                      max={1.0}
                      step={0.02}
                      value={frontThighRot}
                      onChange={(e) => setFrontThighRot(parseFloat(e.target.value))}
                      className="w-full accent-cyan-600"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>Geser Pangkal Paha ({frontHipShiftX.toFixed(0)}px)</span>
                    <input
                      type="range"
                      min={-10}
                      max={10}
                      step={0.5}
                      value={frontHipShiftX}
                      onChange={(e) => setFrontHipShiftX(parseFloat(e.target.value))}
                      className="w-full accent-cyan-600"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>Tekuk Lutut ({Math.round((frontKneeOff * 180) / Math.PI)}°)</span>
                    <input
                      type="range"
                      min={-1.4}
                      max={2.0}
                      step={0.02}
                      value={frontKneeOff}
                      onChange={(e) => setFrontKneeOff(parseFloat(e.target.value))}
                      className="w-full accent-amber-500"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>Maju Lutut ({frontKneePush.toFixed(0)}px)</span>
                    <input
                      type="range"
                      min={-14}
                      max={18}
                      step={0.5}
                      value={frontKneePush}
                      onChange={(e) => setFrontKneePush(parseFloat(e.target.value))}
                      className="w-full accent-amber-500"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>Pergelangan ({Math.round((frontAnkleOff * 180) / Math.PI)}°)</span>
                    <input
                      type="range"
                      min={-1.1}
                      max={1.1}
                      step={0.02}
                      value={frontAnkleOff}
                      onChange={(e) => setFrontAnkleOff(parseFloat(e.target.value))}
                      className="w-full accent-amber-500"
                    />
                  </label>
                </div>
              </div>

              <div className="rounded-xl bg-white border border-zinc-200 p-2.5 space-y-2">
                <div className="text-[11px] font-extrabold text-zinc-900">
                  Kaki Belakang (Kiri)
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="space-y-1">
                    <span>Pinggul ({Math.round((backHipOff * 180) / Math.PI)}°)</span>
                    <input
                      type="range"
                      min={-1.4}
                      max={1.4}
                      step={0.02}
                      value={backHipOff}
                      onChange={(e) => setBackHipOff(parseFloat(e.target.value))}
                      className="w-full accent-cyan-600"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>Putar Paha–Pinggul ({Math.round((backThighRot * 180) / Math.PI)}°)</span>
                    <input
                      type="range"
                      min={-1.0}
                      max={1.0}
                      step={0.02}
                      value={backThighRot}
                      onChange={(e) => setBackThighRot(parseFloat(e.target.value))}
                      className="w-full accent-cyan-600"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>Geser Pangkal Paha ({backHipShiftX.toFixed(0)}px)</span>
                    <input
                      type="range"
                      min={-10}
                      max={10}
                      step={0.5}
                      value={backHipShiftX}
                      onChange={(e) => setBackHipShiftX(parseFloat(e.target.value))}
                      className="w-full accent-cyan-600"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>Tekuk Lutut ({Math.round((backKneeOff * 180) / Math.PI)}°)</span>
                    <input
                      type="range"
                      min={-1.4}
                      max={2.0}
                      step={0.02}
                      value={backKneeOff}
                      onChange={(e) => setBackKneeOff(parseFloat(e.target.value))}
                      className="w-full accent-amber-500"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>Maju Lutut ({backKneePush.toFixed(0)}px)</span>
                    <input
                      type="range"
                      min={-14}
                      max={18}
                      step={0.5}
                      value={backKneePush}
                      onChange={(e) => setBackKneePush(parseFloat(e.target.value))}
                      className="w-full accent-amber-500"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>Pergelangan ({Math.round((backAnkleOff * 180) / Math.PI)}°)</span>
                    <input
                      type="range"
                      min={-1.1}
                      max={1.1}
                      step={0.02}
                      value={backAnkleOff}
                      onChange={(e) => setBackAnkleOff(parseFloat(e.target.value))}
                      className="w-full accent-amber-500"
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
