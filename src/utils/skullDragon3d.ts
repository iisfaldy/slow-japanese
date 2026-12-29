import * as THREE from 'three';

export type Dragon3dVariant = 'skull' | 'obsidia';

export interface Dragon3dRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  neckGroup: THREE.Group;
  headGroup: THREE.Group;
  jawPivot: THREE.Group;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  frontLeftLeg: THREE.Group;
  frontRightLeg: THREE.Group;
  backLeftLeg: THREE.Group;
  backRightLeg: THREE.Group;
  tailChain: THREE.Group[];
  eyeMeshes: THREE.Mesh[];
  coreMesh: THREE.Mesh;
  chargeOrb: THREE.Mesh;
  beamGroup: THREE.Group;
  beamOuter: THREE.Mesh;
  beamInner: THREE.Mesh;
  beamRings: THREE.Mesh[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  variant: Dragon3dVariant;
}

/** Seeded PRNG for deterministic procedural bone & volcanic textures. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Creates high-detail museum fossil ivory bone albedo, bump, and roughness textures. */
function createBoneTextures(variant: Dragon3dVariant) {
  const size = 512;
  const rng = mulberry32(variant === 'skull' ? 104729 : 44909);

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  if (variant === 'skull') {
    // Warm museum fossil ivory base matching reference photos
    aCtx.fillStyle = '#DBD0BA';
    aCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#C8C8C8';
    rCtx.fillRect(0, 0, size, size);

    // Subtle organic mottled fossil weathering
    for (let i = 0; i < 420; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const rad = 10 + rng() * 48;
      const warm = rng() > 0.45;
      const g = aCtx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, warm ? 'rgba(182, 162, 128, 0.16)' : 'rgba(242, 234, 214, 0.18)');
      g.addColorStop(1, 'rgba(219, 208, 186, 0)');
      aCtx.fillStyle = g;
      aCtx.beginPath();
      aCtx.arc(x, y, rad, 0, Math.PI * 2);
      aCtx.fill();
    }

    // Fine longitudinal bone grain striations
    for (let i = 0; i < 950; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const len = 16 + rng() * 68;
      const dark = rng() > 0.42;
      aCtx.strokeStyle = dark ? 'rgba(130, 112, 84, 0.15)' : 'rgba(248, 242, 228, 0.22)';
      aCtx.lineWidth = 0.6 + rng() * 1.4;
      aCtx.beginPath();
      aCtx.moveTo(x, y);
      aCtx.lineTo(x + len * (rng() * 0.22 - 0.11), y + len);
      aCtx.stroke();

      bCtx.strokeStyle = dark ? 'rgba(70,70,70,0.22)' : 'rgba(175,175,175,0.22)';
      bCtx.lineWidth = 0.8 + rng();
      bCtx.beginPath();
      bCtx.moveTo(x, y);
      bCtx.lineTo(x + len * 0.08, y + len);
      bCtx.stroke();
    }

    // Microscopic trabecular pores & pits
    for (let i = 0; i < 2400; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const r = 0.5 + rng() * 1.9;
      aCtx.fillStyle = `rgba(98, 82, 58, ${0.14 + rng() * 0.24})`;
      aCtx.beginPath();
      aCtx.arc(x, y, r, 0, Math.PI * 2);
      aCtx.fill();
      bCtx.fillStyle = 'rgba(30,30,30,0.45)';
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();
      rCtx.fillStyle = 'rgba(235,235,235,0.5)';
      rCtx.beginPath();
      rCtx.arc(x, y, r, 0, Math.PI * 2);
      rCtx.fill();
    }

    // Hairline cranial age cracks
    for (let i = 0; i < 28; i++) {
      let cx = rng() * size;
      let cy = rng() * size;
      let ang = rng() * Math.PI * 2;
      aCtx.strokeStyle = 'rgba(88, 72, 50, 0.42)';
      aCtx.lineWidth = 0.9 + rng() * 0.9;
      bCtx.strokeStyle = 'rgba(18, 18, 18, 0.72)';
      bCtx.lineWidth = 1.4;
      aCtx.beginPath();
      bCtx.beginPath();
      aCtx.moveTo(cx, cy);
      bCtx.moveTo(cx, cy);
      for (let s = 0; s < 10; s++) {
        ang += (rng() - 0.5) * 0.85;
        cx += Math.cos(ang) * (7 + rng() * 11);
        cy += Math.sin(ang) * (7 + rng() * 11);
        aCtx.lineTo(cx, cy);
        bCtx.lineTo(cx, cy);
      }
      aCtx.stroke();
      bCtx.stroke();
    }
  } else {
    // Obsidia volcanic basalt-obsidian dragon plating with magenta-violet veins
    aCtx.fillStyle = '#140C20';
    aCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#707070';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#525252';
    rCtx.fillRect(0, 0, size, size);

    // Polygonal volcanic glass plates
    for (let i = 0; i < 360; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const w = 14 + rng() * 34;
      const h = 10 + rng() * 24;
      const shade = Math.floor(18 + rng() * 26);
      aCtx.fillStyle = `rgba(${shade + 8}, ${shade - 4}, ${shade + 26}, 0.65)`;
      aCtx.strokeStyle = 'rgba(6, 2, 12, 0.85)';
      aCtx.lineWidth = 1.5;
      aCtx.fillRect(x, y, w, h);
      aCtx.strokeRect(x, y, w, h);
      bCtx.fillStyle = `rgba(${130 + Math.floor(rng() * 75)},${130 + Math.floor(rng() * 75)},${130 + Math.floor(rng() * 75)},0.55)`;
      bCtx.fillRect(x, y, w - 2, h - 2);
      rCtx.fillStyle = 'rgba(42, 42, 42, 0.6)';
      rCtx.fillRect(x, y, w - 2, h - 2);
    }
  }

  // Emissive magma veins only for Obsidia
  let emissiveMap: THREE.CanvasTexture | null = null;
  if (variant === 'obsidia') {
    const eCanvas = document.createElement('canvas');
    eCanvas.width = size;
    eCanvas.height = size;
    const eCtx = eCanvas.getContext('2d')!;
    eCtx.fillStyle = '#000000';
    eCtx.fillRect(0, 0, size, size);
    for (let i = 0; i < 42; i++) {
      let cx = rng() * size;
      let cy = rng() * size;
      let ang = rng() * Math.PI * 2;
      eCtx.strokeStyle = rng() > 0.35 ? '#C026D3' : '#FB7185';
      eCtx.lineWidth = 1.4 + rng() * 2.2;
      eCtx.beginPath();
      eCtx.moveTo(cx, cy);
      for (let s = 0; s < 12; s++) {
        ang += (rng() - 0.5) * 1.1;
        cx += Math.cos(ang) * (10 + rng() * 14);
        cy += Math.sin(ang) * (10 + rng() * 14);
        eCtx.lineTo(cx, cy);
      }
      eCtx.stroke();
    }
    emissiveMap = new THREE.CanvasTexture(eCanvas);
    emissiveMap.wrapS = THREE.RepeatWrapping;
    emissiveMap.wrapT = THREE.RepeatWrapping;
    emissiveMap.colorSpace = THREE.SRGBColorSpace;
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap, roughnessMap, emissiveMap };
}

