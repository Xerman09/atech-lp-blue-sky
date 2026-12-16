import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { SeasonId } from '../utils/season';

type CameraMode = 'chase' | 'pov';

interface GlobalRollercoasterBackgroundProps {
  season: SeasonId;
  onProgressChange?: (progress: number) => void;
}

function createGlowTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.3, 'rgba(243, 162, 87, 0.75)');
    grad.addColorStop(1, 'rgba(243, 162, 87, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

function buildTrackCurve(): THREE.CatmullRomCurve3 {
  // Monotonic angular perimeter layout -> guaranteed never to self-intersect
  const specs: [number, number, number][] = [
    [0, 50, 4.0],
    [24, 52, 10.0],
    [48, 54, 21.5],
    [72, 50, 29.0],
    [96, 44, 15.0],
    [120, 47, 5.0],
    [146, 54, 19.0],
    [172, 52, 6.5],
    [198, 43, 15.0],
    [224, 42, 10.5],
    [250, 50, 5.5],
    [276, 54, 14.0],
    [302, 50, 6.0],
    [328, 48, 10.0],
    [346, 49, 4.8],
  ];
  const points = specs.map(([deg, r, y]) => {
    const rad = THREE.MathUtils.degToRad(deg);
    return new THREE.Vector3(Math.cos(rad) * r, y, Math.sin(rad) * r);
  });
  return new THREE.CatmullRomCurve3(points, true, 'catmullrom', 0.45);
}

function computeStabilizedFrames(curve: THREE.CatmullRomCurve3, segments: number) {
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
    const prevTan = tangents[(i - 1 + segments) % segments];
    const nextTan = tangents[(i + 1) % segments];

    const baseRight = new THREE.Vector3().crossVectors(tan, worldUp);
    if (baseRight.lengthSq() < 0.0001) {
      baseRight.set(1, 0, 0);
    } else {
      baseRight.normalize();
    }
    const baseUp = new THREE.Vector3().crossVectors(baseRight, tan).normalize();

    const deltaTan = new THREE.Vector3().subVectors(nextTan, prevTan);
    const lateralCurve = deltaTan.dot(baseRight);
    const bankAngle = THREE.MathUtils.clamp(-lateralCurve * 4.2, -0.52, 0.52);

    const bankQuat = new THREE.Quaternion().setFromAxisAngle(tan, bankAngle);
    const right = baseRight.clone().applyQuaternion(bankQuat).normalize();
    const up = baseUp.clone().applyQuaternion(bankQuat).normalize();

    rights.push(right);
    ups.push(up);
  }

  return { positions, tangents, rights, ups };
}

function buildFerrisWheel(): { group: THREE.Group; wheel: THREE.Group } {
  const group = new THREE.Group();
  const wheel = new THREE.Group();
  const radius = 16;

  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xe6f0ff,
    metalness: 0.75,
    roughness: 0.25,
    emissive: 0x1a4478,
    emissiveIntensity: 0.45,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf3a257,
    emissive: 0xf3a257,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });

  const spokeMat = new THREE.MeshStandardMaterial({
    color: 0x81a9dd,
    metalness: 0.7,
    roughness: 0.3,
    emissive: 0x2a4f85,
    emissiveIntensity: 0.3,
  });

  const rimGeo = new THREE.TorusGeometry(radius, 0.28, 10, 48);
  const frontRim = new THREE.Mesh(rimGeo, rimMat);
  frontRim.position.z = 1.4;
  const backRim = new THREE.Mesh(rimGeo, rimMat);
  backRim.position.z = -1.4;
  wheel.add(frontRim, backRim);

  const innerRimGeo = new THREE.TorusGeometry(radius * 0.62, 0.14, 8, 36);
  const innerFront = new THREE.Mesh(innerRimGeo, goldMat);
  innerFront.position.z = 1.2;
  const innerBack = new THREE.Mesh(innerRimGeo, goldMat);
  innerBack.position.z = -1.2;
  wheel.add(innerFront, innerBack);

  const spokeCount = 16;
  const spokeGeo = new THREE.CylinderGeometry(0.08, 0.08, radius * 2, 6);
  const gondolaGeo = new THREE.BoxGeometry(1.1, 1.3, 1.8);
  const gondolaMat = new THREE.MeshStandardMaterial({
    color: 0xffdcc1,
    emissive: 0xf3a257,
    emissiveIntensity: 0.75,
    roughness: 0.3,
  });

  for (let i = 0; i < spokeCount; i++) {
    const angle = (i / spokeCount) * Math.PI * 2;
    const spoke = new THREE.Mesh(spokeGeo, spokeMat);
    spoke.rotation.z = angle;
    wheel.add(spoke);

    const gondola = new THREE.Mesh(gondolaGeo, gondolaMat);
    gondola.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
    wheel.add(gondola);
  }

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 3.6, 20), goldMat);
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);

  wheel.position.y = 20;
  group.add(wheel);

  const legMat = new THREE.MeshStandardMaterial({
    color: 0x0e2a4a,
    metalness: 0.8,
    roughness: 0.35,
  });
  const legGeo = new THREE.CylinderGeometry(0.42, 0.65, 24, 8);
  const legOffsets = [
    [-5.5, 2.5, 0.24],
    [5.5, 2.5, -0.24],
    [-5.5, -2.5, 0.24],
    [5.5, -2.5, -0.24],
  ];
  for (const [x, z, rotZ] of legOffsets) {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(x, 9, z);
    leg.rotation.z = rotZ;
    group.add(leg);
  }

  return { group, wheel };
}

