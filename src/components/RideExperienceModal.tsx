import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { SeasonId } from '../utils/season';

export type ExperienceRideId =
  | 'coaster'
  | 'snow-world'
  | 'pirate-ship'
  | 'drop-tower'
  | 'ferris-wheel';

interface RideExperienceModalProps {
  rideId: ExperienceRideId | null;
  season: SeasonId;
  onSelectRide: (rideId: ExperienceRideId) => void;
  onClose: () => void;
  onBookPasses: () => void;
}

interface RideMeta {
  id: ExperienceRideId;
  name: string;
  shortName: string;
  icon: string;
  tagline: string;
  primaryActionLabel: string;
  primaryActionActiveLabel: string;
}

const RIDE_LIST: RideMeta[] = [
  {
    id: 'coaster',
    name: 'Skyline Coaster POV',
    shortName: 'Coaster',
    icon: 'roller_skating',
    tagline: 'Front-seat twilight POV with banked curves & airtime drops.',
    primaryActionLabel: 'Turbo Boost (1.8×)',
    primaryActionActiveLabel: 'Normal Speed (1×)',
  },
  {
    id: 'snow-world',
    name: 'Snow World (-5°C)',
    shortName: 'Snow World',
    icon: 'ac_unit',
    tagline: 'Explore frosted pines, glowing ice arches & indoor snowfall.',
    primaryActionLabel: 'Trigger Blizzard',
    primaryActionActiveLabel: 'Gentle Snowfall',
  },
  {
    id: 'pirate-ship',
    name: '40-Seat Pirate Ship',
    shortName: 'Pirate Ship',
    icon: 'sailing',
    tagline: 'Feel the 72° swinging galleon arc over the illuminated plaza.',
    primaryActionLabel: 'Max Thrill Swing',
    primaryActionActiveLabel: 'Calm Swing',
  },
  {
    id: 'drop-tower',
    name: '23m Drop Tower',
    shortName: 'Drop Tower',
    icon: 'vertical_align_bottom',
    tagline: 'Winch up 23 meters, hold at the peak, then plunge in free-fall.',
    primaryActionLabel: 'Launch Drop Now',
    primaryActionActiveLabel: 'Dropping...',
  },
  {
    id: 'ferris-wheel',
    name: '50m Giant Ferris Wheel',
    shortName: 'Ferris Wheel',
    icon: 'attractions',
    tagline: 'Panoramic glass gondola rising 50m above BYB Metro, Bayambang.',
    primaryActionLabel: 'Pause at Peak View',
    primaryActionActiveLabel: 'Resume Rotation',
  },
];

function createSoftParticleTexture(colorRgba: string): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.4, colorRgba);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

function createTwilightSkyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, '#020917');
    grad.addColorStop(0.32, '#061836');
    grad.addColorStop(0.47, '#123363');
    grad.addColorStop(0.51, '#5c3834');
    grad.addColorStop(0.54, '#b8683a');
    grad.addColorStop(0.58, '#0b1c36');
    grad.addColorStop(1.0, '#030d1d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildMonotonicCoasterCurve(): THREE.CatmullRomCurve3 {
  // Monotonic angle around the park perimeter -> mathematically impossible to self-intersect
  const specs: [number, number, number][] = [
    // [angleDeg, radius, heightY]
    [0, 52, 4.5],     // Station launch
    [22, 54, 9.5],    // Lift hill climb
    [45, 56, 21.0],   // Upper lift hill
    [68, 52, 31.0],   // 50m-scale summit crest
    [92, 46, 17.0],   // Steep first drop
    [116, 48, 5.5],   // Bottom valley high-speed pullout
    [142, 56, 19.5],  // Camelback airtime hill peak
    [168, 54, 7.0],   // Valley entry
    [194, 44, 15.5],  // High banked sweeping turn
    [220, 42, 11.0],  // Mid-turn glide
    [246, 52, 6.0],   // Sweeping valley
    [272, 56, 14.5],  // Bunny hop 1
    [298, 52, 6.5],   // Bunny hop valley
    [324, 50, 10.5],  // Final crest
    [344, 51, 5.2],   // Brake run approach
  ];

  const pts = specs.map(([deg, r, y]) => {
    const rad = THREE.MathUtils.degToRad(deg);
    return new THREE.Vector3(Math.cos(rad) * r, y, Math.sin(rad) * r);
  });

  return new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.45);
}

function computeBankedFrames(curve: THREE.CatmullRomCurve3, segments: number) {
  const positions: THREE.Vector3[] = [];
  const tangents: THREE.Vector3[] = [];
  const rights: THREE.Vector3[] = [];
  const ups: THREE.Vector3[] = [];
  const worldUp = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    positions.push(curve.getPointAt(t));
    tangents.push(curve.getTangentAt(t).normalize());
  }

  for (let i = 0; i <= segments; i++) {
    const tan = tangents[i];
    const prevTan = tangents[(i - 2 + segments) % segments];
    const nextTan = tangents[(i + 2) % segments];

    const baseRight = new THREE.Vector3().crossVectors(tan, worldUp);
    if (baseRight.lengthSq() < 0.0001) {
      baseRight.set(1, 0, 0);
    } else {
      baseRight.normalize();
    }
    const baseUp = new THREE.Vector3().crossVectors(baseRight, tan).normalize();

    const deltaTan = new THREE.Vector3().subVectors(nextTan, prevTan);
    const lateral = deltaTan.dot(baseRight);
    const bankAngle = THREE.MathUtils.clamp(-lateral * 3.4, -0.48, 0.48);

    const bankQuat = new THREE.Quaternion().setFromAxisAngle(tan, bankAngle);
    rights.push(baseRight.clone().applyQuaternion(bankQuat).normalize());
    ups.push(baseUp.clone().applyQuaternion(bankQuat).normalize());
  }

  return { positions, tangents, rights, ups };
}

