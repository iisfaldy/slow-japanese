import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  buildDragon3dBoss,
  disposeDragon3dRig,
  updateDragon3dRig,
  type Dragon3dVariant,
} from '../utils/skullDragon3d';

interface Dragon3dBossStageProps {
  variant: Dragon3dVariant;
  /** Timestamp/counter bump triggers a dramatic 3D mouth energy beam blast! */
  beamTrigger?: number;
  /** Timestamp/counter bump triggers hit recoil flash! */
  hurtTrigger?: number;
  /** Compact mode when embedded right above/inside battle canvas */
  heightClass?: string;
  label?: string;
  jpLabel?: string;
  hp?: number;
  maxHp?: number;
  allowOrbit?: boolean;
}

/** Detect software WebGL rasterizers solely for pixelRatio/antialias/shadow/pacing tuning. */
function detectSoftwareGl(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const ren = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /swiftshader|llvmpipe|software/i.test(ren);
  } catch {
    return false;
  }
}

export const Dragon3dBossStage: React.FC<Dragon3dBossStageProps> = ({
  variant,
  beamTrigger = 0,
  hurtTrigger = 0,
  heightClass = 'h-56 sm:h-64',
  label,
  jpLabel,
  hp,
  maxHp,
  allowOrbit = true,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const beamStartRef = useRef<number>(-99);
  const hurtStartRef = useRef<number>(-99);
  const yawRef = useRef<number>(variant === 'skull' ? -0.58 : -0.45);
  const pitchRef = useRef<number>(0.18);
  const draggingRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (beamTrigger > 0) beamStartRef.current = performance.now() / 1000;
  }, [beamTrigger]);

  useEffect(() => {
    if (hurtTrigger > 0) hurtStartRef.current = performance.now() / 1000;
  }, [hurtTrigger]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const isSoftwareGl = detectSoftwareGl();
    const w = Math.max(160, host.clientWidth || 480);
    const h = Math.max(120, host.clientHeight || 240);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = variant === 'skull' ? 1.18 : 1.32;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const isSkull = variant === 'skull';
    scene.background = new THREE.Color(isSkull ? 0x160708 : 0x0b0518);
    scene.fog = new THREE.FogExp2(isSkull ? 0x1e090a : 0x140826, 0.04);

    // Procedural IBL lighting environment for crisp fossil bone & obsidian reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 80);

    // Dramatic museum / boss lighting rig
    const hemi = new THREE.HemisphereLight(
      isSkull ? 0xfdf3dc : 0xc084fc,
      isSkull ? 0x451a12 : 0x0c041c,
      isSkull ? 1.2 : 0.9
    );
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(isSkull ? 0xfff4df : 0xf5d0fe, isSkull ? 2.8 : 2.5);
    keyLight.position.set(8, 12, 10);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(isSkull ? 0x38bdf8 : 0xf43f5e, isSkull ? 2.2 : 2.8);
    rimLight.position.set(-9, 6, -8);
    scene.add(rimLight);

    const underGlow = new THREE.PointLight(isSkull ? 0x22d3ee : 0xc026d3, isSkull ? 2.2 : 3.8, 18);
    underGlow.position.set(0, -1.8, 3.5);
    scene.add(underGlow);

    // Subtle volcanic / bone-ash ground pedestal ring so dragon floats powerfully in arena
    const ringGeo = new THREE.RingGeometry(4.1, 4.45, 48);
    const ringMat = new THREE.MeshBasicMaterial({
      color: isSkull ? 0x38bdf8 : 0xc026d3,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = -3.0;
    scene.add(ringMesh);

    const innerDiscGeo = new THREE.CircleGeometry(4.1, 48);
    const innerDiscMat = new THREE.MeshStandardMaterial({
      color: isSkull ? 0x260c0e : 0x16092b,
      roughness: 0.85,
      metalness: 0.25,
    });
    const innerDisc = new THREE.Mesh(innerDiscGeo, innerDiscMat);
    innerDisc.rotation.x = -Math.PI / 2;
    innerDisc.position.y = -3.02;
    innerDisc.receiveShadow = true;
    scene.add(innerDisc);

    // Floating ember / ash particles surrounding boss
    const pCount = 90;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 20;
      pPos[i * 3 + 1] = -3 + Math.random() * 12;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: isSkull ? 0x7dd3fc : 0xe879f9,
      size: 0.14,
      transparent: true,
      opacity: 0.72,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    const rig = buildDragon3dBoss(variant);
    scene.add(rig.root);

    let rafId = 0;
    let disposed = false;
    let lastDrawMs = 0;
    const t0 = performance.now();

    const resizeObs = new ResizeObserver((entries) => {
      if (disposed) return;
      for (const entry of entries) {
        const nw = Math.max(160, Math.floor(entry.contentRect.width));
        const nh = Math.max(120, Math.floor(entry.contentRect.height));
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      }
    });
    resizeObs.observe(host);

    const tick = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);

      const nowMs = performance.now();
      // Pace frames slightly on software WebGL so UI stays silky responsive
      if (isSoftwareGl && nowMs - lastDrawMs < 48) return;
      lastDrawMs = nowMs;

      const t = (nowMs - t0) / 1000;
      const nowSec = nowMs / 1000;

      const beamElapsed = nowSec - beamStartRef.current;
      const beamActive = beamElapsed >= 0 && beamElapsed < 1.35;
      const beamProgress = beamActive ? beamElapsed / 1.35 : 0;

      const hurtElapsed = nowSec - hurtStartRef.current;
      const hurtAmount = hurtElapsed >= 0 && hurtElapsed < 0.42 ? 1 - hurtElapsed / 0.42 : 0;

      updateDragon3dRig(rig, t, {
        attacking: beamActive,
        beamProgress,
        hurtAmount,
        roaring: Math.sin(t * 0.7) > 0.85,
      });

      // Gentle alive particle drift
      particles.rotation.y = t * 0.08;
      ringMesh.rotation.z = t * 0.35;
      keyLight.intensity = (isSkull ? 2.8 : 2.5) + hurtAmount * 3.8;

      // Subtle cinematic breathing camera + drag orbit offset
      const radius = isSkull ? 11.4 : 11.8;
      const autoDrift = draggingRef.current ? 0 : Math.sin(t * 0.36) * 0.14;
      const yaw = yawRef.current + autoDrift;
      const pitch = Math.max(-0.22, Math.min(0.68, pitchRef.current));
      const shake = beamActive && beamProgress > 0.32 ? 0.16 * Math.sin(t * 68) : hurtAmount * 0.22 * Math.sin(t * 54);
      camera.position.set(
        Math.sin(yaw) * Math.cos(pitch) * radius + shake,
        Math.sin(pitch) * radius + 1.35 + shake * 0.6,
        Math.cos(yaw) * Math.cos(pitch) * radius
      );
      camera.lookAt(0, 0.9, 0.65);

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      disposeDragon3dRig(rig);
      ringGeo.dispose();
      ringMat.dispose();
      innerDiscGeo.dispose();
      innerDiscMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [variant]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (!allowOrbit) return;
    draggingRef.current = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - draggingRef.current.x;
    const dy = e.clientY - draggingRef.current.y;
    draggingRef.current = { x: e.clientX, y: e.clientY };
    yawRef.current -= dx * 0.008;
    pitchRef.current += dy * 0.005;
  };
  const onPointerUp = () => {
    draggingRef.current = null;
  };

  const hpPct = maxHp && maxHp > 0 && typeof hp === 'number' ? Math.max(0, Math.min(100, (hp / maxHp) * 100)) : null;

  return (
    <div
      className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border-2 ${
        variant === 'skull' ? 'border-cyan-400/70 bg-[#160708]' : 'border-fuchsia-500/80 bg-[#0b0518]'
      } shadow-2xl select-none touch-none`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <div ref={hostRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute top-2 left-2.5 right-2.5 flex items-start justify-between gap-2">
        <div className="rounded-lg bg-black/65 backdrop-blur-xs border border-white/15 px-2 py-1">
          <div
            className={`text-[10px] font-extrabold uppercase tracking-wider ${
              variant === 'skull' ? 'text-cyan-300' : 'text-fuchsia-300'
            }`}
          >
            {label || (variant === 'skull' ? '3D SKULL DRAGON BOSS' : '3D OBSIDIA DRAGON BOSS')}
          </div>
          {jpLabel && <div className="jp-font text-xs font-bold text-white leading-tight">{jpLabel}</div>}
        </div>
        {allowOrbit && (
          <div className="rounded-lg bg-black/55 border border-white/15 px-2 py-0.5 text-[9px] font-bold text-zinc-200">
            Drag to inspect 3D
          </div>
        )}
      </div>

      {hpPct !== null && (
        <div className="pointer-events-none absolute bottom-2 left-2.5 right-2.5 space-y-0.5">
          <div className="flex justify-between text-[10px] font-mono font-bold text-white drop-shadow">
            <span>{variant === 'skull' ? 'ANCIENT BONE TITAN' : 'FINAL Lv.25 · 15× HP'}</span>
            <span className="tabular-nums">
              {Math.max(0, Math.round(hp || 0)).toLocaleString()} / {Math.round(maxHp || 0).toLocaleString()}
            </span>
          </div>
          <div className="h-2.5 rounded-sm bg-black/80 border border-white/30 overflow-hidden">
            <div
              className={`h-full transition-all duration-200 ${
                variant === 'skull'
                  ? 'bg-gradient-to-r from-cyan-500 to-sky-300'
                  : 'bg-gradient-to-r from-fuchsia-600 via-rose-500 to-amber-400'
              }`}
              style={{ width: `${hpPct}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
