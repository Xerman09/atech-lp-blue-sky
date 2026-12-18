import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { buildBlueSkyParkWorld, ParkWorldHandles } from '../utils/parkWorld3D';
import { RideAudioHandle, startRideAmbience } from '../utils/rideAudio';
import { SeasonId } from '../utils/season';
import { Icon } from './Icon';

export type ExperienceRideId =
  | 'coaster'
  | 'snow-world'
  | 'pirate-ship'
  | 'drop-tower'
  | 'ferris-wheel'
  | 'space-bumpers'
  | 'grand-carousel'
  | 'byb-express'
  | 'loop-express'
  | 'spin-racer';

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
    name: 'Star Trails POV',
    shortName: 'Star Trails',
    icon: 'roller_skating',
    tagline: 'Front-seat twilight POV on Star Trails with banked curves & airtime drops.',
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
    name: '23m Rainbow Drop',
    shortName: 'Rainbow Drop',
    icon: 'vertical_align_bottom',
    tagline: 'Winch up 23 meters along the rainbow-lit mast, hold at the peak, then plunge.',
    primaryActionLabel: 'Launch Drop Now',
    primaryActionActiveLabel: 'Dropping...',
  },
  {
    id: 'ferris-wheel',
    name: 'Sola · 50m Ferris Wheel',
    shortName: 'Sola',
    icon: 'attractions',
    tagline: 'Panoramic glass gondola aboard Sola rising 50m above BYB Metro, Bayambang.',
    primaryActionLabel: 'Pause at Peak View',
    primaryActionActiveLabel: 'Resume Rotation',
  },
  {
    id: 'space-bumpers',
    name: 'Space Bumpers Arena',
    shortName: 'Space Bumpers',
    icon: 'sports_motorsports',
    tagline: 'Drag or use A/D keys to steer your glowing bumper car & slam into rivals!',
    primaryActionLabel: 'Turbo Bump!',
    primaryActionActiveLabel: 'Normal Drive',
  },
  {
    id: 'grand-carousel',
    name: 'The Grand Carousel',
    shortName: 'Carousel',
    icon: 'festival',
    tagline: 'Ride a galloping golden-bridled horse beneath our twinkling twilight canopy.',
    primaryActionLabel: 'Fast Gallop (2×)',
    primaryActionActiveLabel: 'Gentle Waltz (1×)',
  },
  {
    id: 'byb-express',
    name: 'BYB Express Train',
    shortName: 'BYB Express',
    icon: 'train',
    tagline: 'Tour the entire Blue Sky & BYB Metro loop aboard our classic twilight locomotive.',
    primaryActionLabel: 'Express Speed (2×)',
    primaryActionActiveLabel: 'Scenic Cruise (1×)',
  },
  {
    id: 'loop-express',
    name: 'Loop Express Convoy',
    shortName: 'Loop Express',
    icon: 'directions_car',
    tagline: 'Ride the yellow mini-jeep behind the convoy trucks on the elevated blue deck loop!',
    primaryActionLabel: 'Fast Convoy (2×)',
    primaryActionActiveLabel: 'Family Cruise (1×)',
  },
  {
    id: 'spin-racer',
    name: 'Spin Racer Half-Pipe',
    shortName: 'Spin Racer',
    icon: 'cyclone',
    tagline: 'Spin 360° while rocketing up both sides of our crimson-and-gold half-pipe track!',
    primaryActionLabel: 'Max Spin & Swing!',
    primaryActionActiveLabel: 'Normal Thrill',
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

  // Chrome padded safety lap bar tucked low in foreground so track & park stay unobstructed
  const bar = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.036, 10, 24, Math.PI), chromeMat);
  bar.position.set(0, -0.76, 0.92);
  bar.rotation.x = -0.25;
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
  const rideButtonRefs = useRef<Partial<Record<ExperienceRideId, HTMLButtonElement | null>>>({});
  const actionActiveRef = useRef(false);
  const pausedRef = useRef(false);
  const dropPovRef = useRef(false);
  const lookOffsetRef = useRef({ x: 0, y: 0 });
  const touchSteerRef = useRef<-1 | 0 | 1>(0);
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const lastTapRef = useRef(0);

  const [actionActive, setActionActive] = useState(false);
  const [paused, setPaused] = useState(false);
  const [dropPov, setDropPov] = useState(false);
  const [hudHidden, setHudHidden] = useState(false);
  const [rideSheetOpen, setRideSheetOpen] = useState(false);
  const [showLookHint, setShowLookHint] = useState(true);
  const [isCameraOffCenter, setIsCameraOffCenter] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const audioRef = useRef<RideAudioHandle | null>(null);
  const [hud, setHud] = useState({
    label1: 'Altitude',
    val1: '18m',
    label2: 'Speed',
    val2: '54 km/h',
    label3: 'Status',
    val3: 'LIVE POV',
  });

  // Reset per-ride interactive state & center active ride pill in top switcher
  useEffect(() => {
    setActionActive(false);
    setPaused(false);
    setDropPov(false);
    actionActiveRef.current = false;
    pausedRef.current = false;
    dropPovRef.current = false;
    touchSteerRef.current = 0;
    lookOffsetRef.current = { x: 0, y: 0 };
    setIsCameraOffCenter(false);
    setRideSheetOpen(false);
    setShowLookHint(true);

    const hintTimer = window.setTimeout(() => setShowLookHint(false), 3200);

    if (rideId) {
      requestAnimationFrame(() => {
        const btn = rideButtonRefs.current[rideId];
        if (btn) {
          btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
      });
    }
    return () => window.clearTimeout(hintTimer);
  }, [rideId]);

  useEffect(() => {
    dropPovRef.current = dropPov;
  }, [dropPov]);

  useEffect(() => {
    actionActiveRef.current = actionActive;
  }, [actionActive]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  // Manage optional synthesized ride ambience (muted by default)
  useEffect(() => {
    audioRef.current?.stop();
    audioRef.current = null;
    if (rideId && soundEnabled && !paused) {
      audioRef.current = startRideAmbience(rideId);
    }
    return () => {
      audioRef.current?.stop();
      audioRef.current = null;
    };
  }, [rideId, soundEnabled, paused]);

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

    renderer.setPixelRatio(
      window.innerWidth < 640 ? 1 : Math.min(window.devicePixelRatio, 1.25)
    );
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

    // Common twilight, winter, or neon Space Bumpers atmosphere
    const isSnowWorld = rideId === 'snow-world';
    const isSpaceBumpers = rideId === 'space-bumpers';
    scene.background = new THREE.Color(
      isSnowWorld ? 0x0b223d : isSpaceBumpers ? 0x05081a : 0x031124
    );
    scene.fog = new THREE.FogExp2(
      isSnowWorld ? 0x0e2a4a : isSpaceBumpers ? 0x070c24 : 0x04152c,
      isSnowWorld ? 0.018 : isSpaceBumpers ? 0.014 : 0.0085
    );

    const hemi = new THREE.HemisphereLight(
      isSnowWorld ? 0xd3e4ff : 0x81a9dd,
      isSnowWorld ? 0x1a3b5c : 0x0a1c36,
      1.3
    );
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(isSnowWorld ? 0xa2c9ff : 0xf3a257, 2.2);
    keyLight.position.set(30, 50, -25);
    scene.add(keyLight);

    // Ground / Actual Blue Sky Theme Park & BYB Metro Grounds
    let parkWorld: ParkWorldHandles | null = null;
    if (isSnowWorld) {
      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(320, 320),
        new THREE.MeshStandardMaterial({
          color: 0xdbeeff,
          roughness: 0.65,
          metalness: 0.05,
        })
      );
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = 0;
      scene.add(ground);
    } else if (!isSpaceBumpers) {
      const skyTex = createTwilightSkyTexture();
      disposables.push(skyTex);
      const skyDome = new THREE.Mesh(
        new THREE.SphereGeometry(240, 32, 24),
        new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
      );
      scene.add(skyDome);

      parkWorld = buildBlueSkyParkWorld(season, 0);
      scene.add(parkWorld.group);
      disposables.push(...parkWorld.textures);
    }

    // Floating particles (snow or golden park lights)
    const pCount = isSnowWorld ? 360 : 180;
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
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(leftPts, true), 190, 0.13, 7, true),
          railMat
        ),
        new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rightPts, true), 190, 0.13, 7, true),
          railMat
        ),
        new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spinePts, true), 190, 0.24, 7, true),
          spineMat
        )
      );

      // Instanced steel crossties + track-edge glowing gold LEDs
      const tieCount = 140;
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

        const left = right.clone().negate();
        basis.makeBasis(left, up, tan);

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

        // Proper right-handed basis (left x up = +tan, det = +1)
        const left = f.right.clone().negate();
        cockpitMatrix.makeBasis(left, f.up, f.tan);
        cockpit.position.copy(f.pos).addScaledVector(f.up, 1.28);
        cockpit.quaternion.setFromRotationMatrix(cockpitMatrix);

        // Rider eye position seated cleanly inside cockpit
        camera.position.copy(f.pos).addScaledVector(f.up, 1.62).addScaledVector(f.tan, 0.18);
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
        if (parkWorld) {
          parkWorld.ferrisWheel.rotation.z = elapsed * 0.16;
          parkWorld.bybExpress.update(dt, 1.0);
        }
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
      // Position the 40-Seat Pirate Ship in a clear central plaza area facing the Ferris Wheel & open sky
      const siteOrigin = new THREE.Vector3(0, 0, 4);
      const pivotY = 21;

      const frameMat = new THREE.MeshStandardMaterial({
        color: 0x163963,
        metalness: 0.82,
        roughness: 0.25,
      });
      const goldTrimMat = new THREE.MeshStandardMaterial({
        color: 0xf3a257,
        emissive: 0x8a4d10,
        emissiveIntensity: 0.5,
        metalness: 0.85,
        roughness: 0.2,
      });
      const hullMat = new THREE.MeshStandardMaterial({
        color: 0x4d220c,
        roughness: 0.55,
        metalness: 0.2,
      });
      const deckMat = new THREE.MeshStandardMaterial({
        color: 0x6e3a1c,
        roughness: 0.72,
      });
      const seatMat = new THREE.MeshStandardMaterial({
        color: 0xb6240e,
        roughness: 0.45,
        metalness: 0.25,
      });
      const chromeMat = new THREE.MeshStandardMaterial({
        color: 0xdce7f5,
        metalness: 0.9,
        roughness: 0.15,
      });
      const lanternMat = new THREE.MeshBasicMaterial({ color: 0xffe0a3 });

      // Twin A-frame steel support towers flanking the ship
      const rideBase = new THREE.Group();
      rideBase.position.copy(siteOrigin);
      rideBase.rotation.y = 0.28; // Aim cleanly toward the illuminated Ferris Wheel & open horizon
      scene.add(rideBase);

      const legGeo = new THREE.CylinderGeometry(0.28, 0.44, 24, 10);
      for (const side of [-1, 1]) {
        const legFront = new THREE.Mesh(legGeo, frameMat);
        legFront.position.set(side * 6.4, 10.5, -5.2);
        legFront.rotation.x = 0.22;
        const legBack = new THREE.Mesh(legGeo, frameMat);
        legBack.position.set(side * 6.4, 10.5, 5.2);
        legBack.rotation.x = -0.22;
        rideBase.add(legFront, legBack);
      }

      const pivotAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 14.0, 14), goldTrimMat);
      pivotAxle.rotation.z = Math.PI / 2;
      pivotAxle.position.set(0, pivotY, 0);
      rideBase.add(pivotAxle);

      // Swinging Galleon Pendulum Assembly
      const shipGroup = new THREE.Group();
      shipGroup.position.set(0, pivotY, 0);
      rideBase.add(shipGroup);

      // Twin side suspension arms (so center view stays 100% unobstructed!)
      const armGeo = new THREE.CylinderGeometry(0.18, 0.22, 16.5, 8);
      for (const side of [-1, 1]) {
        const armFront = new THREE.Mesh(armGeo, frameMat);
        armFront.position.set(side * 3.1, -8.2, -1.8);
        armFront.rotation.x = -0.1;
        const armBack = new THREE.Mesh(armGeo, frameMat);
        armBack.position.set(side * 3.1, -8.2, 1.8);
        armBack.rotation.x = 0.1;
        shipGroup.add(armFront, armBack);
      }

      // Sculpted wooden galleon deck & curved hull bottom
      const deckY = -16.8;
      const deck = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.45, 16.5), deckMat);
      deck.position.set(0, deckY, 0);
      shipGroup.add(deck);

      // Raised curved side gunwales + glowing golden trim + lantern garlands
      for (const side of [-1, 1]) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.45, 16.8), hullMat);
        wall.position.set(side * 2.5, deckY + 0.85, 0);
        wall.rotation.z = side * -0.14;
        shipGroup.add(wall);

        const railTrim = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 17.0), goldTrimMat);
        railTrim.position.set(side * 2.6, deckY + 1.58, 0);
        shipGroup.add(railTrim);

        // Warm glowing lanterns spaced along both ship rails
        for (let z = -7; z <= 7; z += 2.8) {
          const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), lanternMat);
          lantern.position.set(side * 2.65, deckY + 1.85, z);
          shipGroup.add(lantern);
        }
      }

      // Tapered wooden prow & ornate golden bowsprit extending forward
      const prowLeft = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.75, 4.4), hullMat);
      prowLeft.position.set(-1.35, deckY + 1.05, -9.8);
      prowLeft.rotation.y = -0.56;
      const prowRight = prowLeft.clone();
      prowRight.position.x = 1.35;
      prowRight.rotation.y = 0.56;

      const bowCap = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.4, 3.6), deckMat);
      bowCap.position.set(0, deckY + 0.5, -9.4);
      bowCap.rotation.x = 0.16;

      const bowsprit = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.24, 6.2, 10), goldTrimMat);
      bowsprit.rotation.x = Math.PI / 2 - 0.38;
      bowsprit.position.set(0, deckY + 2.35, -12.6);

      const figureheadGlow = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), lanternMat);
      figureheadGlow.position.set(0, deckY + 3.45, -15.3);
      shipGroup.add(prowLeft, prowRight, bowCap, bowsprit, figureheadGlow);

      // Tiered crimson passenger bench rows & chrome lap bars ahead of the rider
      for (let row = 0; row < 4; row++) {
        const zPos = 1.5 - row * 2.5;
        const bench = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.72, 0.45), seatMat);
        bench.position.set(0, deckY + 0.62, zPos);
        const lapBar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 4.1, 8), chromeMat);
        lapBar.rotation.z = Math.PI / 2;
        lapBar.position.set(0, deckY + 1.02, zPos - 0.45);
        shipGroup.add(bench, lapBar);
      }

      const deckLight = new THREE.PointLight(0xffcf87, 18, 22, 1.5);
      deckLight.position.set(0, deckY + 3.5, -3);
      shipGroup.add(deckLight);

      let swingPhase = 0;
      let currentAmp = 0.58;
      const worldCam = new THREE.Vector3();
      const worldLook = new THREE.Vector3();

      updateRide = (dt, elapsed) => {
        const targetAmp = actionActiveRef.current ? 1.24 : 0.72;
        currentAmp = THREE.MathUtils.lerp(currentAmp, targetAmp, dt * 1.4);
        if (!pausedRef.current) {
          swingPhase += dt * 1.45;
        }
        const angle = Math.sin(swingPhase) * currentAmp;
        shipGroup.rotation.x = angle;
        shipGroup.updateMatrixWorld(true);

        // Seat rider cleanly in the raised back row looking over the rows, bowsprit & Ferris Wheel
        worldCam.set(0, deckY + 2.25, 5.2);
        shipGroup.localToWorld(worldCam);

        worldLook.set(
          lookOffsetRef.current.x * 10,
          deckY + 2.5 + lookOffsetRef.current.y * 5,
          -20
        );
        shipGroup.localToWorld(worldLook);

        camera.position.copy(worldCam);
        camera.up.set(0, 1, 0);
        camera.lookAt(worldLook);

        if (parkWorld) {
          parkWorld.ferrisWheel.rotation.z = elapsed * 0.16;
          parkWorld.bybExpress.update(dt, 1.0);
        }

        if (elapsed - lastHudTick > 0.08) {
          lastHudTick = elapsed;
          const deg = Math.round(Math.abs(THREE.MathUtils.radToDeg(angle)));
          const alt = Math.round(4 + (1 - Math.cos(angle)) * 16);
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
      // Full-visibility 23-meter illuminated Drop Tower + 12-seat circular gondola ring
      const towerMat = new THREE.MeshStandardMaterial({
        color: 0x163963,
        metalness: 0.85,
        roughness: 0.22,
      });
      const crimsonMat = new THREE.MeshStandardMaterial({
        color: 0xb6240e,
        metalness: 0.72,
        roughness: 0.25,
      });
      const goldMat = new THREE.MeshBasicMaterial({ color: 0xf3a257 });
      const skyLedMat = new THREE.MeshBasicMaterial({ color: 0x81a9dd });
      const chromeMat = new THREE.MeshStandardMaterial({
        color: 0xdce7f5,
        metalness: 0.9,
        roughness: 0.15,
      });

      const towerGroup = new THREE.Group();
      towerGroup.position.set(0, 0, 0);
      scene.add(towerGroup);

      // Illuminated circular boarding & magnetic-brake landing pad
      const padBase = new THREE.Mesh(
        new THREE.CylinderGeometry(6.8, 7.6, 0.7, 28),
        new THREE.MeshStandardMaterial({ color: 0x1e2c3d, roughness: 0.7 })
      );
      padBase.position.y = 0.35;
      const padRing = new THREE.Mesh(new THREE.TorusGeometry(6.6, 0.14, 8, 36), goldMat);
      padRing.rotation.x = Math.PI / 2;
      padRing.position.y = 0.75;
      towerGroup.add(padBase, padRing);

      // 4-column steel lattice mast + vertical LED chase strips + horizontal rings
      const mastHeight = 29;
      const colGeo = new THREE.CylinderGeometry(0.24, 0.3, mastHeight, 8);
      const ledStripGeo = new THREE.BoxGeometry(0.09, mastHeight - 2, 0.09);
      for (const [cx, cz] of [
        [-1.35, -1.35],
        [1.35, -1.35],
        [-1.35, 1.35],
        [1.35, 1.35],
      ]) {
        const col = new THREE.Mesh(colGeo, towerMat);
        col.position.set(cx, mastHeight / 2 + 0.5, cz);
        towerGroup.add(col);

        const strip = new THREE.Mesh(ledStripGeo, skyLedMat);
        strip.position.set(cx * 1.15, mastHeight / 2 + 0.5, cz * 1.15);
        towerGroup.add(strip);
      }

      // Central steel core + crimson & gold spire crown topper
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, mastHeight, 14), towerMat);
      core.position.y = mastHeight / 2 + 0.5;
      const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.2, 1.4, 16), crimsonMat);
      crownBase.position.y = mastHeight + 1.0;
      const crownSpire = new THREE.Mesh(new THREE.ConeGeometry(2.4, 4.2, 12), crimsonMat);
      crownSpire.position.y = mastHeight + 3.8;
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 12), goldMat);
      beacon.position.y = mastHeight + 6.2;
      towerGroup.add(core, crownBase, crownSpire, beacon);

      // Rainbow-spectrum glowing height-marker rings every 4m up the Rainbow Drop mast
      const rainbowColors = [
        0xef4444,
        0xf97316,
        0xfacc15,
        0x22c55e,
        0x38bdf8,
        0x6366f1,
        0xa855f7,
      ];
      for (let idx = 0; idx < rainbowColors.length; idx++) {
        const y = 4 + idx * 4;
        const ringMat = new THREE.MeshBasicMaterial({ color: rainbowColors[idx] });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.1, 8, 28), ringMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = y;
        towerGroup.add(ring);
      }

      // Circular 12-Seat Drop Gondola Carriage wrapping cleanly around the steel mast
      const gondola = new THREE.Group();
      const gondolaRing = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.42, 12, 32), crimsonMat);
      gondolaRing.rotation.x = Math.PI / 2;
      const gondolaGlowMat = new THREE.MeshBasicMaterial({ color: 0xf3a257 });
      const gondolaLedRing = new THREE.Mesh(
        new THREE.TorusGeometry(3.65, 0.1, 8, 32),
        gondolaGlowMat
      );
      gondolaLedRing.rotation.x = Math.PI / 2;
      gondolaLedRing.position.y = -0.3;
      gondola.add(gondolaRing, gondolaLedRing);

      // 12 brightly sculpted outward-facing drop seats + cushions, headrests, chrome harnesses & footrests
      const seatBackMat = new THREE.MeshStandardMaterial({
        color: 0xd9381e,
        emissive: 0x4a0c04,
        emissiveIntensity: 0.55,
        roughness: 0.4,
        metalness: 0.2,
      });
      const seatCushionMat = new THREE.MeshStandardMaterial({
        color: 0xf3a257,
        emissive: 0x5c3008,
        emissiveIntensity: 0.45,
        roughness: 0.5,
      });
      const harnessMat = new THREE.MeshStandardMaterial({
        color: 0xf1f5f9,
        emissive: 0x4a607a,
        emissiveIntensity: 0.5,
        metalness: 0.85,
        roughness: 0.15,
      });

      const backGeo = new THREE.BoxGeometry(0.82, 1.35, 0.24);
      const cushionGeo = new THREE.BoxGeometry(0.82, 0.22, 0.72);
      const headrestGeo = new THREE.BoxGeometry(0.58, 0.36, 0.28);
      const harnessBarGeo = new THREE.TorusGeometry(0.34, 0.065, 8, 16, Math.PI);
      const footBarGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.72, 6);

      // Stylized 3D riders seated around the Drop Tower gondola (arms raise in excitement during free-fall!)
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b89c, roughness: 0.7 });
      const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
      const jacketColors = [0x38bdf8, 0xfbbf24, 0xf43f5e, 0x34d399, 0xa78bfa, 0xfb923c];
      const jacketMats = jacketColors.map(
        (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 })
      );
      const riderHeadGeo = new THREE.SphereGeometry(0.21, 10, 10);
      const riderTorsoGeo = new THREE.BoxGeometry(0.46, 0.56, 0.28);
      const riderLegGeo = new THREE.CylinderGeometry(0.075, 0.065, 0.56, 6);
      const riderArmGeo = new THREE.CylinderGeometry(0.06, 0.055, 0.5, 6);

      const riderArms: THREE.Object3D[] = [];
      let povSeatGroup: THREE.Group | null = null;

      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const seatGroup = new THREE.Group();

        const backrest = new THREE.Mesh(backGeo, seatBackMat);
        backrest.position.set(0, -0.35, 0);

        const cushion = new THREE.Mesh(cushionGeo, seatCushionMat);
        cushion.position.set(0, -0.92, 0.34);

        const headrest = new THREE.Mesh(headrestGeo, seatCushionMat);
        headrest.position.set(0, 0.46, 0.04);

        const harness = new THREE.Mesh(harnessBarGeo, harnessMat);
        harness.position.set(0, -0.25, 0.38);
        harness.rotation.x = 0.25;

        const footrest = new THREE.Mesh(footBarGeo, chromeMat);
        footrest.rotation.z = Math.PI / 2;
        footrest.position.set(0, -1.35, 0.52);

        seatGroup.add(backrest, cushion, headrest, harness, footrest);

        // Seat 0 is the player's POV seat; populate seats 1..11 with lively 3D riders!
        if (i === 0) {
          povSeatGroup = seatGroup;
        } else {
          const jMat = jacketMats[i % jacketMats.length];
          const rider = new THREE.Group();

          const head = new THREE.Mesh(riderHeadGeo, skinMat);
          head.position.set(0, 0.02, 0.24);

          const torso = new THREE.Mesh(riderTorsoGeo, jMat);
          torso.position.set(0, -0.48, 0.24);

          const leftLeg = new THREE.Mesh(riderLegGeo, pantsMat);
          leftLeg.position.set(-0.14, -1.04, 0.56);
          leftLeg.rotation.x = 0.25;
          const rightLeg = leftLeg.clone();
          rightLeg.position.x = 0.14;

          // Pivoted arms so riders throw hands up during FREE-FALL!
          const leftArmPivot = new THREE.Group();
          leftArmPivot.position.set(-0.29, -0.28, 0.24);
          const leftArm = new THREE.Mesh(riderArmGeo, jMat);
          leftArm.position.set(0, -0.22, 0.1);
          leftArmPivot.add(leftArm);

          const rightArmPivot = new THREE.Group();
          rightArmPivot.position.set(0.29, -0.28, 0.24);
          const rightArm = new THREE.Mesh(riderArmGeo, jMat);
          rightArm.position.set(0, -0.22, 0.1);
          rightArmPivot.add(rightArm);

          riderArms.push(leftArmPivot, rightArmPivot);
          rider.add(head, torso, leftLeg, rightLeg, leftArmPivot, rightArmPivot);
          seatGroup.add(rider);
        }

        seatGroup.position.set(Math.cos(a) * 3.55, -0.1, Math.sin(a) * 3.55);
        seatGroup.lookAt(Math.cos(a) * 12, -0.1, Math.sin(a) * 12);
        gondola.add(seatGroup);
      }
      towerGroup.add(gondola);

      let phase: 'climb' | 'hold' | 'drop' | 'bounce' = 'climb';
      let height = 3.0;
      let velocity = 0;
      let holdTimer = 0;
      let smoothCamY = 8.0;

      updateRide = (dt, elapsed) => {
        if (actionActiveRef.current && phase !== 'drop') {
          height = 24;
          phase = 'drop';
          velocity = 0;
          setActionActive(false);
        }

        if (!pausedRef.current) {
          if (phase === 'climb') {
            height += dt * 4.6;
            if (height >= 24) {
              height = 24;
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
            velocity += dt * 40;
            height -= velocity * dt;
            if (height <= 2.4) {
              height = 2.4;
              phase = 'bounce';
              holdTimer = 1.5;
              velocity = 0;
            }
          } else {
            holdTimer -= dt;
            if (holdTimer <= 0) phase = 'climb';
          }
        }

        gondola.position.y = height;
        // Slow scenic rotation while climbing, lock during drop!
        if (phase === 'climb') {
          gondola.rotation.y += dt * 0.35;
        }

        // Dynamic gondola LED status color (gold climbing, flashing red countdown, sky-blue free-fall)
        if (phase === 'hold') {
          gondolaGlowMat.color.setHex(Math.floor(elapsed * 8) % 2 === 0 ? 0xff3b30 : 0xf3a257);
        } else if (phase === 'drop') {
          gondolaGlowMat.color.setHex(0x81a9dd);
        } else {
          gondolaGlowMat.color.setHex(0xf3a257);
        }

        // Animate riders' arms (raise hands in excitement during FREE-FALL!)
        const targetArmRot = phase === 'drop' ? -2.75 : phase === 'hold' ? -0.45 : -0.15;
        for (const arm of riderArms) {
          arm.rotation.x = THREE.MathUtils.lerp(arm.rotation.x, targetArmRot, Math.min(1, dt * 10));
        }

        // Dynamic FOV rush & subtle shake during free-fall
        const targetFov = phase === 'drop' ? (dropPovRef.current ? 80 : 74) : phase === 'hold' ? 60 : 64;
        if (Math.abs(camera.fov - targetFov) > 0.1) {
          camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, dt * 6);
          camera.updateProjectionMatrix();
        }
        const shake = phase === 'drop' ? Math.sin(elapsed * 45) * 0.1 : 0;

        if (dropPovRef.current && povSeatGroup) {
          // Seat POV: sit directly in Seat #1 looking out over the harness, footrest & Blue Sky park!
          gondola.updateMatrixWorld(true);
          const eyePos = new THREE.Vector3(shake * 0.4, 0.12, 0.52);
          povSeatGroup.localToWorld(eyePos);
          const lookPt = new THREE.Vector3(
            lookOffsetRef.current.x * 16,
            (phase === 'drop' ? -6.5 : -2.2) + lookOffsetRef.current.y * 8,
            18
          );
          povSeatGroup.localToWorld(lookPt);
          camera.position.copy(eyePos);
          camera.up.set(0, 1, 0);
          camera.lookAt(lookPt);
        } else {
          // Tower Cam: cinematic tracking view showing the entire 23m Drop Tower, 12-seat gondola + riders
          const orbitAngle = -0.55 + lookOffsetRef.current.x * 1.8 + Math.sin(elapsed * 0.18) * 0.22;
          const camDist = 17.5;
          smoothCamY = THREE.MathUtils.lerp(
            smoothCamY,
            Math.max(5.5, height + 2.0 + lookOffsetRef.current.y * 8),
            Math.min(1, dt * (phase === 'drop' ? 12 : 4))
          );

          camera.position.set(
            Math.sin(orbitAngle) * camDist + shake,
            smoothCamY,
            Math.cos(orbitAngle) * camDist
          );
          camera.up.set(0, 1, 0);
          camera.lookAt(0, Math.max(3.5, height * 0.94), 0);
        }

        if (parkWorld) {
          parkWorld.ferrisWheel.rotation.z = elapsed * 0.16;
          parkWorld.bybExpress.update(dt, 1.0);
        }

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
      // Hide the distant background Ferris Wheel so there's only one 50m Giant Ferris Wheel in the park
      if (parkWorld && parkWorld.ferrisWheel.parent) {
        parkWorld.ferrisWheel.parent.visible = false;
      }

      // Authentic 50m Giant Ferris Wheel towering at the center of Blue Sky Theme Park
      const radius = 22;
      const centerY = 27;

      const rimMat = new THREE.MeshStandardMaterial({
        color: 0xe6f0ff,
        metalness: 0.78,
        roughness: 0.22,
        emissive: 0x1a4478,
        emissiveIntensity: 0.5,
      });
      const goldMat = new THREE.MeshBasicMaterial({ color: 0xf3a257 });
      const spokeMat = new THREE.MeshStandardMaterial({
        color: 0x81a9dd,
        metalness: 0.7,
        roughness: 0.28,
      });
      const legMat = new THREE.MeshStandardMaterial({
        color: 0x0f2a4a,
        metalness: 0.8,
        roughness: 0.35,
      });

      const wheelGroup = new THREE.Group();
      wheelGroup.position.set(0, centerY, -3.2);
      scene.add(wheelGroup);

      // Dual illuminated rims + golden inner ring
      const rimGeo = new THREE.TorusGeometry(radius, 0.34, 10, 48);
      const frontRim = new THREE.Mesh(rimGeo, rimMat);
      frontRim.position.z = 1.6;
      const backRim = new THREE.Mesh(rimGeo, rimMat);
      backRim.position.z = -1.6;
      const innerRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.62, 0.16, 8, 36), goldMat);
      wheelGroup.add(frontRim, backRim, innerRing);

      // 16 radial steel spokes + 15 neighboring upright illuminated passenger gondolas
      const spokeCount = 16;
      const spokeGeo = new THREE.CylinderGeometry(0.09, 0.09, radius * 2, 6);
      const cabGeo = new THREE.BoxGeometry(1.7, 1.9, 2.2);
      const cabMat = new THREE.MeshStandardMaterial({
        color: 0xffdcc1,
        emissive: 0xf3a257,
        emissiveIntensity: 0.7,
        roughness: 0.3,
      });
      const neighboringCabs: THREE.Mesh[] = [];
      for (let i = 0; i < spokeCount; i++) {
        const a = (i / spokeCount) * Math.PI * 2;
        const spoke = new THREE.Mesh(spokeGeo, spokeMat);
        spoke.rotation.z = a;
        wheelGroup.add(spoke);

        // Skip slot 0 (that's the rider's own panoramic gondola!)
        if (i > 0) {
          const cab = new THREE.Mesh(cabGeo, cabMat);
          cab.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
          wheelGroup.add(cab);
          neighboringCabs.push(cab);
        }
      }

      // Giant A-frame Ferris Wheel support legs down to the ground plaza
      const legGeo = new THREE.CylinderGeometry(0.55, 0.85, 31, 8);
      for (const [lx, lz, rotZ] of [
        [-7.5, -0.5, 0.24],
        [7.5, -0.5, -0.24],
        [-7.5, -5.9, 0.24],
        [7.5, -5.9, -0.24],
      ]) {
        const leg = new THREE.Mesh(legGeo, legMat);
        leg.position.set(lx, 13.5, lz);
        leg.rotation.z = rotZ;
        scene.add(leg);
      }

      // Rider's Panoramic Glass Gondola Cabin Frame (low sill + sleek corner posts, wide-open view!)
      const riderCabin = new THREE.Group();
      const cabinFloorMat = new THREE.MeshStandardMaterial({ color: 0x0d233d, roughness: 0.6 });
      const cabinTrimMat = new THREE.MeshStandardMaterial({
        color: 0xf3a257,
        metalness: 0.85,
        roughness: 0.2,
      });
      const floor = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 2.2), cabinFloorMat);
      floor.position.set(0, -1.15, 0);
      const frontSill = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.42, 0.12), cabinFloorMat);
      frontSill.position.set(0, -0.92, 1.05);
      const frontRail = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.08, 0.16), cabinTrimMat);
      frontRail.position.set(0, -0.68, 1.05);
      const leftPost = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.2, 8), cabinTrimMat);
      leftPost.position.set(-1.15, 0.0, 1.05);
      const rightPost = leftPost.clone();
      rightPost.position.x = 1.15;
      riderCabin.add(floor, frontSill, frontRail, leftPost, rightPost);
      scene.add(riderCabin);

      let theta = Math.PI * 0.22;
      updateRide = (dt, elapsed) => {
        if (!pausedRef.current && !actionActiveRef.current) {
          theta += dt * 0.2;
        }
        wheelGroup.rotation.z = theta;
        // Keep neighboring gondolas hanging upright as the wheel turns
        for (const cab of neighboringCabs) {
          cab.rotation.z = -theta;
        }

        const gx = Math.cos(theta) * radius;
        const gy = centerY + Math.sin(theta) * radius;
        riderCabin.position.set(gx, gy, -1.6);

        camera.position.set(gx, gy + 0.1, -1.8);
        camera.up.set(0, 1, 0);
        // Panoramic view looking out across Blue Sky Theme Park, BYB Metro & St. Vincent Ferrer Statue
        const panAngle = Math.sin(elapsed * 0.14) * 0.45 + lookOffsetRef.current.x * 1.4;
        camera.lookAt(
          gx + Math.sin(panAngle) * 35,
          gy - 7 + lookOffsetRef.current.y * 12,
          28 + Math.cos(panAngle) * 18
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
    } else if (rideId === 'space-bumpers') {
      // Enclosed Neon Space Bumpers Arena with 8 bouncing bumper cars + steering
      const arenaRadius = 20;

      // Glossy metallic conductive bumper-car floor
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(arenaRadius + 0.8, 36),
        new THREE.MeshStandardMaterial({
          color: 0x0d152e,
          metalness: 0.72,
          roughness: 0.28,
        })
      );
      floor.rotation.x = -Math.PI / 2;
      scene.add(floor);

      // Glowing concentric neon arena rings on the floor & ceiling
      const cyanMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const magentaMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
      const goldNeonMat = new THREE.MeshBasicMaterial({ color: 0xf3a257 });

      const outerWall = new THREE.Mesh(
        new THREE.CylinderGeometry(arenaRadius, arenaRadius, 2.2, 32, 1, true),
        new THREE.MeshStandardMaterial({
          color: 0x101d3b,
          emissive: 0x0a1430,
          side: THREE.DoubleSide,
          roughness: 0.4,
        })
      );
      outerWall.position.y = 1.1;
      scene.add(outerWall);

      const wallRail = new THREE.Mesh(new THREE.TorusGeometry(arenaRadius - 0.1, 0.18, 8, 48), cyanMat);
      wallRail.rotation.x = Math.PI / 2;
      wallRail.position.y = 1.1;
      const floorRing = new THREE.Mesh(new THREE.TorusGeometry(10, 0.1, 8, 36), magentaMat);
      floorRing.rotation.x = Math.PI / 2;
      floorRing.position.y = 0.06;
      const ceilingRing1 = new THREE.Mesh(new THREE.TorusGeometry(14, 0.16, 8, 36), goldNeonMat);
      ceilingRing1.rotation.x = Math.PI / 2;
      ceilingRing1.position.y = 9.5;
      const ceilingRing2 = new THREE.Mesh(new THREE.TorusGeometry(7, 0.14, 8, 32), cyanMat);
      ceilingRing2.rotation.x = Math.PI / 2;
      ceilingRing2.position.y = 10.2;
      scene.add(wallRail, floorRing, ceilingRing1, ceilingRing2);

      // Helper to build a sleek neon Space Bumper Car with a 3D rider & antenna pole
      const rubberMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b89c, roughness: 0.7 });
      const poleMat = new THREE.MeshStandardMaterial({ color: 0xdce7f5, metalness: 0.9, roughness: 0.2 });

      const buildBumperCar = (bodyHex: number, neonHex: number, isPlayer: boolean) => {
        const g = new THREE.Group();
        const bodyMat = new THREE.MeshStandardMaterial({
          color: bodyHex,
          emissive: bodyHex,
          emissiveIntensity: 0.25,
          metalness: 0.65,
          roughness: 0.25,
        });
        const neonMat = new THREE.MeshBasicMaterial({ color: neonHex });

        // Thick rubber bumper ring + neon underglow strip
        const bumper = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.26, 10, 20), rubberMat);
        bumper.rotation.x = Math.PI / 2;
        bumper.position.y = 0.34;
        const underRing = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.08, 8, 20), neonMat);
        underRing.rotation.x = Math.PI / 2;
        underRing.position.y = 0.56;

        // Sculpted saucer chassis + front headlights
        const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.05, 0.52, 16), bodyMat);
        shell.position.y = 0.58;
        const headlight = new THREE.Mesh(
          new THREE.BoxGeometry(0.65, 0.14, 0.12),
          new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        headlight.position.set(0, 0.68, 1.02);

        // Conductive power pole reaching toward the electrified starlight ceiling
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 7.8, 6), poleMat);
        pole.position.set(0, 4.4, -0.78);
        const sparkTip = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), neonMat);
        sparkTip.position.set(0, 8.3, -0.78);

        g.add(bumper, underRing, shell, headlight, pole, sparkTip);

        if (!isPlayer) {
          // 3D rider inside AI bumper car
          const torso = new THREE.Mesh(
            new THREE.BoxGeometry(0.46, 0.52, 0.3),
            new THREE.MeshStandardMaterial({ color: neonHex, roughness: 0.6 })
          );
          torso.position.set(0, 1.02, -0.08);
          const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), skinMat);
          head.position.set(0, 1.46, -0.08);
          g.add(torso, head);
        } else {
          // Player's glowing steering wheel visible in front!
          const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 8, 16), neonMat);
          wheel.position.set(0, 1.02, 0.58);
          wheel.rotation.x = -0.5;
          g.add(wheel);
        }
        return g;
      };

      interface BumperEntity {
        mesh: THREE.Group;
        pos: THREE.Vector2;
        vel: THREE.Vector2;
        heading: number;
        isPlayer: boolean;
      }

      const palette: [number, number][] = [
        [0xb6240e, 0xf3a257], // Player: Crimson & Gold
        [0x0284c7, 0x38bdf8],
        [0x7c3aed, 0xc084fc],
        [0x059669, 0x34d399],
        [0xd97706, 0xfbbf24],
        [0xe11d48, 0xfb7185],
        [0x2563eb, 0x60a5fa],
        [0x0d9488, 0x2dd4bf],
      ];

      const entities: BumperEntity[] = palette.map(([bodyHex, neonHex], idx) => {
        const isPlayer = idx === 0;
        const mesh = buildBumperCar(bodyHex, neonHex, isPlayer);
        const angle = (idx / palette.length) * Math.PI * 2;
        const r = isPlayer ? 0 : 9.5 + (idx % 2) * 4;
        const pos = new THREE.Vector2(Math.cos(angle) * r, Math.sin(angle) * r);
        const vel = isPlayer
          ? new THREE.Vector2(0, 5.5)
          : new THREE.Vector2(Math.cos(angle + 1.8) * 6.5, Math.sin(angle + 1.8) * 6.5);
        mesh.position.set(pos.x, 0, pos.y);
        scene.add(mesh);
        return { mesh, pos, vel, heading: Math.atan2(vel.x, vel.y), isPlayer };
      });

      const keysDown = new Set<string>();
      const onKey = (e: KeyboardEvent) => {
        if (e.type === 'keydown') keysDown.add(e.key.toLowerCase());
        else keysDown.delete(e.key.toLowerCase());
      };
      window.addEventListener('keydown', onKey);
      window.addEventListener('keyup', onKey);

      let bumpCount = 0;
      let bumpShake = 0;

      updateRide = (dt, elapsed) => {
        if (!pausedRef.current) {
          const player = entities[0];
          // Steer player via A/D, ArrowLeft/ArrowRight, mobile touch pads, or horizontal drag offset
          let steer = -lookOffsetRef.current.x * 1.6 + touchSteerRef.current * 2.6;
          if (keysDown.has('a') || keysDown.has('arrowleft')) steer += 2.6;
          if (keysDown.has('d') || keysDown.has('arrowright')) steer -= 2.6;
          player.heading += steer * dt;

          const driveSpeed = actionActiveRef.current ? 15.5 : 8.8;
          const desiredVx = Math.sin(player.heading) * driveSpeed;
          const desiredVz = Math.cos(player.heading) * driveSpeed;
          player.vel.x = THREE.MathUtils.lerp(player.vel.x, desiredVx, dt * 3.5);
          player.vel.y = THREE.MathUtils.lerp(player.vel.y, desiredVz, dt * 3.5);

          // Move all bumper cars & bounce off circular arena wall
          for (const e of entities) {
            if (!e.isPlayer) {
              // Gentle curving AI drift toward the center
              const drift = Math.sin(elapsed * 0.9 + e.pos.x * 0.2) * 1.4;
              const spd = e.vel.length();
              const ang = Math.atan2(e.vel.x, e.vel.y) + drift * dt;
              const targetSpd = 6.5;
              const nextSpd = THREE.MathUtils.lerp(spd, targetSpd, dt * 1.5);
              e.vel.set(Math.sin(ang) * nextSpd, Math.cos(ang) * nextSpd);
            }

            e.pos.addScaledVector(e.vel, dt);

            const dist = e.pos.length();
            if (dist > arenaRadius - 1.5) {
              const normal = e.pos.clone().normalize();
              e.pos.copy(normal.clone().multiplyScalar(arenaRadius - 1.5));
              const dot = e.vel.dot(normal);
              e.vel.addScaledVector(normal, -1.85 * dot);
              if (e.isPlayer) {
                bumpShake = 0.25;
                e.heading = Math.atan2(e.vel.x, e.vel.y);
              }
            }
          }

          // Elastic car-to-car bumper collisions!
          const minDist = 2.65;
          for (let i = 0; i < entities.length; i++) {
            for (let j = i + 1; j < entities.length; j++) {
              const a = entities[i];
              const b = entities[j];
              const delta = b.pos.clone().sub(a.pos);
              const d = delta.length();
              if (d > 0.001 && d < minDist) {
                const n = delta.divideScalar(d);
                const overlap = (minDist - d) * 0.55;
                a.pos.addScaledVector(n, -overlap);
                b.pos.addScaledVector(n, overlap);

                const relVel = b.vel.clone().sub(a.vel);
                const sep = relVel.dot(n);
                if (sep < 0) {
                  const impulse = -1.7 * sep;
                  a.vel.addScaledVector(n, -impulse * 0.5);
                  b.vel.addScaledVector(n, impulse * 0.5);
                  if (a.isPlayer || b.isPlayer) {
                    bumpCount += 1;
                    bumpShake = 0.35;
                  }
                }
              }
            }
          }

          for (const e of entities) {
            e.mesh.position.set(e.pos.x, 0, e.pos.y);
            if (!e.isPlayer && e.vel.lengthSq() > 0.2) {
              e.heading = Math.atan2(e.vel.x, e.vel.y);
            }
            e.mesh.rotation.y = e.heading;
          }
        }

        bumpShake = Math.max(0, bumpShake - dt * 1.4);
        const p = entities[0];
        const joltX = Math.sin(elapsed * 55) * bumpShake * 0.35;
        const joltY = Math.cos(elapsed * 48) * bumpShake * 0.2;

        // First-person Space Bumper cockpit camera looking over the glowing steering wheel
        camera.position.set(
          p.pos.x - Math.sin(p.heading) * 0.25 + joltX,
          1.45 + joltY,
          p.pos.y - Math.cos(p.heading) * 0.25
        );
        camera.up.set(0, 1, 0);
        camera.lookAt(
          p.pos.x + Math.sin(p.heading) * 14,
          1.15 + lookOffsetRef.current.y * 3,
          p.pos.y + Math.cos(p.heading) * 14
        );

        if (elapsed - lastHudTick > 0.08) {
          lastHudTick = elapsed;
          const kmh = Math.round(p.vel.length() * 2.4);
          setHud({
            label1: 'Speed',
            val1: `${kmh} km/h`,
            label2: 'Bumps',
            val2: `${bumpCount}`,
            label3: 'Arena',
            val3: actionActiveRef.current ? 'TURBO!' : 'NEON LIVE',
          });
        }
      };

      // Clean up keyboard listeners on unmount
      const origCleanup = disposables;
      void origCleanup;
      // Attach cleanup via a small helper tracked on scene userData
      scene.userData.cleanupKeys = () => {
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('keyup', onKey);
      };
    } else if (rideId === 'grand-carousel') {
      // Illuminated Royal Grand Carousel right in the central Blue Sky plaza
      const carouselGroup = new THREE.Group();
      carouselGroup.position.set(0, 0, 0);
      scene.add(carouselGroup);

      const woodMat = new THREE.MeshStandardMaterial({
        color: 0x6b3b1e,
        roughness: 0.55,
        metalness: 0.15,
      });
      const brassMat = new THREE.MeshStandardMaterial({
        color: 0xf3a257,
        emissive: 0x6b3a08,
        emissiveIntensity: 0.45,
        metalness: 0.88,
        roughness: 0.18,
      });
      const crimsonMat = new THREE.MeshStandardMaterial({
        color: 0xb6240e,
        emissive: 0x3b0800,
        emissiveIntensity: 0.35,
        roughness: 0.45,
      });
      const navyMat = new THREE.MeshStandardMaterial({
        color: 0x0a3d6b,
        emissive: 0x051c36,
        emissiveIntensity: 0.35,
        roughness: 0.45,
      });
      const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe4a3 });

      // Polished wooden turntable platform & outer brass step ring
      const deckRadius = 9.5;
      const turntable = new THREE.Mesh(
        new THREE.CylinderGeometry(deckRadius, deckRadius + 0.4, 0.75, 32),
        woodMat
      );
      turntable.position.y = 0.375;
      const deckTrim = new THREE.Mesh(new THREE.TorusGeometry(deckRadius, 0.14, 8, 36), brassMat);
      deckTrim.rotation.x = Math.PI / 2;
      deckTrim.position.y = 0.76;
      carouselGroup.add(turntable, deckTrim);

      // Central illuminated mirror & gold music column
      const centerCol = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.3, 6.2, 16), brassMat);
      centerCol.position.y = 3.6;
      const centerGlow = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.12, 8, 24), bulbMat);
      centerGlow.rotation.x = Math.PI / 2;
      centerGlow.position.y = 4.2;
      carouselGroup.add(centerCol, centerGlow);

      // Ornate royal canopy dome + fascia valence + 24 twinkling perimeter bulbs
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(deckRadius + 0.5, 4.2, 24), crimsonMat);
      canopy.position.y = 8.4;
      const fascia = new THREE.Mesh(
        new THREE.CylinderGeometry(deckRadius + 0.45, deckRadius + 0.45, 0.9, 24, 1, true),
        navyMat
      );
      fascia.position.y = 6.0;
      const spire = new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 12), bulbMat);
      spire.position.y = 10.8;
      carouselGroup.add(canopy, fascia, spire);

      const bulbGeo = new THREE.SphereGeometry(0.16, 8, 8);
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const b = new THREE.Mesh(bulbGeo, bulbMat);
        b.position.set(Math.cos(a) * (deckRadius + 0.5), 5.6, Math.sin(a) * (deckRadius + 0.5));
        carouselGroup.add(b);
      }

      // 12 sculpted galloping carousel horses on brass poles (with riders on neighboring horses!)
      const horsePalette = [0xf8fafc, 0xfde68a, 0xd6b48c, 0xe2e8f0];
      const saddleMat = new THREE.MeshStandardMaterial({ color: 0xb6240e, roughness: 0.45 });
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b89c, roughness: 0.7 });
      const riderColors = [0x38bdf8, 0xf43f5e, 0x34d399, 0xfbbf24, 0xa78bfa];
      const poleGeo = new THREE.CylinderGeometry(0.055, 0.055, 5.4, 8);
      const bodyGeo = new THREE.BoxGeometry(0.56, 0.62, 1.45);
      const neckGeo = new THREE.BoxGeometry(0.34, 0.75, 0.38);
      const headGeo = new THREE.BoxGeometry(0.32, 0.34, 0.62);
      const legGeo = new THREE.CylinderGeometry(0.06, 0.05, 0.85, 6);

      interface HorseEntry {
        group: THREE.Group;
        phase: number;
        baseY: number;
      }
      const horses: HorseEntry[] = [];
      let riderHorse: THREE.Group | null = null;

      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const r = i % 2 === 0 ? 7.4 : 5.6;

        // Brass vertical pole (offset slightly to the front-right on the rider's horse so it never blocks POV!)
        const pole = new THREE.Mesh(poleGeo, brassMat);
        if (i === 0) {
          pole.position.set(Math.cos(a) * (r - 0.35), 3.3, Math.sin(a) * r + 0.45);
        } else {
          pole.position.set(Math.cos(a) * r, 3.3, Math.sin(a) * r);
        }
        carouselGroup.add(pole);

        // Sculpted horse aligned tangentially along carousel rotation
        const hGroup = new THREE.Group();
        const hMat = new THREE.MeshStandardMaterial({
          color: horsePalette[i % horsePalette.length],
          roughness: 0.35,
          metalness: 0.15,
        });

        const hBody = new THREE.Mesh(bodyGeo, hMat);
        const hSaddle = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.56), saddleMat);
        hSaddle.position.y = 0.32;
        const hNeck = new THREE.Mesh(neckGeo, hMat);
        hNeck.position.set(0, 0.52, 0.58);
        hNeck.rotation.x = 0.32;
        const hHead = new THREE.Mesh(headGeo, hMat);
        hHead.position.set(0, 0.88, 0.85);
        hHead.rotation.x = 0.25;

        const legFL = new THREE.Mesh(legGeo, hMat);
        legFL.position.set(-0.18, -0.58, 0.45);
        legFL.rotation.x = -0.35;
        const legFR = legFL.clone();
        legFR.position.x = 0.18;
        const legBL = new THREE.Mesh(legGeo, hMat);
        legBL.position.set(-0.18, -0.58, -0.45);
        legBL.rotation.x = 0.3;
        const legBR = legBL.clone();
        legBR.position.x = 0.18;

        hGroup.add(hBody, hSaddle, hNeck, hHead, legFL, legFR, legBL, legBR);

        if (i === 0) {
          riderHorse = hGroup;
        } else if (i % 2 === 1) {
          // Lively 3D rider on neighboring horses
          const guest = new THREE.Group();
          const torso = new THREE.Mesh(
            new THREE.BoxGeometry(0.42, 0.54, 0.26),
            new THREE.MeshStandardMaterial({
              color: riderColors[i % riderColors.length],
              roughness: 0.55,
            })
          );
          torso.position.set(0, 0.68, -0.05);
          const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), skinMat);
          head.position.set(0, 1.12, -0.05);
          guest.add(torso, head);
          hGroup.add(guest);
        }

        hGroup.position.set(Math.cos(a) * r, 2.2, Math.sin(a) * r);
        hGroup.rotation.y = -a;
        carouselGroup.add(hGroup);
        horses.push({ group: hGroup, phase: i * 0.85, baseY: 2.2 });
      }

      let rotAngle = 0;
      const horseEye = new THREE.Vector3();
      const horseLook = new THREE.Vector3();

      updateRide = (dt, elapsed) => {
        const speedMult = actionActiveRef.current ? 2.0 : 1.0;
        if (!pausedRef.current) {
          rotAngle += dt * 0.42 * speedMult;
          carouselGroup.rotation.y = rotAngle;

          for (const h of horses) {
            h.group.position.y = h.baseY + Math.sin(elapsed * 2.4 * speedMult + h.phase) * 0.48;
          }
        }

        if (riderHorse) {
          carouselGroup.updateMatrixWorld(true);
          // First-person rider POV seated cleanly above Horse #1 looking over the horse's head & neighboring riders!
          horseEye.set(0.28, 1.52, -0.35);
          riderHorse.localToWorld(horseEye);

          horseLook.set(
            -1.2 + lookOffsetRef.current.x * 12,
            1.15 + lookOffsetRef.current.y * 5,
            14
          );
          riderHorse.localToWorld(horseLook);

          camera.position.copy(horseEye);
          camera.up.set(0, 1, 0);
          camera.lookAt(horseLook);
        }

        if (parkWorld) {
          parkWorld.ferrisWheel.rotation.z = elapsed * 0.16;
          parkWorld.bybExpress.update(dt, 1.0);
        }

        if (elapsed - lastHudTick > 0.1) {
          lastHudTick = elapsed;
          const rpm = (4.0 * speedMult).toFixed(1);
          setHud({
            label1: 'Rotation',
            val1: `${rpm} RPM`,
            label2: 'Tempo',
            val2: actionActiveRef.current ? 'GALLOP 2×' : 'WALTZ 1×',
            label3: 'Canopy',
            val3: 'TWILIGHT',
          });
        }
      };
    } else if (rideId === 'byb-express') {
      // Ride aboard the BYB Express scenic locomotive looping around the entire Blue Sky park!
      const stations = [
        'ST. VINCENT VIEW',
        'DINING ROW',
        'ENTRANCE ARCH',
        'SNOW WORLD',
        'SOLA WHEEL',
        'EVENTS CENTER',
      ];
      const trainEye = new THREE.Vector3();
      const trainLook = new THREE.Vector3();

      updateRide = (dt, elapsed) => {
        if (!parkWorld) return;
        const speedMult = actionActiveRef.current ? 2.2 : 1.0;
        if (!pausedRef.current) {
          parkWorld.bybExpress.update(dt, speedMult);
        }
        parkWorld.ferrisWheel.rotation.z = elapsed * 0.16;

        // Seat rider cleanly in the first open-air passenger carriage behind the locomotive!
        const leadCar = parkWorld.bybExpress.cars[1];
        leadCar.updateMatrixWorld(true);

        trainEye.set(0.0, 2.05, -0.5);
        leadCar.localToWorld(trainEye);

        trainLook.set(
          lookOffsetRef.current.x * 16,
          1.95 + lookOffsetRef.current.y * 6,
          16
        );
        leadCar.localToWorld(trainLook);

        camera.position.copy(trainEye);
        camera.up.set(0, 1, 0);
        camera.lookAt(trainLook);

        if (elapsed - lastHudTick > 0.1) {
          lastHudTick = elapsed;
          const p = parkWorld.bybExpress.progress;
          const stationName = stations[Math.floor(p * stations.length) % stations.length];
          const kmh = Math.round(16 * speedMult);
          setHud({
            label1: 'Speed',
            val1: `${kmh} km/h`,
            label2: 'Loop',
            val2: `${Math.round(p * 100)}%`,
            label3: 'Passing',
            val3: stationName,
          });
        }
      };
    } else if (rideId === 'loop-express') {
      // Elevated royal-blue & white fenced deck convoy loop (Yellow Jeep, Sky-Blue Truck, Pink Cruiser)
      const deckPts: THREE.Vector3[] = [];
      const loopSamples = 20;
      for (let i = 0; i < loopSamples; i++) {
        const a = (i / loopSamples) * Math.PI * 2;
        const rx = 20 + Math.cos(a * 2) * 3.5;
        const rz = 13 + Math.sin(a * 2) * 2.5;
        // Smooth gentle ramp rising to 5.6m overpass & dipping to 2.0m loading deck
        const y = 3.8 + Math.sin(a) * 1.8;
        deckPts.push(new THREE.Vector3(Math.cos(a) * rx, y, Math.sin(a) * rz));
      }
      const deckCurve = new THREE.CatmullRomCurve3(deckPts, true, 'catmullrom', 0.5);

      const deckMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.75,
        metalness: 0.2,
      });
      const fasciaBlueMat = new THREE.MeshStandardMaterial({
        color: 0x0a3d6b,
        emissive: 0x072447,
        emissiveIntensity: 0.45,
        roughness: 0.35,
      });
      const fenceWhiteMat = new THREE.MeshStandardMaterial({
        color: 0xf1f5f9,
        emissive: 0x334155,
        emissiveIntensity: 0.25,
        roughness: 0.4,
      });
      const supportMat = new THREE.MeshStandardMaterial({
        color: 0x0f2a4a,
        metalness: 0.75,
        roughness: 0.35,
      });
      const starLedMat = new THREE.MeshBasicMaterial({ color: 0xf3a257 });

      // Build segmented elevated deck roadbed + royal-blue star fascia + white side guardrails
      const segs = 96;
      const worldUp = new THREE.Vector3(0, 1, 0);
      const deckSlabGeo = new THREE.BoxGeometry(3.4, 0.26, 1.55);
      const fasciaGeo = new THREE.BoxGeometry(3.65, 0.52, 1.55);
      const railPostGeo = new THREE.BoxGeometry(0.08, 0.85, 0.08);
      const starGeo = new THREE.SphereGeometry(0.11, 6, 6);

      const leftTopPts: THREE.Vector3[] = [];
      const rightTopPts: THREE.Vector3[] = [];

      for (let i = 0; i < segs; i++) {
        const t = i / segs;
        const p = deckCurve.getPointAt(t);
        const tan = deckCurve.getTangentAt(t).normalize();
        const right = new THREE.Vector3().crossVectors(tan, worldUp).normalize();

        const slab = new THREE.Mesh(deckSlabGeo, deckMat);
        slab.position.copy(p);
        slab.lookAt(p.clone().add(tan));
        scene.add(slab);

        const fascia = new THREE.Mesh(fasciaGeo, fasciaBlueMat);
        fascia.position.copy(p).add(new THREE.Vector3(0, -0.32, 0));
        fascia.lookAt(p.clone().add(tan).add(new THREE.Vector3(0, -0.32, 0)));
        scene.add(fascia);

        leftTopPts.push(p.clone().addScaledVector(right, -1.68).add(new THREE.Vector3(0, 0.88, 0)));
        rightTopPts.push(p.clone().addScaledVector(right, 1.68).add(new THREE.Vector3(0, 0.88, 0)));

        if (i % 3 === 0) {
          for (const side of [-1, 1]) {
            const post = new THREE.Mesh(railPostGeo, fenceWhiteMat);
            post.position.copy(p).addScaledVector(right, side * 1.68).add(new THREE.Vector3(0, 0.45, 0));
            scene.add(post);

            const star = new THREE.Mesh(starGeo, starLedMat);
            star.position.copy(p).addScaledVector(right, side * 1.88).add(new THREE.Vector3(0, -0.32, 0));
            scene.add(star);
          }
        }

        if (i % 6 === 0) {
          const colH = p.y - 0.35;
          if (colH > 0.5) {
            const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, colH, 8), supportMat);
            col.position.set(p.x, colH / 2, p.z);
            scene.add(col);
          }
        }
      }

      // Continuous white tubular handrails on both edges of the elevated deck
      scene.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(leftTopPts, true), 120, 0.055, 6, true),
          fenceWhiteMat
        ),
        new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rightTopPts, true), 120, 0.055, 6, true),
          fenceWhiteMat
        )
      );

      // Build colorful convoy fleet matching the real Loop Express photo (Yellow Jeep, Sky-Blue Truck, Pink Cruiser, Red Truck)
      const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
      const headLightMat = new THREE.MeshBasicMaterial({ color: 0xfff5d6 });
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b89c, roughness: 0.7 });

      const buildConvoyVehicle = (
        bodyHex: number,
        accentHex: number,
        isTruck: boolean,
        isPlayerJeep: boolean
      ) => {
        const v = new THREE.Group();
        const bMat = new THREE.MeshStandardMaterial({
          color: bodyHex,
          emissive: bodyHex,
          emissiveIntensity: 0.18,
          roughness: 0.35,
          metalness: 0.25,
        });
        const aMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.4 });

        // 4 chunky wheels
        const wGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 10);
        for (const wz of [-0.72, 0.72]) {
          for (const wx of [-0.78, 0.78]) {
            const w = new THREE.Mesh(wGeo, tireMat);
            w.rotation.z = Math.PI / 2;
            w.position.set(wx, 0.32, wz);
            v.add(w);
          }
        }

        // Main body + front hood + grille + headlights
        const lower = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.65, 2.35), bMat);
        lower.position.y = 0.68;
        const grille = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.38, 0.12), aMat);
        grille.position.set(0, 0.68, 1.18);
        const lLamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), headLightMat);
        lLamp.position.set(-0.56, 0.72, 1.2);
        const rLamp = lLamp.clone();
        rLamp.position.x = 0.56;
        v.add(lower, grille, lLamp, rLamp);

        if (isTruck) {
          const cab = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.78, 1.15), bMat);
          cab.position.set(0, 1.32, -0.25);
          const roof = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.14, 1.22), aMat);
          roof.position.set(0, 1.74, -0.25);
          v.add(cab, roof);
        } else {
          // Open-top Jeep roll-bar & interior blue seat!
          const rollTop = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.12, 0.12), bMat);
          rollTop.position.set(0, 1.56, 0.35);
          const rollL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.62, 0.12), bMat);
          rollL.position.set(-0.68, 1.25, 0.35);
          const rollR = rollL.clone();
          rollR.position.x = 0.68;
          const seat = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.48, 0.32), aMat);
          seat.position.set(0, 1.05, -0.62);
          v.add(rollTop, rollL, rollR, seat);
        }

        if (isPlayerJeep) {
          // Cute mini steering wheel in front of player
          const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 14), tireMat);
          wheel.position.set(0, 1.16, 0.45);
          wheel.rotation.x = -0.45;
          v.add(wheel);
        } else {
          // Happy 3D kid passenger waving inside!
          const kTorso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.24), aMat);
          kTorso.position.set(0, 1.16, -0.15);
          const kHead = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), skinMat);
          kHead.position.set(0, 1.52, -0.15);
          v.add(kTorso, kHead);
        }
        return v;
      };

      const convoySpecs: [number, number, boolean, boolean][] = [
        [0xfacc15, 0x0284c7, false, true],  // Player: Bright Yellow Mini-Jeep with blue seat!
        [0x38bdf8, 0xfacc15, true, false],  // Sky-Blue Convoy Truck with yellow grille!
        [0xf472b6, 0xfef08a, false, false], // Pink Mini-Cruiser
        [0xef4444, 0xf3a257, true, false],  // Crimson Mini-Truck
        [0x34d399, 0x00274a, false, false], // Emerald Mini-Jeep
      ];

      const convoyCars = convoySpecs.map(([b, a, isTruck, isPlayer]) => {
        const mesh = buildConvoyVehicle(b, a, isTruck, isPlayer);
        scene.add(mesh);
        return mesh;
      });

      let convoyProgress = 0.1;
      const jeepEye = new THREE.Vector3();
      const jeepLook = new THREE.Vector3();

      updateRide = (dt, elapsed) => {
        const speedMult = actionActiveRef.current ? 2.0 : 1.0;
        if (!pausedRef.current) {
          convoyProgress = (convoyProgress + dt * 0.048 * speedMult) % 1;
        }

        const carGap = 0.045;
        for (let i = 0; i < convoyCars.length; i++) {
          // Put Sky-Blue Truck (i=1) slightly AHEAD of Player's Yellow Jeep (i=0) so you see the convoy right in front of you!
          const offset = i === 0 ? 0 : i === 1 ? carGap : -(i - 1) * carGap;
          const t = ((convoyProgress + offset) % 1 + 1) % 1;
          const pos = deckCurve.getPointAt(t);
          const ahead = deckCurve.getPointAt((t + 0.02) % 1);
          convoyCars[i].position.set(pos.x, pos.y + 0.14, pos.z);
          convoyCars[i].lookAt(ahead.x, ahead.y + 0.14, ahead.z);
        }

        // First-person POV inside the Yellow Mini-Jeep looking over the hood & steering wheel at the Sky-Blue Truck ahead!
        const playerJeep = convoyCars[0];
        playerJeep.updateMatrixWorld(true);
        jeepEye.set(0, 1.72, -0.35);
        playerJeep.localToWorld(jeepEye);

        jeepLook.set(
          lookOffsetRef.current.x * 12,
          1.45 + lookOffsetRef.current.y * 5,
          14
        );
        playerJeep.localToWorld(jeepLook);

        camera.position.copy(jeepEye);
        camera.up.set(0, 1, 0);
        camera.lookAt(jeepLook);

        if (parkWorld) {
          parkWorld.ferrisWheel.rotation.z = elapsed * 0.16;
          parkWorld.bybExpress.update(dt, 1.0);
        }

        if (elapsed - lastHudTick > 0.1) {
          lastHudTick = elapsed;
          const posNow = deckCurve.getPointAt(convoyProgress);
          const kmh = Math.round(18 * speedMult);
          setHud({
            label1: 'Speed',
            val1: `${kmh} km/h`,
            label2: 'Deck',
            val2: `${posNow.y.toFixed(1)}m`,
            label3: 'Convoy',
            val3: actionActiveRef.current ? 'TURBO 2×' : '5 VEHICLES',
          });
        }
      };
    } else if (rideId === 'spin-racer') {
      // Iconic Crimson & Yellow Disk'O Half-Pipe U-Track + Spinning 16-Seat Rider Disk
      const rampPts: THREE.Vector3[] = [];
      const uSamples = 25;
      for (let i = 0; i < uSamples; i++) {
        const u = (i / (uSamples - 1)) * 2 - 1; // -1 .. +1
        const x = u * 20;
        const y = 2.6 + Math.pow(Math.abs(u), 2.15) * 14.5; // Curved U-shaped half-pipe rising to 17.1m!
        rampPts.push(new THREE.Vector3(x, y, 0));
      }
      const rampCurve = new THREE.CatmullRomCurve3(rampPts, false, 'catmullrom', 0.5);

      const crimsonTrackMat = new THREE.MeshStandardMaterial({
        color: 0xd6281e,
        emissive: 0x3b0800,
        emissiveIntensity: 0.35,
        metalness: 0.72,
        roughness: 0.25,
      });
      const yellowRailMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0x6b4f04,
        emissiveIntensity: 0.45,
        metalness: 0.68,
        roughness: 0.25,
      });
      const ledMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });

      // Build dual yellow outer rails + central crimson spine beam + glowing white LEDs
      const leftRailPts: THREE.Vector3[] = [];
      const rightRailPts: THREE.Vector3[] = [];
      const spinePts: THREE.Vector3[] = [];
      for (let i = 0; i <= 48; i++) {
        const t = i / 48;
        const p = rampCurve.getPointAt(t);
        leftRailPts.push(new THREE.Vector3(p.x, p.y, -1.1));
        rightRailPts.push(new THREE.Vector3(p.x, p.y, 1.1));
        spinePts.push(new THREE.Vector3(p.x, p.y - 0.55, 0));
      }
      scene.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(leftRailPts), 64, 0.16, 8, false),
          yellowRailMat
        ),
        new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rightRailPts), 64, 0.16, 8, false),
          yellowRailMat
        ),
        new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spinePts), 64, 0.38, 8, false),
          crimsonTrackMat
        )
      );

      // Angled yellow support struts under both towering half-pipe ends + boarding platform
      for (const t of [0.06, 0.18, 0.32, 0.5, 0.68, 0.82, 0.94]) {
        const p = rampCurve.getPointAt(t);
        const h = p.y - 0.5;
        if (h > 1.2) {
          for (const sz of [-1.2, 1.2]) {
            const strut = new THREE.Mesh(
              new THREE.CylinderGeometry(0.18, 0.26, h, 8),
              yellowRailMat
            );
            strut.position.set(p.x, h / 2, sz);
            scene.add(strut);
          }
        }
      }

      const platform = new THREE.Mesh(
        new THREE.BoxGeometry(10, 1.6, 7.5),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.6 })
      );
      platform.position.set(0, 0.8, 0);
      scene.add(platform);

      // Giant Spinning Crimson & Gold Disk Gondola with 14 outward-facing seats + 3D riders!
      const carriageGroup = new THREE.Group();
      scene.add(carriageGroup);

      const diskGroup = new THREE.Group();
      diskGroup.position.y = 0.85;
      carriageGroup.add(diskGroup);

      const diskBase = new THREE.Mesh(
        new THREE.CylinderGeometry(4.2, 2.8, 1.0, 24),
        crimsonTrackMat
      );
      const diskRim = new THREE.Mesh(new THREE.TorusGeometry(4.25, 0.18, 8, 28), yellowRailMat);
      diskRim.rotation.x = Math.PI / 2;
      diskRim.position.y = 0.45;
      const diskCenter = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 1.35, 1.2, 14),
        new THREE.MeshStandardMaterial({ color: 0x0a3d6b, metalness: 0.7, roughness: 0.25 })
      );
      diskCenter.position.y = 0.95;
      const centerBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 10), ledMat);
      centerBeacon.position.y = 1.75;
      diskGroup.add(diskBase, diskRim, diskCenter, centerBeacon);

      // 14 yellow/orange moto-seats + lively 3D riders around the spinning disk perimeter
      const seatGeo = new THREE.BoxGeometry(0.68, 0.85, 0.48);
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b89c, roughness: 0.7 });
      const shirtColors = [0x38bdf8, 0xf43f5e, 0x34d399, 0xa78bfa, 0xfbbf24];
      const shirtMats = shirtColors.map(
        (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 })
      );
      const headGeo = new THREE.SphereGeometry(0.2, 8, 8);
      const torsoGeo = new THREE.BoxGeometry(0.42, 0.5, 0.26);

      let povSeat: THREE.Group | null = null;
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const sg = new THREE.Group();
        const seat = new THREE.Mesh(seatGeo, yellowRailMat);
        seat.position.y = 0.65;
        sg.add(seat);

        if (i === 0) {
          povSeat = sg;
        } else {
          const torso = new THREE.Mesh(torsoGeo, shirtMats[i % shirtMats.length]);
          torso.position.set(0, 0.9, 0.15);
          const head = new THREE.Mesh(headGeo, skinMat);
          head.position.set(0, 1.32, 0.15);
          sg.add(torso, head);
        }

        sg.position.set(Math.cos(a) * 3.55, 0.3, Math.sin(a) * 3.55);
        sg.lookAt(Math.cos(a) * 10, 0.3, Math.sin(a) * 10);
        diskGroup.add(sg);
      }

      let swingPhase = 0;
      let spinAngle = 0;
      let amp = 0.58;
      const povEye = new THREE.Vector3();
      const povLook = new THREE.Vector3();

      updateRide = (dt, elapsed) => {
        const targetAmp = actionActiveRef.current ? 0.94 : 0.72;
        amp = THREE.MathUtils.lerp(amp, targetAmp, dt * 1.4);
        const spinSpeed = actionActiveRef.current ? 2.6 : 1.45;

        if (!pausedRef.current) {
          swingPhase += dt * (actionActiveRef.current ? 1.55 : 1.2);
          spinAngle += dt * spinSpeed;
        }

        // Normalized position t along the U-ramp [0.03 .. 0.97]
        const t = 0.5 + Math.sin(swingPhase) * 0.47 * amp;
        const pos = rampCurve.getPointAt(t);
        const tan = rampCurve.getTangentAt(t).normalize();
        const slopeAngle = Math.atan2(tan.y, tan.x);

        carriageGroup.position.copy(pos);
        carriageGroup.rotation.z = slopeAngle;
        diskGroup.rotation.y = spinAngle;

        if (dropPovRef.current && povSeat) {
          // Seat POV: outward-facing seat spinning 360° as the disk rockets up the half-pipe!
          carriageGroup.updateMatrixWorld(true);
          povEye.set(0, 1.38, 0.35);
          povSeat.localToWorld(povEye);
          povLook.set(lookOffsetRef.current.x * 12, 1.2 + lookOffsetRef.current.y * 6, 16);
          povSeat.localToWorld(povLook);
          camera.position.copy(povEye);
          camera.up.set(0, 1, 0);
          camera.lookAt(povLook);
        } else {
          // Iconic Track Cam framing the entire red/yellow U-ramp & spinning disk!
          const orbit = 0.25 + lookOffsetRef.current.x * 1.4 + Math.sin(elapsed * 0.2) * 0.18;
          camera.position.set(
            Math.sin(orbit) * 28,
            10.5 + lookOffsetRef.current.y * 6,
            Math.cos(orbit) * 28
          );
          camera.up.set(0, 1, 0);
          camera.lookAt(pos.x * 0.45, Math.max(5.5, pos.y * 0.72), 0);
        }

        if (parkWorld) {
          parkWorld.ferrisWheel.rotation.z = elapsed * 0.16;
          parkWorld.bybExpress.update(dt, 1.0);
        }

        if (elapsed - lastHudTick > 0.08) {
          lastHudTick = elapsed;
          const rpm = Math.round((spinSpeed * 60) / (Math.PI * 2));
          const tiltDeg = Math.round(Math.abs(THREE.MathUtils.radToDeg(slopeAngle)));
          setHud({
            label1: 'Height',
            val1: `${Math.round(pos.y)}m`,
            label2: 'Spin',
            val2: `${rpm} RPM`,
            label3: 'Tilt',
            val3: `${tiltDeg}°`,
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
      if (typeof scene.userData.cleanupKeys === 'function') {
        scene.userData.cleanupKeys();
      }
      disposables.forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [rideId, season]);

  if (!rideId) return null;

  const activeIndex = RIDE_LIST.findIndex((r) => r.id === rideId);
  const activeMeta = RIDE_LIST[activeIndex] ?? RIDE_LIST[0];
  const nextRide = RIDE_LIST[((activeIndex >= 0 ? activeIndex : 0) + 1) % RIDE_LIST.length];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`3D Virtual Ride Experience: ${activeMeta.name}`}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#020a16]/95 p-0 sm:p-6"
    >
      <div className="relative w-full sm:max-w-6xl h-[100dvh] sm:h-[88vh] rounded-none sm:rounded-2xl overflow-hidden sm:border border-white/15 bg-[#031124] shadow-2xl flex flex-col">
        {/* Interactive 3D Viewport */}
        <div
          ref={canvasHostRef}
          onPointerDown={(e) => {
            const now = Date.now();
            if (now - lastTapRef.current < 300) {
              lookOffsetRef.current = { x: 0, y: 0 };
              setIsCameraOffCenter(false);
            }
            lastTapRef.current = now;
            isDraggingRef.current = true;
            lastPointerRef.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerMove={(e) => {
            if (!isDraggingRef.current) return;
            const dx = (e.clientX - lastPointerRef.current.x) * 0.004;
            const dy = (e.clientY - lastPointerRef.current.y) * 0.004;
            lastPointerRef.current = { x: e.clientX, y: e.clientY };
            const nextX = THREE.MathUtils.clamp(lookOffsetRef.current.x + dx, -1.5, 1.5);
            const nextY = THREE.MathUtils.clamp(lookOffsetRef.current.y - dy, -1.0, 1.0);
            lookOffsetRef.current = { x: nextX, y: nextY };
            if (showLookHint) setShowLookHint(false);
            if (Math.abs(nextX) > 0.14 || Math.abs(nextY) > 0.14) {
              setIsCameraOffCenter(true);
            }
          }}
          onPointerUp={() => {
            isDraggingRef.current = false;
          }}
          onPointerLeave={() => {
            isDraggingRef.current = false;
          }}
          className="absolute inset-0 w-full h-full touch-none cursor-grab active:cursor-grabbing"
        />

        {/* Top Bar: Single-Row Horizontally Swipeable Ride Switcher + Step Arrows + Quick Grid + Pinned Close */}
        <div
          className="relative z-10 px-3 pb-2 sm:p-5 bg-gradient-to-b from-[#031124]/90 via-[#031124]/45 to-transparent flex items-center gap-1.5 sm:gap-2 pointer-events-none"
          style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}
        >
          <div className="flex-1 min-w-0 flex items-center p-1 rounded-full bg-[#031124]/85 border border-white/15 pointer-events-auto">
            <button
              type="button"
              onClick={() => {
                const idx = RIDE_LIST.findIndex((r) => r.id === rideId);
                const prev = RIDE_LIST[(idx - 1 + RIDE_LIST.length) % RIDE_LIST.length];
                onSelectRide(prev.id);
              }}
              aria-label="Previous ride"
              className="w-10 h-10 sm:w-8 sm:h-8 rounded-full text-white/75 hover:text-white hover:bg-white/10 inline-flex items-center justify-center shrink-0 transition-colors"
            >
              <Icon name="chevron_left" size={16} />
            </button>

            <div
              className="flex-1 min-w-0 flex items-center gap-1.5 px-1.5 overflow-x-auto no-scrollbar scroll-smooth"
              style={{
                maskImage:
                  'linear-gradient(to right, transparent 0%, black 14px, black calc(100% - 14px), transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(to right, transparent 0%, black 14px, black calc(100% - 14px), transparent 100%)',
              }}
            >
              {RIDE_LIST.map((ride) => {
                const selected = ride.id === rideId;
                return (
                  <button
                    key={ride.id}
                    ref={(el) => {
                      rideButtonRefs.current[ride.id] = el;
                    }}
                    type="button"
                    onClick={() => onSelectRide(ride.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-label text-label-sm whitespace-nowrap shrink-0 transition-colors ${
                      selected
                        ? 'bg-accent-gold text-light-primary shadow-sm'
                        : 'text-white/80 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <Icon name={ride.icon} size={15} />
                    <span>{ride.shortName}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                const idx = RIDE_LIST.findIndex((r) => r.id === rideId);
                const next = RIDE_LIST[(idx + 1) % RIDE_LIST.length];
                onSelectRide(next.id);
              }}
              aria-label="Next ride"
              className="w-10 h-10 sm:w-8 sm:h-8 rounded-full text-white/75 hover:text-white hover:bg-white/10 inline-flex items-center justify-center shrink-0 transition-colors"
            >
              <Icon name="chevron_right" size={16} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            aria-label={soundEnabled ? 'Mute ride sound effects' : 'Enable ride sound effects'}
            aria-pressed={soundEnabled}
            title={soundEnabled ? 'Mute Ride Sound' : 'Enable Ride Sound'}
            className={`pointer-events-auto w-11 h-11 sm:w-9 sm:h-9 rounded-full border inline-flex items-center justify-center shrink-0 transition-colors ${
              soundEnabled
                ? 'bg-accent-sky text-light-primary border-accent-sky'
                : 'bg-[#031124]/85 border-white/20 text-white/85 hover:text-white'
            }`}
          >
            <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={16} />
          </button>

          <button
            type="button"
            onClick={() => setRideSheetOpen((prev) => !prev)}
            aria-label="All 10 rides"
            title="All 10 Rides"
            className={`pointer-events-auto w-11 h-11 sm:w-9 sm:h-9 rounded-full border inline-flex items-center justify-center shrink-0 transition-colors ${
              rideSheetOpen
                ? 'bg-accent-gold text-light-primary border-accent-gold'
                : 'bg-[#031124]/85 border-white/20 text-white/85 hover:text-white'
            }`}
          >
            <Icon name="grid_view" size={16} />
          </button>

          <button
            type="button"
            onClick={() => setHudHidden((prev) => !prev)}
            aria-label={hudHidden ? 'Show ride controls' : 'Hide ride controls'}
            title={hudHidden ? 'Show Controls' : 'Hide Controls'}
            className="pointer-events-auto w-11 h-11 sm:w-auto sm:h-auto sm:px-3 sm:py-2 rounded-full bg-[#031124]/85 border border-white/20 text-white/85 hover:text-white inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
          >
            <Icon name={hudHidden ? 'visibility' : 'visibility_off'} size={16} />
            <span className="hidden md:inline font-label text-label-sm">
              {hudHidden ? 'Show HUD' : 'Hide HUD'}
            </span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Exit 3D Ride Simulator"
            className="pointer-events-auto w-11 h-11 sm:w-auto sm:h-auto sm:px-4 sm:py-2 rounded-full bg-[#031124]/85 border border-white/20 text-white font-label text-label-sm hover:bg-light-secondary hover:border-light-secondary inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
          >
            <Icon name="close" size={16} />
            <span className="hidden sm:inline">Exit Ride</span>
          </button>
        </div>

        {/* Auto-fading Touch-Look Hint & Recenter Pill */}
        <div className="relative z-10 px-3 flex items-center justify-center gap-2 pointer-events-none">
          {showLookHint && !rideSheetOpen && (
            <span className="px-3 py-1 rounded-full bg-[#031124]/75 border border-white/15 text-white/85 font-mono text-[11px] tracking-wide">
              Drag to look 360° · Double-tap to recenter
            </span>
          )}
          {isCameraOffCenter && !showLookHint && !rideSheetOpen && (
            <button
              type="button"
              onClick={() => {
                lookOffsetRef.current = { x: 0, y: 0 };
                setIsCameraOffCenter(false);
              }}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#031124]/85 border border-accent-gold/45 text-accent-gold font-label text-label-sm shadow-md"
            >
              <Icon name="center_focus_strong" size={14} />
              <span>Recenter View</span>
            </button>
          )}
        </div>

        {/* Quick-Pick All 10 Rides Overlay Sheet (especially handy on mobile phones) */}
        {rideSheetOpen && (
          <div className="relative z-20 mx-3 mt-1 p-3 rounded-2xl bg-[#031124]/95 border border-white/20 shadow-2xl pointer-events-auto">
            <div className="flex items-center justify-between mb-2.5 px-1">
              <span className="font-mono text-[11px] uppercase tracking-wider text-accent-gold">
                Jump to Any Ride ({RIDE_LIST.length})
              </span>
              <button
                type="button"
                onClick={() => setRideSheetOpen(false)}
                aria-label="Close ride list"
                className="text-white/70 hover:text-white p-1"
              >
                <Icon name="close" size={15} />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {RIDE_LIST.map((ride) => {
                const selected = ride.id === rideId;
                return (
                  <button
                    key={ride.id}
                    type="button"
                    onClick={() => {
                      onSelectRide(ride.id);
                      setRideSheetOpen(false);
                    }}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border font-label text-label-sm text-left transition-colors ${
                      selected
                        ? 'bg-accent-gold text-light-primary border-accent-gold shadow-sm'
                        : 'bg-white/5 border-white/10 text-white/90 hover:bg-white/15'
                    }`}
                  >
                    <Icon name={ride.icon} size={16} />
                    <span className="truncate">{ride.shortName}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Mobile Touch Steering Pads for Space Bumpers */}
        {rideId === 'space-bumpers' && !hudHidden && !rideSheetOpen && (
          <div className="relative z-10 mt-auto px-4 pb-2 flex items-center justify-between pointer-events-none sm:hidden">
            <button
              type="button"
              aria-label="Steer Left"
              onPointerDown={() => {
                touchSteerRef.current = 1;
              }}
              onPointerUp={() => {
                touchSteerRef.current = 0;
              }}
              onPointerLeave={() => {
                touchSteerRef.current = 0;
              }}
              onPointerCancel={() => {
                touchSteerRef.current = 0;
              }}
              className="pointer-events-auto w-14 h-14 rounded-full bg-[#031124]/80 border-2 border-accent-sky/60 text-white active:bg-accent-sky active:text-light-primary inline-flex items-center justify-center shadow-lg select-none touch-none"
            >
              <Icon name="chevron_left" size={28} />
            </button>
            <span className="px-2.5 py-1 rounded-full bg-[#031124]/70 border border-white/15 font-mono text-[10px] uppercase tracking-wider text-accent-sky">
              Hold to Steer
            </span>
            <button
              type="button"
              aria-label="Steer Right"
              onPointerDown={() => {
                touchSteerRef.current = -1;
              }}
              onPointerUp={() => {
                touchSteerRef.current = 0;
              }}
              onPointerLeave={() => {
                touchSteerRef.current = 0;
              }}
              onPointerCancel={() => {
                touchSteerRef.current = 0;
              }}
              className="pointer-events-auto w-14 h-14 rounded-full bg-[#031124]/80 border-2 border-accent-sky/60 text-white active:bg-accent-sky active:text-light-primary inline-flex items-center justify-center shadow-lg select-none touch-none"
            >
              <Icon name="chevron_right" size={28} />
            </button>
          </div>
        )}

        {/* Bottom HUD & Interactive Ride Controls (compact on mobile, toggleable) */}
        {!hudHidden && (
          <div
            className={`relative z-10 ${rideId === 'space-bumpers' ? 'sm:mt-auto' : 'mt-auto'} px-3 pt-4 sm:p-6 bg-gradient-to-t from-[#031124]/95 via-[#031124]/65 to-transparent flex flex-col lg:flex-row lg:items-end justify-between gap-3 sm:gap-4 pointer-events-none`}
            style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
          >
            <div className="max-w-md pointer-events-auto">
              <span className="hidden sm:inline-flex items-center gap-2 font-mono text-label-sm uppercase tracking-wider text-accent-gold mb-1">
                <span className="w-2 h-2 rounded-full bg-light-secondary animate-pulse" />
                Blue Sky Virtual Ride Simulator · Drag to Look
              </span>
              <h3 className="font-headline text-title-lg sm:text-headline-md text-white leading-tight">
                {activeMeta.name}
              </h3>
              <p className="hidden sm:block text-body-sm text-white/80 mt-1">
                {activeMeta.tagline}
              </p>

              <div className="flex flex-wrap items-center gap-2 mt-2.5 sm:mt-4">
                <button
                  type="button"
                  onClick={() => setActionActive((prev) => !prev)}
                  className={`btn-sheen inline-flex items-center gap-1.5 px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-full font-label text-label-sm shadow-lg transition-all ${
                    actionActive
                      ? 'bg-light-secondary text-white'
                      : 'bg-accent-gold text-light-primary hover:brightness-105'
                  }`}
                >
                  <Icon name="bolt" size={15} />
                  <span>
                    {actionActive
                      ? activeMeta.primaryActionActiveLabel
                      : activeMeta.primaryActionLabel}
                  </span>
                </button>

                {(rideId === 'drop-tower' || rideId === 'spin-racer') && (
                  <button
                    type="button"
                    onClick={() => setDropPov((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-full border font-label text-label-sm transition-colors ${
                      dropPov
                        ? 'bg-accent-sky text-light-primary border-accent-sky'
                        : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                    }`}
                  >
                    <Icon name={dropPov ? 'videocam' : 'visibility'} size={15} />
                    <span>
                      {dropPov
                        ? rideId === 'spin-racer'
                          ? 'Track'
                          : 'Tower'
                        : 'Seat POV'}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setPaused((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-full bg-white/10 border border-white/20 text-white font-label text-label-sm hover:bg-white/20 transition-colors"
                >
                  <Icon name={paused ? 'play_arrow' : 'pause'} size={15} />
                  <span>{paused ? 'Resume' : 'Pause'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onBookPasses();
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-full bg-white/10 border border-accent-gold/40 text-accent-gold font-label text-label-sm hover:bg-accent-gold hover:text-light-primary transition-colors"
                >
                  <Icon name="confirmation_number" size={15} />
                  <span>Book Pass</span>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    const shareUrl = `${window.location.origin}${window.location.pathname}?ride=${rideId}`;
                    const shareData = {
                      title: `${activeMeta.name} — Blue Sky Theme Park 3D`,
                      text: `Try ${activeMeta.name} in 3D at Blue Sky Theme Park & Events Center (BYB Metro, Bayambang)!`,
                      url: shareUrl,
                    };
                    if (navigator.share) {
                      try {
                        await navigator.share(shareData);
                        return;
                      } catch {
                        // Fall through to clipboard copy if user cancels
                      }
                    }
                    try {
                      await navigator.clipboard.writeText(shareUrl);
                      setShareCopied(true);
                      window.setTimeout(() => setShareCopied(false), 2200);
                    } catch {
                      // Ignore clipboard permission errors
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-full bg-white/10 border border-white/20 text-white font-label text-label-sm hover:bg-white/20 transition-colors"
                >
                  <Icon name="share" size={15} />
                  <span>{shareCopied ? 'Link Copied!' : 'Share'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectRide(nextRide.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-full bg-accent-sky/20 border border-accent-sky/50 text-white font-label text-label-sm hover:bg-accent-sky hover:text-light-primary active:scale-[0.98] transition-all"
                >
                  <span>Next: {nextRide.shortName}</span>
                  <Icon name="chevron_right" size={15} />
                </button>
              </div>
            </div>

            {/* Live Simulator Telemetry */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 rounded-xl bg-[#031124]/90 border border-white/15 px-3 py-2.5 sm:p-4 text-white pointer-events-auto">
              <div className="flex flex-col">
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-300">
                  {hud.label1}
                </span>
                <span className="font-mono text-body-sm sm:text-title-lg text-accent-sky tabular-nums">
                  {hud.val1}
                </span>
              </div>
              <div className="flex flex-col border-l border-white/15 pl-2.5 sm:pl-3">
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-300">
                  {hud.label2}
                </span>
                <span className="font-mono text-body-sm sm:text-title-lg text-accent-gold tabular-nums">
                  {hud.val2}
                </span>
              </div>
              <div className="flex flex-col border-l border-white/15 pl-2.5 sm:pl-3">
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-300">
                  {hud.label3}
                </span>
                <span className="font-mono text-body-sm sm:text-title-lg text-white tabular-nums truncate">
                  {hud.val3}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