function buildMiniFerrisLandmark(): { group: THREE.Group; wheel: THREE.Group } {
  const group = new THREE.Group();
  const wheel = new THREE.Group();
  const radius = 17;

  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xe6f0ff,
    metalness: 0.7,
    roughness: 0.25,
    emissive: 0x204b85,
    emissiveIntensity: 0.5,
  });
  const goldMat = new THREE.MeshBasicMaterial({ color: 0xf3a257 });
  const spokeMat = new THREE.MeshStandardMaterial({
    color: 0x81a9dd,
    metalness: 0.65,
    roughness: 0.3,
  });

  const rimGeo = new THREE.TorusGeometry(radius, 0.26, 8, 40);
  const frontRim = new THREE.Mesh(rimGeo, rimMat);
  frontRim.position.z = 1.4;
  const backRim = new THREE.Mesh(rimGeo, rimMat);
  backRim.position.z = -1.4;
  wheel.add(frontRim, backRim);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.62, 0.14, 8, 32), goldMat);
  wheel.add(innerRing);

  const spokeGeo = new THREE.CylinderGeometry(0.08, 0.08, radius * 2, 6);
  const cabGeo = new THREE.BoxGeometry(1.15, 1.35, 1.9);
  const cabMat = new THREE.MeshStandardMaterial({
    color: 0xffdcc1,
    emissive: 0xf3a257,
    emissiveIntensity: 0.85,
  });

  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const spoke = new THREE.Mesh(spokeGeo, spokeMat);
    spoke.rotation.z = a;
    wheel.add(spoke);
    const cab = new THREE.Mesh(cabGeo, cabMat);
    cab.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
    wheel.add(cab);
  }

  wheel.position.y = 21;
  group.add(wheel);

  const legMat = new THREE.MeshStandardMaterial({ color: 0x102c4d, metalness: 0.8, roughness: 0.35 });
  const legGeo = new THREE.CylinderGeometry(0.45, 0.7, 25, 8);
  for (const [x, z, rotZ] of [
    [-5.8, 2.4, 0.24],
    [5.8, 2.4, -0.24],
    [-5.8, -2.4, 0.24],
    [5.8, -2.4, -0.24],
  ]) {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(x, 10, z);
    leg.rotation.z = rotZ;
    group.add(leg);
  }

  return { group, wheel };
}

function buildHolidayTreeLandmark(): THREE.Group {
  const tree = new THREE.Group();
  const foliageMat = new THREE.MeshStandardMaterial({
    color: 0x0b4a2f,
    roughness: 0.65,
    emissive: 0x052618,
    emissiveIntensity: 0.45,
  });
  const goldMat = new THREE.MeshBasicMaterial({ color: 0xf3a257 });
  const redMat = new THREE.MeshBasicMaterial({ color: 0xff4b3e });
  const bulbGeo = new THREE.SphereGeometry(0.24, 8, 8);

  const tiers = [
    { r: 6.2, h: 8.5, y: 6.5 },
    { r: 4.8, h: 7.2, y: 11.4 },
    { r: 3.3, h: 5.8, y: 15.6 },
    { r: 1.9, h: 4.2, y: 19.0 },
  ];

  tiers.forEach((tier, idx) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(tier.r, tier.h, 12), foliageMat);
    cone.position.y = tier.y;
    tree.add(cone);

    const count = 10 - idx * 2;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + idx * 0.4;
      const bulb = new THREE.Mesh(bulbGeo, i % 2 === 0 ? goldMat : redMat);
      bulb.position.set(Math.cos(a) * tier.r * 0.88, tier.y - tier.h * 0.36, Math.sin(a) * tier.r * 0.88);
      tree.add(bulb);
    }
  });

  const star = new THREE.Mesh(new THREE.OctahedronGeometry(1.05, 0), new THREE.MeshBasicMaterial({ color: 0xffe49e }));
  star.position.y = 22;
  tree.add(star);

  return tree;
}

function buildPovCockpit(): THREE.Group {
  const cockpit = new THREE.Group();

  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0xb6240e,
    metalness: 0.72,
    roughness: 0.22,
  });
  const navyMat = new THREE.MeshStandardMaterial({
    color: 0x00274a,
    metalness: 0.65,
    roughness: 0.28,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf3a257,
    metalness: 0.88,
    roughness: 0.18,
    emissive: 0x5c3006,
    emissiveIntensity: 0.3,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xd8e4f2,
    metalness: 0.9,
    roughness: 0.15,
  });

  // Sleek front car hood & nose
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.36, 1.55), crimsonMat);
  hood.position.set(0, -0.58, 1.35);
  hood.rotation.x = 0.08;
  cockpit.add(hood);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.95, 16), crimsonMat);
  nose.rotation.x = Math.PI / 2;
  nose.scale.set(1.05, 1, 0.42);
  nose.position.set(0, -0.62, 2.38);
  cockpit.add(nose);

  // Center gold racing stripe
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 1.75), goldMat);
  stripe.position.set(0, -0.39, 1.48);
  stripe.rotation.x = 0.08;
  cockpit.add(stripe);

  // Side cowling rails
  const leftSide = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 1.6), navyMat);
  leftSide.position.set(-0.72, -0.48, 1.0);
  const rightSide = leftSide.clone();
  rightSide.position.x = 0.72;
  cockpit.add(leftSide, rightSide);

  // Chrome padded safety lap bar in lower foreground
  const bar = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.045, 10, 24, Math.PI), chromeMat);
  bar.position.set(0, -0.52, 0.78);
  bar.rotation.x = -0.35;
  cockpit.add(bar);

  // Twin warm-white LED headlights
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xfff5d6 });
  const leftLamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), lampMat);
  leftLamp.position.set(-0.46, -0.54, 2.15);
  const rightLamp = leftLamp.clone();
  rightLamp.position.x = 0.46;
  cockpit.add(leftLamp, rightLamp);

  return cockpit;
}