/** Creates ringed annulated horn texture so ridges pop unmistakably on the skull horns. */
function createHornTexture(variant: Dragon3dVariant) {
  const w = 256;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  const rng = mulberry32(variant === 'skull' ? 5501 : 7703);

  ctx.fillStyle = variant === 'skull' ? '#CFC1A5' : '#1E1130';
  ctx.fillRect(0, 0, w, h);

  // Regular annulated horn rings fading from base to tip
  const rings = 26;
  for (let i = 0; i < rings; i++) {
    const y = (i / rings) * h;
    const bandH = h / rings;
    const g = ctx.createLinearGradient(0, y, 0, y + bandH);
    if (variant === 'skull') {
      g.addColorStop(0, '#9E8D70');
      g.addColorStop(0.28, '#E6DBC5');
      g.addColorStop(0.65, '#CBBBA0');
      g.addColorStop(1, '#8D7C61');
    } else {
      g.addColorStop(0, '#090410');
      g.addColorStop(0.32, '#4C1D95');
      g.addColorStop(0.7, '#211138');
      g.addColorStop(1, '#08030E');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, y, w, bandH);
  }
  // Fine longitudinal grain
  for (let i = 0; i < 240; i++) {
    const x = rng() * w;
    ctx.strokeStyle = variant === 'skull' ? 'rgba(90,75,55,0.12)' : 'rgba(216,180,254,0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + (rng() - 0.5) * 6, h);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Tapered tube along a 3D CatmullRomCurve3 — essential for organic ribs, horns, claws & tail! */
function buildTaperedTube(
  curve: THREE.CatmullRomCurve3,
  segments: number,
  radiusAt: (t: number) => number,
  radialSegs = 12,
  ridgeAmp = 0,
  ridgeFreq = 18
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(segments, false);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const ridgeFade = Math.max(0, 1 - Math.pow(t, 1.35));
    const ridge = ridgeAmp > 0 ? Math.sin(t * Math.PI * 2 * ridgeFreq) * ridgeAmp * ridgeFade : 0;
    const r = Math.max(0.008, radiusAt(t) + ridge);

    for (let j = 0; j <= radialSegs; j++) {
      const v = (j / radialSegs) * Math.PI * 2;
      const sin = Math.sin(v);
      const cos = -Math.cos(v);
      const vx = p.x + r * (cos * N.x + sin * B.x);
      const vy = p.y + r * (cos * N.y + sin * B.y);
      const vz = p.z + r * (cos * N.z + sin * B.z);
      positions.push(vx, vy, vz);
      uvs.push(j / radialSegs, t);
    }
  }

  const row = radialSegs + 1;
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * row + j;
      const b = (i + 1) * row + j;
      const c = (i + 1) * row + (j + 1);
      const d = i * row + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Builds a curved dragon fang/claw geometry. */
function buildCurvedTooth(len: number, radius: number, curveZ = 0.08): THREE.BufferGeometry {
  const c = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, -len * 0.45, curveZ * 0.35),
    new THREE.Vector3(0, -len, curveZ),
  ]);
  return buildTaperedTube(c, 8, (t) => radius * Math.pow(1 - t, 0.92), 8);
}

/** Builds a custom sculpted bone plate using ExtrudeGeometry with bevels for crisp fossil facets. */
function buildExtrudedBone(
  pts: [number, number][],
  depth: number,
  bevelSize = 0.04,
  bevelThickness = 0.04
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize,
    bevelThickness,
    bevelSegments: 2,
    curveSegments: 6,
  });
  geo.center();
  return geo;
}

/**
 * Builds the complete museum-grade anatomical 3D Skull Dragon OR Obsidia Bull Dragon Boss.
 * Cranium, sutures, flared nasal spine, deep orbital sockets, zygomatic cheek spikes,
 * ringed sweeping curved horns, hinged mandible with descending angular spike,
 * cervical spine, arched thoracic ribcage + sternum, scapulae, pelvic girdle,
 * 4 clawed skeletal legs, massive bony bat-dragon wings, and articulated spiked caudal tail!
 */