function buildChristmasTree(): THREE.Group {
  const tree = new THREE.Group();

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3d1e00, roughness: 0.9 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.3, 4.5, 10), trunkMat);
  trunk.position.y = 2.25;
  tree.add(trunk);

  const foliageMat = new THREE.MeshStandardMaterial({
    color: 0x0b4a2f,
    roughness: 0.65,
    metalness: 0.15,
    emissive: 0x041f14,
    emissiveIntensity: 0.4,
  });

  const tiers = [
    { radius: 7.2, height: 10, y: 8.5 },
    { radius: 5.6, height: 8.5, y: 14.2 },
    { radius: 4.0, height: 7.0, y: 19.2 },
    { radius: 2.3, height: 5.2, y: 23.4 },
  ];

  const goldBulbMat = new THREE.MeshBasicMaterial({ color: 0xf3a257 });
  const redBulbMat = new THREE.MeshBasicMaterial({ color: 0xff4b3e });
  const bulbGeo = new THREE.SphereGeometry(0.22, 8, 8);

  tiers.forEach((tier, tIdx) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(tier.radius, tier.height, 14), foliageMat);
    cone.position.y = tier.y;
    tree.add(cone);

    const ornamentCount = 10 - tIdx * 2;
    for (let i = 0; i < ornamentCount; i++) {
      const angle = (i / ornamentCount) * Math.PI * 2 + tIdx * 0.5;
      const bulb = new THREE.Mesh(bulbGeo, i % 2 === 0 ? goldBulbMat : redBulbMat);
      bulb.position.set(
        Math.cos(angle) * (tier.radius * 0.88),
        tier.y - tier.height * 0.36,
        Math.sin(angle) * (tier.radius * 0.88)
      );
      tree.add(bulb);
    }
  });

  const starMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), starMat);
  star.position.y = 26.8;
  tree.add(star);

  const treeGlow = new THREE.PointLight(0xf3a257, 28, 36, 1.5);
  treeGlow.position.set(0, 26.5, 0);
  tree.add(treeGlow);

  return tree;
}

function buildCoasterCar(isLead: boolean): THREE.Group {
  const car = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: isLead ? 0xb6240e : 0x00274a,
    metalness: 0.65,
    roughness: 0.22,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf3a257,
    metalness: 0.85,
    roughness: 0.2,
    emissive: 0x6b3a08,
    emissiveIntensity: 0.35,
  });

  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x0d1522,
    metalness: 0.4,
    roughness: 0.5,
  });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.72, 2.3), bodyMat);
  hull.position.y = 0.62;
  car.add(hull);

  if (isLead) {
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.78, 1.2, 16), bodyMat);
    nose.rotation.x = Math.PI / 2;
    nose.scale.set(1, 1, 0.55);
    nose.position.set(0, 0.55, 1.55);
    car.add(nose);

    const lightMat = new THREE.MeshBasicMaterial({ color: 0xfff5d6 });
    const leftLight = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), lightMat);
    leftLight.position.set(-0.45, 0.62, 1.5);
    const rightLight = leftLight.clone();
    rightLight.position.x = 0.45;
    car.add(leftLight, rightLight);
  }

  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.12, 2.32), goldMat);
  trim.position.y = 0.72;
  car.add(trim);

  const seatBack = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.55, 0.24), darkMat);
  seatBack.position.set(0, 1.12, -0.65);
  car.add(seatBack);

  const lapBar = new THREE.Mesh(
    new THREE.TorusGeometry(0.45, 0.05, 8, 16, Math.PI),
    goldMat
  );
  lapBar.position.set(0, 1.02, 0.35);
  car.add(lapBar);

  const underglow = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.08, 1.9),
    new THREE.MeshBasicMaterial({ color: 0x81a9dd })
  );
  underglow.position.y = 0.22;
  car.add(underglow);

  return car;
}