export function RideExperienceModal({
  rideId,
  season,
  onSelectRide,
  onClose,
  onBookPasses,
}: RideExperienceModalProps) {
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const actionActiveRef = useRef(false);
  const pausedRef = useRef(false);
  const lookOffsetRef = useRef({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });

  const [actionActive, setActionActive] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hud, setHud] = useState({
    label1: 'Altitude',
    val1: '18m',
    label2: 'Speed',
    val2: '54 km/h',
    label3: 'Status',
    val3: 'LIVE POV',
  });

  // Reset per-ride interactive state when switching rides
  useEffect(() => {
    setActionActive(false);
    setPaused(false);
    actionActiveRef.current = false;
    pausedRef.current = false;
    lookOffsetRef.current = { x: 0, y: 0 };
  }, [rideId]);

  useEffect(() => {
    actionActiveRef.current = actionActive;
  }, [actionActive]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  // Escape key & scroll lock
  useEffect(() => {
    if (!rideId) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [rideId, onClose]);

  // Build and animate the active 3D ride scene
  useEffect(() => {
    if (!rideId) return;
    const host = canvasHostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      64,
      host.clientWidth / host.clientHeight,
      0.1,
      400
    );

    const disposables: THREE.Texture[] = [];
    const clock = new THREE.Clock();
    let rafId = 0;
    let lastHudTick = 0;

    // Common twilight or winter atmosphere
    const isSnowWorld = rideId === 'snow-world';
    scene.background = new THREE.Color(isSnowWorld ? 0x0b223d : 0x031124);
    scene.fog = new THREE.FogExp2(isSnowWorld ? 0x0e2a4a : 0x04152c, isSnowWorld ? 0.018 : 0.0085);

    const hemi = new THREE.HemisphereLight(
      isSnowWorld ? 0xd3e4ff : 0x81a9dd,
      isSnowWorld ? 0x1a3b5c : 0x0a1c36,
      1.3
    );
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(isSnowWorld ? 0xa2c9ff : 0xf3a257, 2.2);
    keyLight.position.set(30, 50, -25);
    scene.add(keyLight);

    // Ground
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(320, 320),
      new THREE.MeshStandardMaterial({
        color: isSnowWorld ? 0xdbeeff : 0x051428,
        roughness: isSnowWorld ? 0.65 : 0.85,
        metalness: isSnowWorld ? 0.05 : 0.25,
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    scene.add(ground);

    if (!isSnowWorld) {
      const grid = new THREE.GridHelper(220, 44, 0x1f4e84, 0x0a2240);
      grid.position.y = 0.05;
      scene.add(grid);
    }

    // Floating particles (snow or golden park lights)
    const pCount = isSnowWorld ? 900 : 400;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * (isSnowWorld ? 70 : 180);
      pPos[i * 3 + 1] = Math.random() * (isSnowWorld ? 35 : 65) + 1;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * (isSnowWorld ? 70 : 180);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pTex = createSoftParticleTexture(
      isSnowWorld || season === 'christmas' ? 'rgba(211,228,255,0.85)' : 'rgba(243,162,87,0.8)'
    );
    disposables.push(pTex);
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({
        size: isSnowWorld ? 0.85 : 1.3,
        map: pTex,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    scene.add(particles);

    // Ride-specific 3D scene builders + per-frame update
    let updateRide: (dt: number, elapsed: number) => void = () => {};

    if (rideId === 'coaster') {
      // Rich twilight sunset gradient sky dome
      const skyTex = createTwilightSkyTexture();
      disposables.push(skyTex);
      const skyDome = new THREE.Mesh(
        new THREE.SphereGeometry(240, 32, 24),
        new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
      );
      scene.add(skyDome);

      // Guaranteed non-intersecting perimeter coaster curve + banked frames
      const curve = buildMonotonicCoasterCurve();
      const segments = 320;
      const frames = computeBankedFrames(curve, segments);
      const railHalfWidth = 0.72;

      const leftPts: THREE.Vector3[] = [];
      const rightPts: THREE.Vector3[] = [];
      const spinePts: THREE.Vector3[] = [];

      for (let i = 0; i < segments; i++) {
        const p = frames.positions[i];
        const r = frames.rights[i];
        const u = frames.ups[i];
        leftPts.push(p.clone().addScaledVector(r, -railHalfWidth));
        rightPts.push(p.clone().addScaledVector(r, railHalfWidth));
        spinePts.push(p.clone().addScaledVector(u, -0.62));
      }

      const railMat = new THREE.MeshStandardMaterial({
        color: 0xd9381e,
        metalness: 0.85,
        roughness: 0.2,
        emissive: 0x3b0800,
        emissiveIntensity: 0.35,
      });

      const spineMat = new THREE.MeshStandardMaterial({
        color: 0x163963,
        metalness: 0.85,
        roughness: 0.25,
      });

      scene.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(leftPts, true), 360, 0.13, 10, true),
          railMat
        ),
        new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rightPts, true), 360, 0.13, 10, true),
          railMat
        ),
        new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spinePts, true), 360, 0.24, 10, true),
          spineMat
        )
      );

      // Instanced steel crossties + track-edge glowing gold LEDs
      const tieCount = 240;
      const tieGeo = new THREE.BoxGeometry(railHalfWidth * 2.3, 0.14, 0.22);
      const tieMat = new THREE.MeshStandardMaterial({
        color: 0x244f82,
        metalness: 0.8,
        roughness: 0.28,
      });
      const tiesMesh = new THREE.InstancedMesh(tieGeo, tieMat, tieCount);

      const strutGeo = new THREE.BoxGeometry(0.12, 0.56, 0.16);
      const strutsMesh = new THREE.InstancedMesh(strutGeo, tieMat, tieCount);

      const ledGeo = new THREE.SphereGeometry(0.095, 8, 8);
      const ledMat = new THREE.MeshBasicMaterial({ color: 0xf3a257 });
      const ledsMesh = new THREE.InstancedMesh(ledGeo, ledMat, tieCount);

      const dummy = new THREE.Object3D();
      const basis = new THREE.Matrix4();

      for (let i = 0; i < tieCount; i++) {
        const idx = Math.floor((i / tieCount) * segments);
        const pos = frames.positions[idx];
        const right = frames.rights[idx];
        const up = frames.ups[idx];
        const tan = frames.tangents[idx];

        basis.makeBasis(right, up, tan);

        dummy.position.copy(pos).addScaledVector(up, -0.18);
        dummy.quaternion.setFromRotationMatrix(basis);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        tiesMesh.setMatrixAt(i, dummy.matrix);

        dummy.position.copy(pos).addScaledVector(up, -0.4);
        dummy.updateMatrix();
        strutsMesh.setMatrixAt(i, dummy.matrix);

        const side = i % 2 === 0 ? 1 : -1;
        dummy.position
          .copy(pos)
          .addScaledVector(right, side * (railHalfWidth + 0.18))
          .addScaledVector(up, -0.14);
        dummy.updateMatrix();
        ledsMesh.setMatrixAt(i, dummy.matrix);
      }
      scene.add(tiesMesh, strutsMesh, ledsMesh);

      // Steel support columns with concrete footings dropping cleanly to the park floor
      const pillarMat = new THREE.MeshStandardMaterial({
        color: 0x102a49,
        metalness: 0.78,
        roughness: 0.36,
      });
      const footingMat = new THREE.MeshStandardMaterial({ color: 0x263447, roughness: 0.85 });
      for (let i = 0; i < segments; i += 10) {
        const p = frames.positions[i];
        const h = p.y - 0.55;
        if (h > 1.2) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, h, 8), pillarMat);
          col.position.set(p.x, h / 2, p.z);
          scene.add(col);

          const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 0.55, 8), footingMat);
          foot.position.set(p.x, 0.275, p.z);
          scene.add(foot);
        }
      }

      // Park center landmarks: rotating 50m Giant Ferris Wheel + Events Pavilion + Holiday Tree
      const ferris = buildMiniFerrisLandmark();
      ferris.group.position.set(-10, 0, -6);
      ferris.group.rotation.y = 0.6;
      scene.add(ferris.group);

      // Illuminated Events Center Pavilion silhouette
      const pavilion = new THREE.Group();
      const pavBody = new THREE.Mesh(
        new THREE.BoxGeometry(20, 7.5, 13),
        new THREE.MeshStandardMaterial({ color: 0x0b223d, metalness: 0.4, roughness: 0.5 })
      );
      pavBody.position.y = 3.75;
      const pavRoof = new THREE.Mesh(
        new THREE.CylinderGeometry(7.2, 7.2, 20.6, 16, 1, false, 0, Math.PI),
        new THREE.MeshStandardMaterial({
          color: 0x1a3e6b,
          emissive: 0x0b203d,
          metalness: 0.6,
          roughness: 0.3,
        })
      );
      pavRoof.rotation.z = Math.PI / 2;
      pavRoof.position.y = 7.5;
      const pavGlow = new THREE.Mesh(
        new THREE.BoxGeometry(17.5, 2.2, 13.2),
        new THREE.MeshBasicMaterial({ color: 0xf3a257 })
      );
      pavGlow.position.y = 3.2;
      pavilion.add(pavBody, pavRoof, pavGlow);
      pavilion.position.set(16, 0, 12);
      pavilion.rotation.y = -0.35;
      scene.add(pavilion);

      if (season === 'christmas') {
        const tree = buildHolidayTreeLandmark();
        tree.position.set(14, 0, -14);
        scene.add(tree);
      }

      // Warm plaza promenade lamp posts
      const lampPostMat = new THREE.MeshStandardMaterial({ color: 0x142c47, metalness: 0.7 });
      const lampBulbMat = new THREE.MeshBasicMaterial({ color: 0xffd599 });
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const r = 34;
        const px = Math.cos(a) * r;
        const pz = Math.sin(a) * r;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 4.2, 6), lampPostMat);
        post.position.set(px, 2.1, pz);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), lampBulbMat);
        bulb.position.set(px, 4.35, pz);
        scene.add(post, bulb);
      }

      // First-person coaster cockpit attached to the track frame
      const cockpit = buildPovCockpit();
      scene.add(cockpit);

      const headLight = new THREE.PointLight(0xffe0a8, 42, 45, 1.5);
      scene.add(headLight);

      const sampleFrame = (rawT: number) => {
        const t = ((rawT % 1) + 1) % 1;
        const fIdx = t * segments;
        const i0 = Math.floor(fIdx) % segments;
        const i1 = (i0 + 1) % segments;
        const alpha = fIdx - Math.floor(fIdx);
        return {
          pos: new THREE.Vector3().lerpVectors(frames.positions[i0], frames.positions[i1], alpha),
          tan: new THREE.Vector3()
            .lerpVectors(frames.tangents[i0], frames.tangents[i1], alpha)
            .normalize(),
          right: new THREE.Vector3()
            .lerpVectors(frames.rights[i0], frames.rights[i1], alpha)
            .normalize(),
          up: new THREE.Vector3()
            .lerpVectors(frames.ups[i0], frames.ups[i1], alpha)
            .normalize(),
        };
      };

      let progress = 0.08;
      const cockpitMatrix = new THREE.Matrix4();
      const smoothUp = new THREE.Vector3(0, 1, 0);

      updateRide = (dt, elapsed) => {
        if (!pausedRef.current) {
          const boost = actionActiveRef.current ? 1.8 : 1.0;
          const fNow = sampleFrame(progress);
          const gravitySpeed = THREE.MathUtils.mapLinear(fNow.pos.y, 31, 4.5, 0.022, 0.068);
          progress = (progress + dt * gravitySpeed * boost) % 1;
        }

        const f = sampleFrame(progress);
        const ahead = sampleFrame(progress + 0.028);

        // Position & bank the front coaster car cockpit right below the rider's eyes
        cockpitMatrix.makeBasis(f.right, f.up, f.tan);
        cockpit.position.copy(f.pos).addScaledVector(f.up, 1.38);
        cockpit.quaternion.setFromRotationMatrix(cockpitMatrix);

        // Rider eye position seated cleanly inside cockpit
        camera.position.copy(f.pos).addScaledVector(f.up, 1.48).addScaledVector(f.tan, 0.15);
        smoothUp.lerp(f.up, Math.min(1, dt * 8));
        camera.up.copy(smoothUp);

        const lookTarget = ahead.pos
          .clone()
          .addScaledVector(ahead.up, 1.25)
          .addScaledVector(f.right, lookOffsetRef.current.x * 5)
          .addScaledVector(f.up, lookOffsetRef.current.y * 2.5);
        camera.lookAt(lookTarget);

        headLight.position.copy(f.pos).addScaledVector(f.tan, 6).addScaledVector(f.up, 1.4);

        // Spin Ferris wheel & drift seasonal snow
        ferris.wheel.rotation.z = elapsed * 0.16;
        if (season === 'christmas') {
          const posAttr = pGeo.getAttribute('position') as THREE.BufferAttribute;
          for (let i = 0; i < pCount; i++) {
            let y = posAttr.getY(i) - dt * 3.5;
            if (y < 0) y = 65;
            posAttr.setY(i, y);
          }
          posAttr.needsUpdate = true;
        }

        if (elapsed - lastHudTick > 0.08) {
          lastHudTick = elapsed;
          const alt = Math.round(THREE.MathUtils.mapLinear(f.pos.y, 4.5, 31, 6, 50));
          const baseSpd = Math.round(THREE.MathUtils.mapLinear(f.pos.y, 31, 4.5, 26, 74));
          const spd = Math.round(baseSpd * (actionActiveRef.current ? 1.4 : 1));
          const g = (1.0 + Math.abs(f.tan.y) * 1.5 + (actionActiveRef.current ? 0.5 : 0)).toFixed(1);
          setHud({
            label1: 'Altitude',
            val1: `${alt}m`,
            label2: 'Speed',
            val2: `${spd} km/h`,
            label3: 'G-Force',
            val3: `${g}G`,
          });
        }
      };
    } else if (rideId === 'snow-world') {
      // Glowing crystalline ice arches
      const iceMat = new THREE.MeshStandardMaterial({
        color: 0xa2c9ff,
        emissive: 0x3b82f6,
        emissiveIntensity: 0.45,
        roughness: 0.15,
        metalness: 0.2,
      });
      for (let i = 0; i < 6; i++) {
        const arch = new THREE.Mesh(new THREE.TorusGeometry(6.5, 0.45, 10, 32, Math.PI), iceMat);
        arch.position.set(0, 0, -i * 10);
        scene.add(arch);
      }

      // Snow-dusted pine trees lining the winter walkway
      const pineMat = new THREE.MeshStandardMaterial({ color: 0x164a3a, roughness: 0.75 });
      const snowCapMat = new THREE.MeshStandardMaterial({
        color: 0xf0f7ff,
        roughness: 0.4,
        emissive: 0x2b4c70,
        emissiveIntensity: 0.25,
      });
      const lanternMat = new THREE.MeshBasicMaterial({ color: 0xf3a257 });

      for (let i = 0; i < 24; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const z = -((i * 2.8) % 60) + 10;
        const x = side * (8 + (i % 4) * 2.5);
        const tree = new THREE.Group();
        const base = new THREE.Mesh(new THREE.ConeGeometry(2.6, 6.5, 10), pineMat);
        base.position.y = 3.5;
        const cap = new THREE.Mesh(new THREE.ConeGeometry(2.0, 4.2, 10), snowCapMat);
        cap.position.y = 6.2;
        tree.add(base, cap);
        tree.position.set(x, 0, z);
        scene.add(tree);

        if (i % 3 === 0) {
          const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), lanternMat);
          lantern.position.set(side * 5.8, 2.8, z);
          scene.add(lantern);
        }
      }

      const warmLight = new THREE.PointLight(0xf3a257, 24, 30);
      warmLight.position.set(0, 5, -8);
      scene.add(warmLight);

      let walkZ = 8;
      updateRide = (dt, elapsed) => {
        if (!pausedRef.current) {
          walkZ -= dt * 2.8;
          if (walkZ < -42) walkZ = 10;
        }
        const bob = Math.sin(elapsed * 2.4) * 0.12;
        camera.position.set(Math.sin(elapsed * 0.4) * 0.8, 2.2 + bob, walkZ);
        camera.lookAt(
          lookOffsetRef.current.x * 12,
          2.6 + lookOffsetRef.current.y * 5,
          walkZ - 14
        );

        const posAttr = pGeo.getAttribute('position') as THREE.BufferAttribute;
        const fallSpeed = actionActiveRef.current ? 11.5 : 3.6;
        const wind = actionActiveRef.current ? 4.5 : 0.6;
        for (let i = 0; i < pCount; i++) {
          let y = posAttr.getY(i) - dt * fallSpeed;
          let x = posAttr.getX(i) + dt * wind;
          if (y < 0) y = 34;
          if (x > 35) x = -35;
          posAttr.setY(i, y);
          posAttr.setX(i, x);
        }
        posAttr.needsUpdate = true;

        if (elapsed - lastHudTick > 0.1) {
          lastHudTick = elapsed;
          setHud({
            label1: 'Temp',
            val1: actionActiveRef.current ? '-8°C' : '-5°C',
            label2: 'Snowfall',
            val2: actionActiveRef.current ? 'BLIZZARD' : 'GENTLE',
            label3: 'Zone',
            val3: 'ICE ARCHES',
          });
        }
      };
    } else if (rideId === 'pirate-ship') {
      // Giant A-frame support & glowing lanterns
      const frameMat = new THREE.MeshStandardMaterial({
        color: 0x163963,
        metalness: 0.8,
        roughness: 0.3,
      });
      const pivotY = 22;
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 14, 10), frameMat);
      beam.rotation.x = Math.PI / 2;
      beam.position.set(0, pivotY, 0);
      scene.add(beam);

      // Ship bow visual in front of rider
      const shipGroup = new THREE.Group();
      shipGroup.position.set(0, pivotY, 0);
      const hullMat = new THREE.MeshStandardMaterial({
        color: 0x5c2b0e,
        roughness: 0.55,
        metalness: 0.25,
      });
      const goldTrimMat = new THREE.MeshStandardMaterial({
        color: 0xf3a257,
        emissive: 0x8a4d10,
        emissiveIntensity: 0.4,
        metalness: 0.8,
        roughness: 0.2,
      });

      const deck = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.6, 16), hullMat);
      deck.position.set(0, -17.5, 0);
      const bow = new THREE.Mesh(new THREE.ConeGeometry(2.8, 5, 6), goldTrimMat);
      bow.rotation.x = -Math.PI / 2;
      bow.position.set(0, -16.2, -10);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 15, 8), goldTrimMat);
      mast.position.set(0, -9.5, -2.5);
      shipGroup.add(deck, bow, mast);
      scene.add(shipGroup);

      // Park plaza rings below
      const plazaMat = new THREE.MeshBasicMaterial({ color: 0xf3a257 });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10), plazaMat);
        lamp.position.set(Math.cos(a) * 28, 3.5, Math.sin(a) * 28);
        scene.add(lamp);
      }

      let swingPhase = 0;
      let currentAmp = 0.55;

      updateRide = (dt, elapsed) => {
        const targetAmp = actionActiveRef.current ? 1.24 : 0.72; // up to ~71 degrees!
        currentAmp = THREE.MathUtils.lerp(currentAmp, targetAmp, dt * 1.4);
        if (!pausedRef.current) {
          swingPhase += dt * 1.45;
        }
        const angle = Math.sin(swingPhase) * currentAmp;
        shipGroup.rotation.x = angle;

        // Place camera at stern looking forward over the rising/plunging bow
        const localCam = new THREE.Vector3(0, -15.6, 5.2).applyAxisAngle(
          new THREE.Vector3(1, 0, 0),
          angle
        );
        const localLook = new THREE.Vector3(
          lookOffsetRef.current.x * 8,
          -15.4 + lookOffsetRef.current.y * 4,
          -18
        ).applyAxisAngle(new THREE.Vector3(1, 0, 0), angle);

        camera.position.set(localCam.x, pivotY + localCam.y, localCam.z);
        camera.lookAt(localLook.x, pivotY + localLook.y, localLook.z);

        if (elapsed - lastHudTick > 0.08) {
          lastHudTick = elapsed;
          const deg = Math.round(Math.abs(THREE.MathUtils.radToDeg(angle)));
          const alt = Math.round(4 + (1 - Math.cos(angle)) * 15);
          const g = (1 + Math.abs(Math.cos(swingPhase)) * currentAmp * 1.4).toFixed(1);
          setHud({
            label1: 'Swing Arc',
            val1: `${deg}°`,
            label2: 'Peak Height',
            val2: `${alt}m`,
            label3: 'G-Force',
            val3: `${g}G`,
          });
        }
      };
    } else if (rideId === 'drop-tower') {
      // 23-meter illuminated Drop Tower mast
      const towerMat = new THREE.MeshStandardMaterial({
        color: 0x163963,
        metalness: 0.85,
        roughness: 0.25,
      });
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.35, 32, 12), towerMat);
      tower.position.set(0, 16, -2.5);
      scene.add(tower);

      // Height marker LED rings every 4m
      const ringMat = new THREE.MeshBasicMaterial({ color: 0xf3a257 });
      for (let y = 4; y <= 28; y += 4) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.09, 8, 24), ringMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(0, y, -2.5);
        scene.add(ring);
      }

      // Surrounding twilight plaza lights
      const lightMat = new THREE.MeshBasicMaterial({ color: 0x81a9dd });
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.8, 3 + (i % 4), 0.8), lightMat);
        post.position.set(Math.cos(a) * 24, 1.5, Math.sin(a) * 24);
        scene.add(post);
      }

      let phase: 'climb' | 'hold' | 'drop' | 'bounce' = 'climb';
      let height = 2;
      let velocity = 0;
      let holdTimer = 0;

      updateRide = (dt, elapsed) => {
        if (actionActiveRef.current && phase !== 'drop') {
          height = 23;
          phase = 'drop';
          velocity = 0;
          setActionActive(false);
        }

        if (!pausedRef.current) {
          if (phase === 'climb') {
            height += dt * 4.5;
            if (height >= 23) {
              height = 23;
              phase = 'hold';
              holdTimer = 2.0;
            }
          } else if (phase === 'hold') {
            holdTimer -= dt;
            if (holdTimer <= 0) {
              phase = 'drop';
              velocity = 0;
            }
          } else if (phase === 'drop') {
            velocity += dt * 38;
            height -= velocity * dt;
            if (height <= 2.2) {
              height = 2.2;
              phase = 'bounce';
              holdTimer = 1.4;
              velocity = 0;
            }
          } else {
            holdTimer -= dt;
            if (holdTimer <= 0) phase = 'climb';
          }
        }

        camera.position.set(0, height, 1.2);
        const pitchDown = phase === 'drop' ? -6 : -3;
        camera.lookAt(
          lookOffsetRef.current.x * 10,
          Math.max(0.5, height + pitchDown + lookOffsetRef.current.y * 5),
          22
        );

        if (elapsed - lastHudTick > 0.06) {
          lastHudTick = elapsed;
          const speedKmh = phase === 'drop' ? Math.round(velocity * 3.1) : phase === 'climb' ? 14 : 0;
          const status =
            phase === 'hold'
              ? `DROP IN ${Math.max(1, Math.ceil(holdTimer))}...`
              : phase === 'drop'
                ? 'FREE-FALL!'
                : phase === 'climb'
                  ? 'ASCENDING'
                  : 'BRAKING';
          setHud({
            label1: 'Height',
            val1: `${Math.round(height)}m`,
            label2: 'Speed',
            val2: `${speedKmh} km/h`,
            label3: 'Phase',
            val3: status,
          });
        }
      };
    } else if (rideId === 'ferris-wheel') {
      // Panorama from inside a 50m Ferris Wheel gondola
      const radius = 23;
      const centerY = 27;

      const rimMat = new THREE.MeshStandardMaterial({
        color: 0xe6f0ff,
        metalness: 0.75,
        roughness: 0.25,
        emissive: 0x1a4478,
        emissiveIntensity: 0.4,
      });
      const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.35, 10, 48), rimMat);
      rim.position.set(0, centerY, -2.5);
      scene.add(rim);

      // Glowing city/park horizon skyline lights
      const buildingMat = new THREE.MeshStandardMaterial({
        color: 0x0a2545,
        emissive: 0x081a33,
        roughness: 0.5,
      });
      const glowMat = new THREE.MeshBasicMaterial({ color: 0xf3a257 });
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        const dist = 36 + (i % 4) * 14;
        const h = 4 + (i % 5) * 3;
        const bldg = new THREE.Mesh(new THREE.BoxGeometry(4, h, 4), buildingMat);
        bldg.position.set(Math.cos(a) * dist, h / 2, Math.sin(a) * dist);
        scene.add(bldg);

        const light = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 8), glowMat);
        light.position.set(Math.cos(a) * dist, h + 0.6, Math.sin(a) * dist);
        scene.add(light);
      }

      let theta = Math.PI * 0.15;
      updateRide = (dt, elapsed) => {
        if (!pausedRef.current && !actionActiveRef.current) {
          theta += dt * 0.22;
        }
        const gx = Math.cos(theta) * radius;
        const gy = centerY + Math.sin(theta) * radius;
        camera.position.set(gx, gy, 0.5);
        camera.lookAt(
          gx + Math.sin(elapsed * 0.2 + lookOffsetRef.current.x * 2) * 20,
          gy - 4 + lookOffsetRef.current.y * 8,
          28
        );

        if (elapsed - lastHudTick > 0.1) {
          lastHudTick = elapsed;
          const alt = Math.round(gy);
          setHud({
            label1: 'Altitude',
            val1: `${alt}m`,
            label2: 'View',
            val2: '360° BYB',
            label3: 'Gondola',
            val3: actionActiveRef.current ? 'PAUSED' : 'CRUISING',
          });
        }
      };
    }

    const onResize = () => {
      if (!host) return;
      camera.aspect = host.clientWidth / host.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(host.clientWidth, host.clientHeight);
    };
    window.addEventListener('resize', onResize);

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      updateRide(dt, elapsed);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      disposables.forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [rideId, season]);

  if (!rideId) return null;

  const activeMeta = RIDE_LIST.find((r) => r.id === rideId) ?? RIDE_LIST[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`3D Virtual Ride Experience: ${activeMeta.name}`}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#020a16]/90 backdrop-blur-md p-3 sm:p-6"
    >
      <div className="relative w-full max-w-6xl h-[88vh] rounded-2xl overflow-hidden border border-white/15 bg-[#031124] shadow-2xl flex flex-col">
        {/* Interactive 3D Viewport */}
        <div
          ref={canvasHostRef}
          onPointerDown={(e) => {
            isDraggingRef.current = true;
            lastPointerRef.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerMove={(e) => {
            if (!isDraggingRef.current) return;
            const dx = (e.clientX - lastPointerRef.current.x) * 0.004;
            const dy = (e.clientY - lastPointerRef.current.y) * 0.004;
            lastPointerRef.current = { x: e.clientX, y: e.clientY };
            lookOffsetRef.current = {
              x: THREE.MathUtils.clamp(lookOffsetRef.current.x + dx, -1.5, 1.5),
              y: THREE.MathUtils.clamp(lookOffsetRef.current.y - dy, -1.0, 1.0),
            };
          }}
          onPointerUp={() => {
            isDraggingRef.current = false;
          }}
          onPointerLeave={() => {
            isDraggingRef.current = false;
          }}
          className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
        />

        {/* Top Bar: Ride Switcher & Close */}
        <div className="relative z-10 p-4 sm:p-5 bg-gradient-to-b from-[#031124]/90 via-[#031124]/50 to-transparent flex flex-wrap items-center justify-between gap-3 pointer-events-none">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-full bg-[#031124]/80 backdrop-blur-xl border border-white/15 pointer-events-auto">
            {RIDE_LIST.map((ride) => {
              const selected = ride.id === rideId;
              return (
                <button
                  key={ride.id}
                  type="button"
                  onClick={() => onSelectRide(ride.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-label text-label-sm transition-all ${
                    selected
                      ? 'bg-accent-gold text-light-primary shadow-sm'
                      : 'text-white/80 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    {ride.icon}
                  </span>
                  <span>{ride.shortName}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Exit 3D Ride Simulator"
            className="pointer-events-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#031124]/85 backdrop-blur-xl border border-white/20 text-white font-label text-label-sm hover:bg-light-secondary hover:border-light-secondary transition-colors"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              close
            </span>
            <span>Exit Ride</span>
          </button>
        </div>

        {/* Bottom HUD & Interactive Ride Controls */}
        <div className="relative z-10 mt-auto p-4 sm:p-6 bg-gradient-to-t from-[#031124]/95 via-[#031124]/60 to-transparent flex flex-col lg:flex-row lg:items-end justify-between gap-4 pointer-events-none">
          <div className="max-w-md pointer-events-auto">
            <span className="inline-flex items-center gap-2 font-mono text-label-sm uppercase tracking-wider text-accent-gold mb-1">
              <span className="w-2 h-2 rounded-full bg-light-secondary animate-pulse" />
              Blue Sky Virtual Ride Simulator · Drag to Look
            </span>
            <h3 className="font-headline text-headline-lg-mobile sm:text-headline-md text-white">
              {activeMeta.name}
            </h3>
            <p className="text-body-sm text-white/80 mt-1">{activeMeta.tagline}</p>

            <div className="flex flex-wrap items-center gap-2.5 mt-4">
              <button
                type="button"
                onClick={() => setActionActive((prev) => !prev)}
                className={`btn-sheen inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-label text-label-sm shadow-lg transition-all ${
                  actionActive
                    ? 'bg-light-secondary text-white'
                    : 'bg-accent-gold text-light-primary hover:brightness-105'
                }`}
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  bolt
                </span>
                <span>
                  {actionActive
                    ? activeMeta.primaryActionActiveLabel
                    : activeMeta.primaryActionLabel}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPaused((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white font-label text-label-sm hover:bg-white/20 transition-colors"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  {paused ? 'play_arrow' : 'pause'}
                </span>
                <span>{paused ? 'Resume' : 'Pause'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBookPasses();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/10 backdrop-blur-md border border-accent-gold/40 text-accent-gold font-label text-label-sm hover:bg-accent-gold hover:text-light-primary transition-colors"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  confirmation_number
                </span>
                <span>Book Real Pass</span>
              </button>
            </div>
          </div>

          {/* Live Simulator Telemetry */}
          <div className="grid grid-cols-3 gap-3 rounded-xl bg-[#031124]/80 backdrop-blur-xl border border-white/15 p-4 text-white pointer-events-auto">
            <div className="flex flex-col">
              <span className="font-mono text-[11px] uppercase tracking-wider text-white/60">
                {hud.label1}
              </span>
              <span className="font-mono text-title-md sm:text-title-lg text-accent-sky tabular-nums">
                {hud.val1}
              </span>
            </div>
            <div className="flex flex-col border-l border-white/15 pl-3">
              <span className="font-mono text-[11px] uppercase tracking-wider text-white/60">
                {hud.label2}
              </span>
              <span className="font-mono text-title-md sm:text-title-lg text-accent-gold tabular-nums">
                {hud.val2}
              </span>
            </div>
            <div className="flex flex-col border-l border-white/15 pl-3">
              <span className="font-mono text-[11px] uppercase tracking-wider text-white/60">
                {hud.label3}
              </span>
              <span className="font-mono text-title-md sm:text-title-lg text-white tabular-nums">
                {hud.val3}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