export function buildDragon3dBoss(variant: Dragon3dVariant = 'skull'): Dragon3dRig {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackG = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackM = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackT = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  const boneTex = createBoneTextures(variant);
  trackT(boneTex.map);
  trackT(boneTex.bumpMap);
  trackT(boneTex.roughnessMap);
  if (boneTex.emissiveMap) trackT(boneTex.emissiveMap);

  const hornTex = trackT(createHornTexture(variant));

  const isSkull = variant === 'skull';

  // Primary museum bone or glossy volcanic obsidian material
  const boneMat = trackM(
    new THREE.MeshStandardMaterial({
      color: isSkull ? 0xe9dec8 : 0x221436,
      map: boneTex.map,
      bumpMap: boneTex.bumpMap,
      bumpScale: isSkull ? 0.045 : 0.06,
      roughnessMap: boneTex.roughnessMap,
      roughness: isSkull ? 0.78 : 0.34,
      metalness: isSkull ? 0.04 : 0.42,
      emissive: isSkull ? new THREE.Color(0x000000) : new THREE.Color(0x86198f),
      emissiveMap: boneTex.emissiveMap || undefined,
      emissiveIntensity: isSkull ? 0 : 1.15,
    })
  );

  // Slightly darker aged bone for sutures, deep ribs, inner joint sockets & underside
  const boneDarkMat = trackM(
    new THREE.MeshStandardMaterial({
      color: isSkull ? 0xb4a183 : 0x12091f,
      map: boneTex.map,
      bumpMap: boneTex.bumpMap,
      bumpScale: 0.04,
      roughness: isSkull ? 0.88 : 0.42,
      metalness: isSkull ? 0.03 : 0.5,
    })
  );

  // Cavity matte black inside nasal & orbital hollows
  const cavityMat = trackM(
    new THREE.MeshStandardMaterial({
      color: isSkull ? 0x140e0b : 0x050208,
      roughness: 0.98,
      metalness: 0,
    })
  );

  // Ringed horn material
  const hornMat = trackM(
    new THREE.MeshStandardMaterial({
      color: isSkull ? 0xd9cbb0 : 0x2a1444,
      map: hornTex,
      bumpMap: boneTex.bumpMap,
      bumpScale: isSkull ? 0.055 : 0.06,
      roughness: isSkull ? 0.72 : 0.3,
      metalness: isSkull ? 0.05 : 0.55,
      emissive: isSkull ? 0x000000 : 0x4c1d95,
      emissiveIntensity: isSkull ? 0 : 0.35,
    })
  );

  // Polished ivory fangs / claws
  const fangMat = trackM(
    new THREE.MeshStandardMaterial({
      color: isSkull ? 0xf3ecdc : 0xfde68a,
      roughness: isSkull ? 0.36 : 0.28,
      metalness: isSkull ? 0.06 : 0.22,
    })
  );

  // Spectral / volcanic glowing eyes & heart core
  const eyeColor = isSkull ? 0x38bdf8 : 0xf43f5e;
  const accentColor = isSkull ? 0x67e8f9 : 0xc026d3;
  const eyeMat = trackM(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: new THREE.Color(eyeColor),
      emissiveIntensity: 3.1,
      roughness: 0.1,
    })
  );

  // Subtle tattered spectral / volcanic wing membrane
  const membraneMat = trackM(
    new THREE.MeshStandardMaterial({
      color: isSkull ? 0x1e3a4c : 0x3b0764,
      emissive: new THREE.Color(isSkull ? 0x0c4a6e : 0x7e22ce),
      emissiveIntensity: isSkull ? 0.42 : 0.85,
      roughness: 0.65,
      metalness: 0.1,
      transparent: true,
      opacity: isSkull ? 0.32 : 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const addMesh = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    pos?: [number, number, number],
    rot?: [number, number, number],
    scale?: [number, number, number]
  ) => {
    const m = new THREE.Mesh(geo, mat);
    if (pos) m.position.set(pos[0], pos[1], pos[2]);
    if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    if (scale) m.scale.set(scale[0], scale[1], scale[2]);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // =========================================================================
  // 1. THORACIC SPINE + BARREL RIBCAGE + STERNUM + SCAPULAE + PELVIS
  // =========================================================================
  const spineGeo = trackG(new THREE.CylinderGeometry(0.32, 0.36, 0.44, 8));
  const spineProcGeo = trackG(new THREE.ConeGeometry(0.14, 0.78, 5));
  const transProcGeo = trackG(new THREE.BoxGeometry(0.75, 0.12, 0.18));

  const torsoCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.45, 2.2), // anterior thoracic (shoulder entry)
    new THREE.Vector3(0, 0.75, 0.9), // high thoracic arch
    new THREE.Vector3(0, 0.62, -0.55), // mid-back
    new THREE.Vector3(0, 0.25, -1.95), // lumbar slope
    new THREE.Vector3(0, 0.0, -3.1), // sacrum / pelvis
  ]);

  const numDorsal = 11;
  for (let i = 0; i < numDorsal; i++) {
    const t = i / (numDorsal - 1);
    const p = torsoCurve.getPointAt(t);
    const tan = torsoCurve.getTangentAt(t);
    const s = 0.85 + Math.sin(t * Math.PI) * 0.28;

    const vGroup = new THREE.Group();
    vGroup.position.copy(p);
    vGroup.lookAt(p.clone().add(tan));
    bodyGroup.add(vGroup);

    addMesh(vGroup, spineGeo, boneMat, [0, 0, 0], [Math.PI / 2, 0, 0], [s, 1, s]);
    addMesh(vGroup, spineProcGeo, boneDarkMat, [0, 0.46 * s, -0.05], [-0.42, 0, 0], [s * 0.75, 0.8 + (1 - Math.abs(t - 0.35)) * 0.75, s * 1.1]);
    addMesh(vGroup, transProcGeo, boneDarkMat, [0, 0.06, 0], [0, 0, 0], [s, 1, 1]);
  }

  // Sculpted thoracic ribcage (9 pairs of curved ribs arching into sternum keel!)
  const ribPairs = 9;
  for (let i = 0; i < ribPairs; i++) {
    const t = 0.04 + (i / (ribPairs - 1)) * 0.64;
    const anchor = torsoCurve.getPointAt(t);
    const widthScale = 1.05 + Math.sin((i / (ribPairs - 1)) * Math.PI) * 0.78;
    const depthScale = 1.1 + Math.sin((i / (ribPairs - 1)) * Math.PI) * 0.52;
    const isFloating = i >= ribPairs - 2;

    for (const side of [-1, 1]) {
      const ribPts = [
        new THREE.Vector3(side * 0.22, anchor.y - 0.04, anchor.z),
        new THREE.Vector3(side * (0.95 * widthScale), anchor.y - 0.18, anchor.z - 0.14),
        new THREE.Vector3(side * (1.28 * widthScale), anchor.y - 0.92 * depthScale, anchor.z - 0.06),
        new THREE.Vector3(
          side * (isFloating ? 0.95 * widthScale : 0.44 * widthScale),
          anchor.y - (isFloating ? 1.38 : 1.72 * depthScale),
          anchor.z + (isFloating ? 0.02 : 0.28)
        ),
        ...(isFloating
          ? []
          : [new THREE.Vector3(side * 0.1, anchor.y - 1.66 * depthScale, anchor.z + 0.36)]),
      ];
      const ribCurve = new THREE.CatmullRomCurve3(ribPts);
      const ribGeo = trackG(
        buildTaperedTube(ribCurve, 14, (rt) => 0.105 * (1 - rt * 0.32) * (isFloating ? 0.8 : 1), 8)
      );
      addMesh(bodyGroup, ribGeo, i % 2 === 0 ? boneMat : boneDarkMat);
    }
  }

  // Sculpted bladed sternum keel underneath the ribcage
  const sternumCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.78, 2.55),
    new THREE.Vector3(0, -1.52, 1.35),
    new THREE.Vector3(0, -1.48, 0.05),
    new THREE.Vector3(0, -1.08, -0.92),
  ]);
  const sternumGeo = trackG(buildTaperedTube(sternumCurve, 14, (t) => 0.18 + Math.sin(t * Math.PI) * 0.12, 8));
  addMesh(bodyGroup, sternumGeo, boneMat);

  // Inner glowing spectral soul core / volcanic Obsidia heart nestled inside the ribcage!
  const coreGeo = trackG(new THREE.OctahedronGeometry(0.56, 2));
  const coreMat = trackM(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: new THREE.Color(accentColor),
      emissiveIntensity: isSkull ? 1.85 : 3.2,
      roughness: 0.15,
      transparent: true,
      opacity: 0.88,
    })
  );
  const coreMesh = addMesh(bodyGroup, coreGeo, coreMat, [0, -0.45, 0.95]);

  // Obsidia variant gets armored volcanic dorsal plates hugging the chest & back
  if (!isSkull) {
    const plateGeo = trackG(buildExtrudedBone([[-0.9, -0.35], [0.9, -0.35], [1.25, 0.25], [0, 0.65], [-1.25, 0.25]], 0.24, 0.05, 0.05));
    for (let p = 0; p < 5; p++) {
      const z = 1.8 - p * 0.95;
      addMesh(bodyGroup, plateGeo, boneMat, [0, 0.82 - p * 0.12, z], [-0.45, 0, 0], [1.05 - p * 0.08, 1, 1.1]);
    }
  }

  // Broad winged shoulder scapulae
  const scapulaGeo = trackG(
    buildExtrudedBone(
      [
        [0, 0],
        [0.45, 0.25],
        [0.62, 1.25],
        [0.12, 1.55],
        [-0.36, 1.15],
        [-0.22, 0.3],
      ],
      0.16,
      0.04,
      0.04
    )
  );
  for (const side of [-1, 1]) {
    addMesh(
      bodyGroup,
      scapulaGeo,
      boneMat,
      [side * 1.15, 0.2, 1.85],
      [0.2, side * 0.42, side * -0.48],
      [1, 1.1, 1]
    );
  }

  // Pelvic girdle (ilium wings + ischial arches)
  const iliumGeo = trackG(
    buildExtrudedBone(
      [
        [-0.15, -0.35],
        [0.85, -0.55],
        [1.1, 0.15],
        [0.45, 0.68],
        [-0.35, 0.45],
      ],
      0.22,
      0.05,
      0.05
    )
  );
  for (const side of [-1, 1]) {
    addMesh(bodyGroup, iliumGeo, boneMat, [side * 0.58, 0.05, -2.75], [0.22, side * 1.15, side * -0.2], [side, 1, 1]);
  }
  addMesh(bodyGroup, trackG(new THREE.CylinderGeometry(0.24, 0.22, 1.5, 8)), boneDarkMat, [0, -0.22, -2.85], [0, 0, Math.PI / 2]);

  // =========================================================================
  // 2. ARTICULATED S-CURVED CERVICAL SPINE (NECK)
  // =========================================================================
  const neckGroup = new THREE.Group();
  neckGroup.position.set(0, 0.55, 2.25);
  bodyGroup.add(neckGroup);

  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.45, 0.85),
    new THREE.Vector3(0, 1.38, 1.48),
    new THREE.Vector3(0, 2.25, 2.02),
    new THREE.Vector3(0, 2.52, 2.82),
  ]);
  const numNeck = 8;
  for (let i = 0; i < numNeck; i++) {
    const t = i / (numNeck - 1);
    const p = neckCurve.getPointAt(t);
    const tan = neckCurve.getTangentAt(t);
    const ns = 0.82 - t * 0.2;
    const vG = new THREE.Group();
    vG.position.copy(p);
    vG.lookAt(p.clone().add(tan));
    neckGroup.add(vG);
    addMesh(vG, spineGeo, i % 2 === 0 ? boneMat : boneDarkMat, [0, 0, 0], [Math.PI / 2, 0, 0], [ns, 0.95, ns]);
    // Rear-swept dorsal cervical spikes
    addMesh(vG, spineProcGeo, boneDarkMat, [0, 0.42 * ns, -0.04], [-0.6, 0, 0], [ns * 0.68, 0.85, ns * 1.1]);
    // Lateral cervical ribs
    addMesh(vG, transProcGeo, boneDarkMat, [0, -0.05, 0], [0, 0.12, 0], [ns * 1.05, 0.85, 0.9]);
  }
  // Spinal marrow cord tube connecting neck vertebrae cleanly
  const cordGeo = trackG(buildTaperedTube(neckCurve, 18, (t) => 0.16 - t * 0.04, 8));
  addMesh(neckGroup, cordGeo, boneDarkMat);

  // =========================================================================
  // 3. MUSEUM-GRADE ANATOMICAL SKULL (FAITHFULLY MATCHING ALL 5 UPLOADED PHOTOS!)
  // =========================================================================
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 2.52, 3.05);
  neckGroup.add(headGroup);

  const eyeMeshes: THREE.Mesh[] = [];

  // 3A. Faceted Cranial Braincase Vault + Sagittal Forehead Dome (Top/3-4 photos)
  const craniumGeo = trackG(new THREE.DodecahedronGeometry(0.92, 1));
  // Subtle sculpting of cranium vertices to create elongated dragon skull dome & narrow temples
  {
    const pos = craniumGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);
      x *= 0.88;
      y *= 0.78;
      z *= 1.18;
      if (z > 0.25) {
        x *= 1 - (z - 0.25) * 0.28;
        y *= 1 - (z - 0.25) * 0.18;
      }
      if (y < -0.25) y *= 0.68; // flatter cranial base
      pos.setXYZ(i, x, y, z);
    }
    craniumGeo.computeVertexNormals();
  }
  addMesh(headGroup, craniumGeo, boneMat, [0, 0.24, -0.18]);

  // Distinct diamond dorsal forehead plate + sagittal Y-suture ridge (signature of front/top photo!)
  const browShieldGeo = trackG(
    buildExtrudedBone(
      [
        [0, 0.92],
        [0.44, 0.36],
        [0.24, -0.45],
        [0, -0.78],
        [-0.24, -0.45],
        [-0.44, 0.36],
      ],
      0.16,
      0.04,
      0.04
    )
  );
  addMesh(headGroup, browShieldGeo, boneMat, [0, 0.82, 0.12], [-1.32, 0, 0], [1.05, 1.0, 1.0]);

  // Dark cranial suture crease lines across top & forehead (matching photos!)
  const sutureCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.96, 0.18),
    new THREE.Vector3(-0.34, 0.84, 0.45),
    new THREE.Vector3(-0.48, 0.68, 0.78),
  ]);
  const sutureCurveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.96, 0.18),
    new THREE.Vector3(0.34, 0.84, 0.45),
    new THREE.Vector3(0.48, 0.68, 0.78),
  ]);
  const sutureMid = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.98, -0.25),
    new THREE.Vector3(0, 0.96, 0.22),
    new THREE.Vector3(0, 0.76, 0.82),
  ]);
  addMesh(headGroup, trackG(buildTaperedTube(sutureCurveL, 8, () => 0.024, 5)), boneDarkMat);
  addMesh(headGroup, trackG(buildTaperedTube(sutureCurveR, 8, () => 0.024, 5)), boneDarkMat);
  addMesh(headGroup, trackG(buildTaperedTube(sutureMid, 8, () => 0.022, 5)), boneDarkMat);

  // Occipital rear rim & dark hollow Foramen Magnum neck socket (top/rear photo!)
  addMesh(headGroup, trackG(new THREE.TorusGeometry(0.42, 0.13, 8, 12)), boneMat, [0, 0.08, -1.04], [0.22, 0, 0]);
  addMesh(headGroup, trackG(new THREE.CircleGeometry(0.33, 10)), cavityMat, [0, 0.08, -1.05], [0.22, Math.PI, 0]);

  // 3B. Iconic Paired Horn Socket Collars & Sweeping Ringed Lyre Horns (MATCHING ALL 5 PHOTOS!)
  for (const side of [-1, 1]) {
    // Cylindrical collar boss jutting out laterally from upper cranium (top view!)
    addMesh(
      headGroup,
      trackG(new THREE.CylinderGeometry(0.29, 0.36, 0.48, 10)),
      boneMat,
      [side * 0.66, 0.56, -0.24],
      [-0.38, 0, side * -1.08]
    );
    // Collar ridge lip
    addMesh(
      headGroup,
      trackG(new THREE.TorusGeometry(0.29, 0.055, 7, 12)),
      boneDarkMat,
      [side * 0.84, 0.62, -0.34],
      [-0.38, side * 0.42, side * 0.55]
    );

    // Sweeping S-curved ringed horn matching Front, Top, Side, and 3/4 reference views!
    const hornCurve = isSkull
      ? new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.78, 0.62, -0.32),
          new THREE.Vector3(side * 1.48, 0.92, -0.78),
          new THREE.Vector3(side * 1.98, 1.56, -1.22),
          new THREE.Vector3(side * 1.92, 2.38, -1.55),
          new THREE.Vector3(side * 1.58, 3.06, -1.68),
          new THREE.Vector3(side * 1.72, 3.68, -1.86),
        ])
      : new THREE.CatmullRomCurve3([
          // Obsidia Bull Dragon: massive sweeping forward-curled obsidian bull horns!
          new THREE.Vector3(side * 0.72, 0.62, -0.18),
          new THREE.Vector3(side * 1.65, 0.98, -0.32),
          new THREE.Vector3(side * 2.22, 1.68, 0.25),
          new THREE.Vector3(side * 1.95, 2.55, 0.98),
          new THREE.Vector3(side * 1.25, 3.12, 1.55),
        ]);

    // Continuous tapered ribbed horn core with baked-in geometric ring undulations!
    const hornGeo = trackG(
      buildTaperedTube(
        hornCurve,
        42,
        (t) => (isSkull ? 0.295 : 0.34) * Math.pow(1 - t, 0.88) + 0.015,
        14,
        isSkull ? 0.032 : 0.028,
        17
      )
    );
    addMesh(headGroup, hornGeo, hornMat);
  }

  // 3C. Tapered Snout Bridge + Pointed Forward Nasal Crest Spine (signature 3/4 & side profile!)
  const snoutGeo = trackG(
    buildExtrudedBone(
      [
        [-0.58, 0.0],
        [0.58, 0.0],
        [0.36, 0.65],
        [0.14, 1.58],
        [0, 1.82],
        [-0.14, 1.58],
        [-0.36, 0.65],
      ],
      0.56,
      0.06,
      0.06
    )
  );
  addMesh(headGroup, snoutGeo, boneMat, [0, 0.14, 1.18], [Math.PI / 2 - 0.14, 0, 0], [0.95, 1.05, 0.96]);

  // Distinct overhanging arrowhead nasal horn crest pointing straight forward over nostrils!
  const nasalSpineGeo = trackG(
    buildExtrudedBone(
      [
        [0, 0.65],
        [0.24, -0.35],
        [0, -0.62],
        [-0.24, -0.35],
      ],
      0.16,
      0.03,
      0.03
    )
  );
  addMesh(headGroup, nasalSpineGeo, boneMat, [0, 0.56, 1.72], [Math.PI / 2 - 0.18, 0, 0], [1.0, 1.38, 0.92]);

  // Dark hollowed front heart-shaped nasal aperture (visible in front photo!)
  addMesh(headGroup, trackG(new THREE.SphereGeometry(0.24, 10, 8)), cavityMat, [0, 0.16, 1.98], [0, 0, 0], [1.0, 0.85, 0.65]);
  // Central nasal septum bone divider inside nostril
  addMesh(headGroup, trackG(new THREE.BoxGeometry(0.06, 0.32, 0.22)), boneMat, [0, 0.17, 2.02]);

  // 3D. Deep Hollowed Eye Sockets, Armored Brow Plates, Cheek Arches & Glowing Eyes!
  for (const side of [-1, 1]) {
    // Deep recessed orbital cavity backing
    addMesh(headGroup, trackG(new THREE.SphereGeometry(0.32, 12, 10)), cavityMat, [side * 0.48, 0.24, 0.46], [0, side * 0.35, 0], [0.85, 0.78, 1.05]);

    // Eerie glowing spectral / volcanic eye recessed inside the socket
    const eyeOrb = addMesh(
      headGroup,
      trackG(new THREE.SphereGeometry(0.14, 12, 10)),
      eyeMat,
      [side * 0.58, 0.25, 0.58],
      [0, 0, 0],
      [0.85, 0.72, 1.15]
    );
    eyeMeshes.push(eyeOrb);

    // Overhanging armored supraorbital brow ridge framing socket sharply
    const browGeo = trackG(
      buildExtrudedBone(
        [
          [-0.1, -0.05],
          [0.52, -0.14],
          [0.62, 0.16],
          [0.05, 0.28],
          [-0.36, 0.1],
        ],
        0.18,
        0.04,
        0.04
      )
    );
    addMesh(
      headGroup,
      browGeo,
      boneMat,
      [side * 0.64, 0.54, 0.45],
      [0.14, side * 0.72, side * -0.16],
      [1.0, 0.92, 0.9]
    );

    // Side snout lateral openings (nostril hole + antorbital fenestra matching side/3-4 photos!)
    addMesh(headGroup, trackG(new THREE.SphereGeometry(0.1, 8, 8)), cavityMat, [side * 0.34, 0.18, 1.56], [0, side * 0.3, 0], [0.55, 0.88, 1.05]);
    addMesh(headGroup, trackG(new THREE.SphereGeometry(0.14, 8, 8)), cavityMat, [side * 0.44, 0.18, 1.12], [0, side * 0.28, 0], [0.55, 0.78, 1.18]);

    // Pronounced zygomatic cheek arch flaring back to a sharp temporal spike!
    const cheekCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.54, 0.0, 0.96),
      new THREE.Vector3(side * 0.84, 0.06, 0.26),
      new THREE.Vector3(side * 0.92, 0.14, -0.32),
      new THREE.Vector3(side * 0.82, 0.08, -0.92),
    ]);
    addMesh(headGroup, trackG(buildTaperedTube(cheekCurve, 12, (t) => 0.14 - t * 0.055, 7)), boneMat);
    // Secondary flaring temporal spike right below ear hollow (matches side profile photo!)
    addMesh(
      headGroup,
      trackG(new THREE.ConeGeometry(0.12, 0.62, 5)),
      boneMat,
      [side * 0.76, -0.08, -0.94],
      [-1.78, side * 0.26, 0]
    );
    // Lower postorbital pillar connecting brow down to cheekbone
    addMesh(
      headGroup,
      trackG(new THREE.CylinderGeometry(0.08, 0.1, 0.44, 7)),
      boneMat,
      [side * 0.74, 0.28, 0.14],
      [0.24, 0, side * 0.26]
    );

    // Upper jaw tooth ridge (maxilla rim)
    const rimCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.22, -0.1, 2.08),
      new THREE.Vector3(side * 0.44, -0.14, 1.48),
      new THREE.Vector3(side * 0.56, -0.12, 0.75),
      new THREE.Vector3(side * 0.62, -0.06, 0.1),
    ]);
    addMesh(headGroup, trackG(buildTaperedTube(rimCurve, 12, (t) => 0.11 + t * 0.03, 7)), boneMat);

    // Signature interlocking upper teeth row (massive overhanging anterior canine!)
    const upperTeeth = [
      { z: 1.98, x: 0.17, len: 0.3, r: 0.055 },
      { z: 1.78, x: 0.32, len: 0.46, r: 0.085 }, // main huge dragon canine!
      { z: 1.54, x: 0.4, len: 0.26, r: 0.05 },
      { z: 1.32, x: 0.45, len: 0.24, r: 0.048 },
      { z: 1.1, x: 0.48, len: 0.21, r: 0.044 },
      { z: 0.88, x: 0.52, len: 0.19, r: 0.04 },
      { z: 0.66, x: 0.55, len: 0.16, r: 0.036 },
      { z: 0.44, x: 0.57, len: 0.14, r: 0.032 },
    ];
    for (const ft of upperTeeth) {
      addMesh(headGroup, trackG(buildCurvedTooth(ft.len, ft.r, -0.08)), fangMat, [side * ft.x, -0.16, ft.z]);
    }
  }

  // 3E. Articulated Hinged Lower Mandible + Descending Angular Spike (side profile signature!)
  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, -0.22, -0.28);
  jawPivot.rotation.x = 0.24; // fierce snarling idle gape
  headGroup.add(jawPivot);

  for (const side of [-1, 1]) {
    const jawCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.64, -0.08, 0.04), // jaw hinge
      new THREE.Vector3(side * 0.56, -0.44, 0.55), // ascending coronoid bend
      new THREE.Vector3(side * 0.42, -0.5, 1.38), // mid dentary
      new THREE.Vector3(side * 0.16, -0.42, 2.08), // chin symphysis
      new THREE.Vector3(0, -0.4, 2.18),
    ]);
    addMesh(jawPivot, trackG(buildTaperedTube(jawCurve, 14, (t) => 0.14 + Math.sin(t * Math.PI) * 0.055, 8)), boneMat);

    // Tall coronoid strut + rear **descending angular mandible spike** (matches image_d7d499b8.png!)
    addMesh(
      jawPivot,
      trackG(new THREE.BoxGeometry(0.12, 0.52, 0.36)),
      boneMat,
      [side * 0.6, -0.1, 0.16],
      [-0.3, 0, side * 0.12]
    );
    addMesh(
      jawPivot,
      trackG(new THREE.ConeGeometry(0.12, 0.68, 5)),
      boneMat,
      [side * 0.62, -0.58, -0.05],
      [2.85, 0, side * -0.15] // flaring downward-backward fang spike!
    );

    // Lower jaw teeth pointing upward to interlock with upper fangs!
    const lowerTeeth = [
      { z: 1.98, x: 0.15, len: 0.26, r: 0.05 },
      { z: 1.76, x: 0.26, len: 0.32, r: 0.062 },
      { z: 1.5, x: 0.36, len: 0.22, r: 0.044 },
      { z: 1.24, x: 0.42, len: 0.2, r: 0.042 },
      { z: 0.98, x: 0.47, len: 0.18, r: 0.038 },
      { z: 0.72, x: 0.51, len: 0.16, r: 0.034 },
    ];
    for (const ft of lowerTeeth) {
      addMesh(
        jawPivot,
        trackG(buildCurvedTooth(ft.len, ft.r, -0.06)),
        fangMat,
        [side * ft.x, -0.34, ft.z],
        [Math.PI, 0, 0]
      );
    }
  }
  // Sharp angular chin keel at tip of mandible
  addMesh(jawPivot, trackG(new THREE.ConeGeometry(0.18, 0.45, 5)), boneMat, [0, -0.55, 2.02], [2.45, 0, 0]);

  // 3F. Charging Plasma Orb & Multi-Layer 3D Energy Beam Attack (anchored to mouth!)
  const chargeOrb = addMesh(
    headGroup,
    trackG(new THREE.SphereGeometry(0.32, 16, 14)),
    trackM(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: new THREE.Color(accentColor),
        emissiveIntensity: 4.5,
        transparent: true,
        opacity: 0,
      })
    ),
    [0, -0.15, 2.15]
  );

  const beamGroup = new THREE.Group();
  beamGroup.position.set(0, -0.15, 2.15);
  beamGroup.visible = false;
  headGroup.add(beamGroup);

  const beamLen = 22;
  const beamOuterGeo = trackG(new THREE.CylinderGeometry(0.68, 0.42, beamLen, 16, 1, true));
  beamOuterGeo.rotateX(Math.PI / 2);
  beamOuterGeo.translate(0, 0, beamLen / 2);
  const beamOuter = addMesh(
    beamGroup,
    beamOuterGeo,
    trackM(
      new THREE.MeshBasicMaterial({
        color: accentColor,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );

  const beamInnerGeo = trackG(new THREE.CylinderGeometry(0.32, 0.2, beamLen, 12, 1, true));
  beamInnerGeo.rotateX(Math.PI / 2);
  beamInnerGeo.translate(0, 0, beamLen / 2);
  const beamInner = addMesh(
    beamGroup,
    beamInnerGeo,
    trackM(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.94,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );

  const beamRings: THREE.Mesh[] = [];
  const ringGeo = trackG(new THREE.TorusGeometry(0.92, 0.08, 8, 20));
  const ringMat = trackM(
    new THREE.MeshBasicMaterial({
      color: eyeColor,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  for (let r = 0; r < 6; r++) {
    const rm = addMesh(beamGroup, ringGeo, ringMat, [0, 0, 1.5 + r * 3.1]);
    beamRings.push(rm);
  }

  // =========================================================================
  // 4. COLOSSAL BONY BAT-DRAGON WINGS (WITH SPECTRAL TATTERED MEMBRANES)
  // =========================================================================
  const buildWing = (side: -1 | 1): THREE.Group => {
    const wG = new THREE.Group();
    wG.position.set(side * 1.12, 0.82, 1.55);
    bodyGroup.add(wG);

    // Shoulder ball socket
    addMesh(wG, trackG(new THREE.SphereGeometry(0.28, 10, 8)), boneDarkMat);

    // Wing Humerus (upper arm angling up & back)
    const elbow = new THREE.Vector3(side * 1.95, 1.65, -0.45);
    const humerusCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), elbow]);
    addMesh(wG, trackG(buildTaperedTube(humerusCurve, 10, (t) => 0.19 - t * 0.04, 8)), boneMat);
    addMesh(wG, trackG(new THREE.SphereGeometry(0.2, 8, 8)), boneDarkMat, [elbow.x, elbow.y, elbow.z]);

    // Forearm (Radius/Ulna rising sharply forward-upward to wrist knuckle)
    const wrist = new THREE.Vector3(side * 3.45, 3.35, 0.35);
    const forearmCurve = new THREE.CatmullRomCurve3([
      elbow,
      new THREE.Vector3(side * 2.68, 2.58, 0.02),
      wrist,
    ]);
    addMesh(wG, trackG(buildTaperedTube(forearmCurve, 12, (t) => 0.16 - t * 0.03, 8)), boneMat);

    // Iconic wing-thumb razor claw projecting forward from wrist
    const thumbCurve = new THREE.CatmullRomCurve3([
      wrist,
      new THREE.Vector3(side * 3.62, 3.92, 0.92),
      new THREE.Vector3(side * 3.48, 4.35, 1.45),
    ]);
    addMesh(wG, trackG(buildTaperedTube(thumbCurve, 10, (t) => 0.095 * (1 - t * 0.85), 7)), fangMat);

    // 4 elongated radiating curved finger bones fanning backward & outward
    const fingerTips = [
      new THREE.Vector3(side * 7.15, 4.15, -0.65),
      new THREE.Vector3(side * 7.55, 2.15, -1.78),
      new THREE.Vector3(side * 5.85, 0.38, -2.52),
      new THREE.Vector3(side * 3.55, -0.82, -2.65),
    ];

    const fingerMids = [
      new THREE.Vector3(side * 5.5, 3.98, -0.05),
      new THREE.Vector3(side * 5.65, 2.95, -0.78),
      new THREE.Vector3(side * 4.78, 1.88, -1.25),
      new THREE.Vector3(side * 3.55, 1.02, -1.28),
    ];

    const bonePolys: THREE.Vector3[][] = [];
    for (let f = 0; f < fingerTips.length; f++) {
      const fCurve = new THREE.CatmullRomCurve3([wrist, fingerMids[f], fingerTips[f]]);
      addMesh(wG, trackG(buildTaperedTube(fCurve, 14, (t) => 0.095 * (1 - t * 0.68), 7)), boneMat);
      bonePolys.push([wrist.clone(), fingerMids[f].clone(), fingerTips[f].clone()]);
    }

    // Translucent tattered spectral/volcanic membrane panels between wing finger bones
    const addWeb = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3) => {
      const g = new THREE.BufferGeometry();
      const verts = new Float32Array([
        a.x, a.y, a.z,
        b.x, b.y, b.z,
        c.x, c.y, c.z,
        a.x, a.y, a.z,
        c.x, c.y, c.z,
        d.x, d.y, d.z,
      ]);
      g.setAttribute('position', new THREE.BufferAttribute(verts, 3));
      g.computeVertexNormals();
      trackG(g);
      addMesh(wG, g, membraneMat);
    };
    for (let f = 0; f < bonePolys.length - 1; f++) {
      const p1 = bonePolys[f];
      const p2 = bonePolys[f + 1];
      addWeb(p1[0], p1[1], p2[1], p2[0]);
      // Slightly scalloped midpoint notch for classic tattered dragon wing silhouette
      const scallop = p1[2].clone().lerp(p2[2], 0.5).lerp(wrist, 0.2);
      addWeb(p1[1], p1[2], scallop, p2[1]);
      addWeb(p2[1], scallop, p2[2], p2[1]);
    }
    // Inner trailing membrane linking last finger down toward flank/elbow
    addWeb(wrist, fingerMids[3], fingerTips[3], elbow);

    return wG;
  };
  const leftWing = buildWing(-1);
  const rightWing = buildWing(1);

  // =========================================================================
  // 5. FOUR MULTI-SEGMENT CLAWED SKELETAL LEGS
  // =========================================================================
  const buildLeg = (side: -1 | 1, isFront: boolean): THREE.Group => {
    const lG = new THREE.Group();
    lG.position.set(side * (isFront ? 1.15 : 1.02), isFront ? -0.32 : -0.18, isFront ? 1.78 : -2.68);
    bodyGroup.add(lG);

    addMesh(lG, trackG(new THREE.SphereGeometry(0.24, 9, 8)), boneDarkMat);

    // Upper limb (humerus / femur)
    const knee = isFront
      ? new THREE.Vector3(side * 0.42, -1.05, -0.45)
      : new THREE.Vector3(side * 0.45, -1.02, 0.62);
    const upperCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), knee]);
    addMesh(lG, trackG(buildTaperedTube(upperCurve, 8, (t) => 0.16 - t * 0.03, 7)), boneMat);
    addMesh(lG, trackG(new THREE.SphereGeometry(0.18, 8, 8)), boneDarkMat, [knee.x, knee.y, knee.z]);

    // Lower limb (radius-ulna / tibia-fibula)
    const ankle = isFront
      ? new THREE.Vector3(side * 0.25, -2.28, 0.12)
      : new THREE.Vector3(side * 0.34, -2.35, -0.32);
    const lowerCurve = new THREE.CatmullRomCurve3([knee, ankle]);
    addMesh(lG, trackG(buildTaperedTube(lowerCurve, 8, (t) => 0.125 - t * 0.025, 7)), boneMat);
    addMesh(lG, trackG(new THREE.SphereGeometry(0.14, 8, 8)), boneDarkMat, [ankle.x, ankle.y, ankle.z]);

    // 3 splayed clawed phalanges ending in curved talons
    for (const toeIdx of [-1, 0, 1]) {
      const toeCurve = new THREE.CatmullRomCurve3([
        ankle,
        new THREE.Vector3(ankle.x + toeIdx * 0.24, ankle.y - 0.18, ankle.z + 0.46),
        new THREE.Vector3(ankle.x + toeIdx * 0.34, ankle.y - 0.48, ankle.z + 0.85),
      ]);
      addMesh(lG, trackG(buildTaperedTube(toeCurve, 8, (t) => 0.085 * (1 - t * 0.85), 6)), fangMat);
    }

    return lG;
  };
  const frontLeftLeg = buildLeg(-1, true);
  const frontRightLeg = buildLeg(1, true);
  const backLeftLeg = buildLeg(-1, false);
  const backRightLeg = buildLeg(1, false);

  // =========================================================================
  // 6. LONG ARTICULATED SPIKED CAUDAL TAIL (HIERARCHICAL WAVE CHAIN)
  // =========================================================================
  const tailChain: THREE.Group[] = [];
  let tailParent: THREE.Object3D = bodyGroup;
  const numTail = 13;
  for (let i = 0; i < numTail; i++) {
    const t = i / (numTail - 1);
    const seg = new THREE.Group();
    if (i === 0) seg.position.set(0, -0.02, -3.15);
    else seg.position.set(0, -0.02, -0.62 * (1 - (i - 1) * 0.03));
    tailParent.add(seg);
    tailChain.push(seg);

    const r = Math.max(0.06, 0.29 * (1 - t * 0.78));
    addMesh(seg, trackG(new THREE.CylinderGeometry(r * 0.86, r, 0.56, 7)), i % 2 === 0 ? boneMat : boneDarkMat, [0, 0, -0.26], [Math.PI / 2, 0, 0]);
    if (i < numTail - 1) {
      addMesh(seg, trackG(new THREE.ConeGeometry(r * 0.48, 0.48 * (1 - t * 0.45), 4)), boneDarkMat, [0, r + 0.14, -0.24], [-0.55, 0, 0]);
    } else {
      // Iconic diamond bone spear tip at tail end!
      const tipGeo = trackG(
        buildExtrudedBone(
          [
            [0, 0.95],
            [0.34, 0.2],
            [0, -0.25],
            [-0.34, 0.2],
          ],
          0.09,
          0.02,
          0.02
        )
      );
      addMesh(seg, tipGeo, boneMat, [0, 0, -0.52], [-Math.PI / 2, 0, 0]);
    }
    tailParent = seg;
  }

  // Slight dramatic 3/4 default stance facing toward the player/left battle side!
  root.scale.setScalar(0.84);

  return {
    root,
    bodyGroup,
    neckGroup,
    headGroup,
    jawPivot,
    leftWing,
    rightWing,
    frontLeftLeg,
    frontRightLeg,
    backLeftLeg,
    backRightLeg,
    tailChain,
    eyeMeshes,
    coreMesh,
    chargeOrb,
    beamGroup,
    beamOuter,
    beamInner,
    beamRings,
    materials,
    textures,
    geometries,
    variant,
  };
}