export function GlobalRollercoasterBackground({
  season,
  onProgressChange,
}: GlobalRollercoasterBackgroundProps) {
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const cameraModeRef = useRef<CameraMode>('chase');
  const autoCruiseRef = useRef(false);
  const seasonRef = useRef<SeasonId>(season);
  const christmasTreeRef = useRef<THREE.Group | null>(null);
  const onProgressRef = useRef(onProgressChange);

  const [cameraMode, setCameraMode] = useState<CameraMode>('chase');
  const [autoCruise, setAutoCruise] = useState(false);
  const [hudExpanded, setHudExpanded] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [telemetry, setTelemetry] = useState({ altitude: 8, speed: 34, gForce: 1.0 });

  useEffect(() => {
    onProgressRef.current = onProgressChange;
  }, [onProgressChange]);

  useEffect(() => {
    cameraModeRef.current = cameraMode;
  }, [cameraMode]);

  useEffect(() => {
    autoCruiseRef.current = autoCruise;
  }, [autoCruise]);

  useEffect(() => {
    seasonRef.current = season;
    if (christmasTreeRef.current) {
      christmasTreeRef.current.visible = season === 'christmas';
    }
  }, [season]);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x031124);
    scene.fog = new THREE.FogExp2(0x04152c, 0.0078);

    const camera = new THREE.PerspectiveCamera(
      56,
      window.innerWidth / window.innerHeight,
      0.2,
      420
    );

    const hemiLight = new THREE.HemisphereLight(0x81a9dd, 0x0a1c36, 1.15);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xf3a257, 2.3);
    sunLight.position.set(45, 55, -35);
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0x81a9dd, 1.05);
    fillLight.position.set(-40, 25, 35);
    scene.add(fillLight);

    const trainSpot = new THREE.PointLight(0xffcf87, 36, 34, 1.6);
    scene.add(trainSpot);

    const curve = buildTrackCurve();
    const trackSegments = 260;
    const frames = computeStabilizedFrames(curve, trackSegments);
    const railHalfWidth = 0.72;

    const leftPoints: THREE.Vector3[] = [];
    const rightPoints: THREE.Vector3[] = [];
    const spinePoints: THREE.Vector3[] = [];

    for (let i = 0; i < trackSegments; i++) {
      const p = frames.positions[i];
      const r = frames.rights[i];
      const u = frames.ups[i];
      leftPoints.push(p.clone().addScaledVector(r, -railHalfWidth));
      rightPoints.push(p.clone().addScaledVector(r, railHalfWidth));
      spinePoints.push(p.clone().addScaledVector(u, -0.58));
    }

    const leftCurve = new THREE.CatmullRomCurve3(leftPoints, true);
    const rightCurve = new THREE.CatmullRomCurve3(rightPoints, true);
    const spineCurve = new THREE.CatmullRomCurve3(spinePoints, true);

    const railMat = new THREE.MeshStandardMaterial({
      color: 0xd6361b,
      metalness: 0.82,
      roughness: 0.22,
      emissive: 0x380800,
      emissiveIntensity: 0.35,
    });

    const spineMat = new THREE.MeshStandardMaterial({
      color: 0x163963,
      metalness: 0.85,
      roughness: 0.28,
    });

    const leftRail = new THREE.Mesh(
      new THREE.TubeGeometry(leftCurve, 320, 0.14, 10, true),
      railMat
    );
    const rightRail = new THREE.Mesh(
      new THREE.TubeGeometry(rightCurve, 320, 0.14, 10, true),
      railMat
    );
    const spineTube = new THREE.Mesh(
      new THREE.TubeGeometry(spineCurve, 320, 0.24, 10, true),
      spineMat
    );
    scene.add(leftRail, rightRail, spineTube);

    const tieCount = 180;
    const tieGeo = new THREE.BoxGeometry(railHalfWidth * 2.25, 0.14, 0.22);
    const tieMat = new THREE.MeshStandardMaterial({
      color: 0x224c7d,
      metalness: 0.75,
      roughness: 0.3,
    });
    const tiesMesh = new THREE.InstancedMesh(tieGeo, tieMat, tieCount);

    const ledGeo = new THREE.SphereGeometry(0.11, 8, 8);
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xf3a257 });
    const ledsMesh = new THREE.InstancedMesh(ledGeo, ledMat, tieCount);

    const dummy = new THREE.Object3D();
    const basis = new THREE.Matrix4();

    for (let i = 0; i < tieCount; i++) {
      const idx = Math.floor((i / tieCount) * trackSegments);
      const pos = frames.positions[idx];
      const right = frames.rights[idx];
      const up = frames.ups[idx];
      const tan = frames.tangents[idx];

      basis.makeBasis(right, up, tan);
      dummy.position.copy(pos).addScaledVector(up, -0.22);
      dummy.quaternion.setFromRotationMatrix(basis);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      tiesMesh.setMatrixAt(i, dummy.matrix);

      const side = i % 2 === 0 ? 1 : -1;
      dummy.position
        .copy(pos)
        .addScaledVector(right, side * (railHalfWidth + 0.16))
        .addScaledVector(up, -0.15);
      dummy.updateMatrix();
      ledsMesh.setMatrixAt(i, dummy.matrix);
    }
    scene.add(tiesMesh, ledsMesh);

    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x0c2440,
      metalness: 0.75,
      roughness: 0.4,
    });
    const pillarStep = 12;
    const groundY = -2;
    for (let i = 0; i < trackSegments; i += pillarStep) {
      const p = frames.positions[i];
      const height = p.y - groundY - 0.5;
      if (height > 1.2) {
        const pillar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.34, height, 8),
          pillarMat
        );
        pillar.position.set(p.x, groundY + height / 2, p.z);
        scene.add(pillar);
      }
    }

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(380, 380),
      new THREE.MeshStandardMaterial({
        color: 0x051428,
        roughness: 0.85,
        metalness: 0.2,
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = groundY;
    scene.add(ground);

    const grid = new THREE.GridHelper(260, 52, 0x1b4678, 0x0a2240);
    grid.position.y = groundY + 0.04;
    scene.add(grid);

    const ferris = buildFerrisWheel();
    ferris.group.position.set(-28, groundY, -54);
    ferris.group.rotation.y = 0.45;
    scene.add(ferris.group);

    const christmasTree = buildChristmasTree();
    christmasTree.position.set(22, groundY, -46);
    christmasTree.visible = seasonRef.current === 'christmas';
    christmasTreeRef.current = christmasTree;
    scene.add(christmasTree);

    const particleCount = 650;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 220;
      particlePositions[i * 3 + 1] = Math.random() * 75 + 2;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 220;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const glowTexture = createGlowTexture();
    const particles = new THREE.Points(
      particleGeo,
      new THREE.PointsMaterial({
        size: 1.4,
        map: glowTexture,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    scene.add(particles);

    const carCount = 5;
    const cars: THREE.Group[] = [];
    for (let i = 0; i < carCount; i++) {
      const car = buildCoasterCar(i === 0);
      scene.add(car);
      cars.push(car);
    }

    const sampleFrame = (rawT: number) => {
      const t = ((rawT % 1) + 1) % 1;
      const fIdx = t * trackSegments;
      const i0 = Math.floor(fIdx) % trackSegments;
      const i1 = (i0 + 1) % trackSegments;
      const alpha = fIdx - Math.floor(fIdx);

      const pos = new THREE.Vector3().lerpVectors(frames.positions[i0], frames.positions[i1], alpha);
      const tan = new THREE.Vector3()
        .lerpVectors(frames.tangents[i0], frames.tangents[i1], alpha)
        .normalize();
      const right = new THREE.Vector3()
        .lerpVectors(frames.rights[i0], frames.rights[i1], alpha)
        .normalize();
      const up = new THREE.Vector3()
        .lerpVectors(frames.ups[i0], frames.ups[i1], alpha)
        .normalize();

      return { pos, tan, right, up };
    };

    let targetScroll = 0;
    let smoothedProgress = 0;
    let cruiseOffset = 0;
    let lastHudUpdate = 0;
    let rafId = 0;

    // Bind rollercoaster progress across the ENTIRE website scroll (0% at top -> 100% at footer)
    const readFullPageScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      targetScroll = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
    };

    readFullPageScroll();
    window.addEventListener('scroll', readFullPageScroll, { passive: true });

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      readFullPageScroll();
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    const carMatrix = new THREE.Matrix4();
    const smoothCamPos = new THREE.Vector3(-42, 16, 36);
    const smoothLookAt = new THREE.Vector3(-24, 8, 12);

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (autoCruiseRef.current) {
        cruiseOffset = (cruiseOffset + dt * 0.055) % 1;
      }

      const desiredProgress = autoCruiseRef.current ? cruiseOffset : targetScroll;
      const diff = desiredProgress - smoothedProgress;
      if (Math.abs(diff) > 0.5) {
        smoothedProgress = desiredProgress;
      } else {
        smoothedProgress += diff * Math.min(1, dt * 6.0);
      }

      const carSpacing = 0.0145;
      let leadFrame = sampleFrame(smoothedProgress);

      for (let i = 0; i < carCount; i++) {
        const carT = smoothedProgress - i * carSpacing;
        const f = sampleFrame(carT);
        if (i === 0) leadFrame = f;

        carMatrix.makeBasis(f.right, f.up, f.tan);
        cars[i].position.copy(f.pos).addScaledVector(f.up, 0.1);
        cars[i].quaternion.setFromRotationMatrix(carMatrix);
      }

      trainSpot.position
        .copy(leadFrame.pos)
        .addScaledVector(leadFrame.tan, 4.5)
        .addScaledVector(leadFrame.up, 2.2);

      if (cameraModeRef.current === 'pov') {
        const aheadFrame = sampleFrame(smoothedProgress + 0.032);
        const desiredPos = leadFrame.pos
          .clone()
          .addScaledVector(leadFrame.up, 1.85)
          .addScaledVector(leadFrame.tan, 0.9);
        const desiredLook = aheadFrame.pos.clone().addScaledVector(aheadFrame.up, 1.2);

        smoothCamPos.lerp(desiredPos, Math.min(1, dt * 10));
        smoothLookAt.lerp(desiredLook, Math.min(1, dt * 10));
        camera.position.copy(smoothCamPos);
        camera.up.lerp(leadFrame.up, Math.min(1, dt * 6));
        camera.lookAt(smoothLookAt);
      } else {
        const angle = smoothedProgress * Math.PI * 2.1 + 0.55;
        const sideOffset = Math.sin(angle) * 11.0;
        const backOffset = -12.0 - Math.cos(angle) * 2.5;
        const heightOffset = 6.0 + Math.sin(elapsed * 0.45) * 0.6;

        const desiredPos = leadFrame.pos
          .clone()
          .addScaledVector(leadFrame.tan, backOffset)
          .addScaledVector(leadFrame.right, sideOffset)
          .add(new THREE.Vector3(0, heightOffset, 0));
        desiredPos.y = Math.max(desiredPos.y, 2.2);

        const desiredLook = leadFrame.pos
          .clone()
          .addScaledVector(leadFrame.tan, 5.5)
          .add(new THREE.Vector3(0, 1.1, 0));

        smoothCamPos.lerp(desiredPos, Math.min(1, dt * 4.5));
        smoothLookAt.lerp(desiredLook, Math.min(1, dt * 5.5));
        camera.position.copy(smoothCamPos);
        camera.up.lerp(new THREE.Vector3(0, 1, 0), Math.min(1, dt * 5));
        camera.lookAt(smoothLookAt);
      }

      ferris.wheel.rotation.z = elapsed * 0.14;
      particles.rotation.y = elapsed * 0.015;

      if (seasonRef.current === 'christmas') {
        const posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < particleCount; i++) {
          let y = posAttr.getY(i) - dt * 3.8;
          if (y < 0) y = 76;
          posAttr.setY(i, y);
        }
        posAttr.needsUpdate = true;
      }

      if (elapsed - lastHudUpdate > 0.065) {
        lastHudUpdate = elapsed;
        const displayProgress = autoCruiseRef.current ? smoothedProgress : targetScroll;
        const altitudeMeters = Math.round(THREE.MathUtils.mapLinear(leadFrame.pos.y, 3, 27, 8, 50));
        const speedKmh = Math.round(THREE.MathUtils.mapLinear(leadFrame.pos.y, 27, 3, 26, 74));
        const gForce = Number(
          (1.0 + Math.abs(leadFrame.tan.y) * 1.4 + (speedKmh > 55 ? 0.6 : 0.1)).toFixed(1)
        );
        setScrollProgress(displayProgress);
        setTelemetry({ altitude: altitudeMeters, speed: speedKmh, gForce });
        onProgressRef.current?.(displayProgress);
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', readFullPageScroll);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      glowTexture.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <>
      {/* Persistent Full-Site 3D WebGL Rollercoaster Canvas */}
      <div
        ref={canvasHostRef}
        aria-hidden="true"
        className="fixed inset-0 z-0 w-screen h-screen pointer-events-none"
      />

      {/* Persistent Floating 3D Coaster Telemetry & Camera Dock */}
      <aside
        aria-label="Live 3D Rollercoaster Controls"
        className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2"
      >
        {hudExpanded ? (
          <div className="rounded-2xl bg-[#031124]/85 backdrop-blur-xl border border-white/15 p-3.5 text-white shadow-2xl w-[280px] sm:w-[310px]">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="inline-flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-accent-gold animate-pulse" />
                <span className="font-mono text-[11px] uppercase tracking-wider text-accent-gold">
                  {season === 'christmas' ? '3D Holiday Coaster' : 'Live 3D Coaster'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setHudExpanded(false)}
                aria-label="Minimize 3D coaster HUD"
                className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/75 hover:text-white transition-colors"
              >
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  close_fullscreen
                </span>
              </button>
            </div>

            {/* Live Telemetry Row */}
            <div className="grid grid-cols-3 gap-2 mb-3 text-center rounded-xl bg-white/5 border border-white/10 py-2 px-1.5">
              <div>
                <span className="font-mono text-[10px] uppercase text-white/55 block">Alt</span>
                <span className="font-mono text-body-sm text-accent-sky tabular-nums">
                  {telemetry.altitude}m
                </span>
              </div>
              <div className="border-x border-white/10">
                <span className="font-mono text-[10px] uppercase text-white/55 block">Speed</span>
                <span className="font-mono text-body-sm text-accent-gold tabular-nums">
                  {telemetry.speed} km/h
                </span>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase text-white/55 block">Force</span>
                <span className="font-mono text-body-sm text-white tabular-nums">
                  {telemetry.gForce.toFixed(1)}G
                </span>
              </div>
            </div>

            {/* Full-Page Track Progress */}
            <div className="flex items-center gap-2.5 mb-3">
              <div className="flex-1 h-1.5 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-accent-sky via-accent-gold to-light-secondary transition-[width] duration-75"
                  style={{ width: `${Math.round(scrollProgress * 100)}%` }}
                />
              </div>
              <span className="font-mono text-[11px] text-white/75 tabular-nums w-8 text-right">
                {Math.round(scrollProgress * 100)}%
              </span>
            </div>

            {/* Camera & Auto-Ride Controls */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCameraMode('chase')}
                className={`flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-full font-label text-label-sm transition-colors ${
                  cameraMode === 'chase'
                    ? 'bg-accent-gold text-light-primary'
                    : 'bg-white/10 text-white/80 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  videocam
                </span>
                <span>Chase</span>
              </button>
              <button
                type="button"
                onClick={() => setCameraMode('pov')}
                className={`flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-full font-label text-label-sm transition-colors ${
                  cameraMode === 'pov'
                    ? 'bg-accent-gold text-light-primary'
                    : 'bg-white/10 text-white/80 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  visibility
                </span>
                <span>POV</span>
              </button>
              <button
                type="button"
                onClick={() => setAutoCruise((prev) => !prev)}
                className={`flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-full font-label text-label-sm transition-colors ${
                  autoCruise
                    ? 'bg-light-secondary text-white'
                    : 'bg-white/10 text-white/80 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  {autoCruise ? 'pause' : 'play_arrow'}
                </span>
                <span>{autoCruise ? 'Pause' : 'Auto'}</span>
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setHudExpanded(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#031124]/90 backdrop-blur-xl border border-accent-gold/40 text-white font-mono text-label-sm shadow-xl hover:brightness-110 transition-all"
          >
            <span className="w-2 h-2 rounded-full bg-accent-gold animate-pulse" />
            <span>3D Coaster · {Math.round(scrollProgress * 100)}%</span>
          </button>
        )}
      </aside>
    </>
  );
}