/** Smoothly animates the 3D dragon every frame (idle breath, wing flap, roar, beam attack, hurt recoil). */
export function updateDragon3dRig(
  rig: Dragon3dRig,
  t: number,
  opts: {
    attacking?: boolean;
    beamProgress?: number; // 0..1 while firing beam
    hurtAmount?: number; // 0..1 flash/recoil
    roaring?: boolean;
  } = {}
) {
  const { attacking = false, beamProgress = 0, hurtAmount = 0, roaring = false } = opts;

  const hover = Math.sin(t * 2.1) * 0.28;
  rig.bodyGroup.position.y = hover + hurtAmount * 0.16;
  rig.bodyGroup.rotation.z = Math.sin(t * 1.1) * 0.035;
  rig.bodyGroup.rotation.x = Math.sin(t * 1.7) * 0.03 - hurtAmount * 0.18;

  // Dramatic slow heavy dragon wing flaps
  const flap = Math.sin(t * (attacking ? 4.4 : 2.2)) * 0.42 + (attacking ? 0.22 : 0.06);
  rig.leftWing.rotation.z = -flap;
  rig.rightWing.rotation.z = flap;
  rig.leftWing.rotation.y = Math.cos(t * 2.2) * 0.1 + 0.12;
  rig.rightWing.rotation.y = -Math.cos(t * 2.2) * 0.1 - 0.12;

  // Neck + skull tracking & roaring snap
  const neckLift = attacking ? -0.18 + beamProgress * 0.22 : Math.sin(t * 1.9) * 0.08;
  rig.neckGroup.rotation.x = neckLift - hurtAmount * 0.24;
  rig.neckGroup.rotation.y = Math.sin(t * 0.85) * 0.14;

  rig.headGroup.rotation.x = attacking ? 0.16 - beamProgress * 0.18 : Math.sin(t * 2.1 + 0.6) * 0.07;
  rig.headGroup.rotation.z = Math.sin(t * 1.3) * 0.05;

  // Jaw snaps wide open during roar or beam blast!
  const targetJaw =
    attacking && beamProgress > 0.08
      ? 0.72
      : roaring
      ? 0.56 + Math.sin(t * 24) * 0.06
      : 0.22 + Math.sin(t * 1.9) * 0.07;
  rig.jawPivot.rotation.x = targetJaw;

  // Suspended skeletal legs dangle with gentle breathing sway
  const legSway = Math.sin(t * 2.1 - 0.6) * 0.12;
  rig.frontLeftLeg.rotation.x = legSway;
  rig.frontRightLeg.rotation.x = -legSway * 0.7;
  rig.backLeftLeg.rotation.x = legSway * 0.85;
  rig.backRightLeg.rotation.x = -legSway * 0.6;

  // Sinusoidal sweeping caudal tail wave
  rig.tailChain.forEach((seg, i) => {
    seg.rotation.y = Math.sin(t * 2.4 - i * 0.36) * (0.08 + i * 0.008);
    seg.rotation.x = Math.cos(t * 1.8 - i * 0.28) * 0.04;
  });

  // Pulsing heart core & eyes
  const pulse = 1 + Math.sin(t * (attacking ? 18 : 4.2)) * 0.16;
  rig.coreMesh.rotation.y = t * 1.4;
  rig.coreMesh.rotation.x = t * 0.9;
  rig.coreMesh.scale.setScalar(pulse * (attacking ? 1.32 : 1));

  // Beam charge orb & multi-layer 3D energy beam animation!
  const chargeMat = rig.chargeOrb.material as THREE.MeshStandardMaterial;
  if (attacking && beamProgress > 0 && beamProgress < 1) {
    if (beamProgress < 0.32) {
      const cp = beamProgress / 0.32;
      rig.chargeOrb.scale.setScalar(0.35 + cp * 2.6 + Math.sin(t * 48) * 0.2);
      chargeMat.opacity = cp * 0.95;
      rig.beamGroup.visible = false;
    } else {
      const fp = (beamProgress - 0.32) / 0.68;
      const fade = fp > 0.78 ? (1 - fp) / 0.22 : 1;
      rig.chargeOrb.scale.setScalar(2.9 + Math.sin(t * 60) * 0.35);
      chargeMat.opacity = fade;
      rig.beamGroup.visible = true;
      const thick = (0.85 + Math.sin(t * 58) * 0.18) * fade;
      rig.beamOuter.scale.set(thick * 1.4, thick * 1.4, 1);
      rig.beamInner.scale.set(thick * 1.1, thick * 1.1, 1);
      rig.beamRings.forEach((rm, idx) => {
        const zOff = ((t * 24 + idx * 3.1) % 18.6) + 1.1;
        rm.position.z = zOff;
        rm.scale.setScalar((0.72 + (zOff / 20) * 0.85) * fade);
      });
    }
  } else {
    chargeMat.opacity = 0;
    rig.beamGroup.visible = false;
  }
}

export function disposeDragon3dRig(rig: Dragon3dRig) {
  for (const g of rig.geometries) g.dispose();
  for (const m of rig.materials) m.dispose();
  for (const t of rig.textures) t.dispose();
}
