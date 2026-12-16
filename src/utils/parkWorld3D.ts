import * as THREE from 'three';
import { SeasonId } from './season';

function createMarqueeTexture(text: string, accentColor: string, bgColor = '#041a36'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 112);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 52px "Quicksand", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = accentColor;
    ctx.shadowBlur = 18;
    ctx.fillText(text, 256, 66);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createParkGroundTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Warm tropical Pangasinan twilight emerald grass base
    ctx.fillStyle = '#194531';
    ctx.fillRect(0, 0, size, size);

    // Subtle landscaped lawn patches & open meadow between BYB Metro and St. Vincent Ferrer
    ctx.fillStyle = '#20563c';
    for (let i = 0; i < 36; i++) {
      const x = (i * 173) % size;
      const y = (i * 251) % size;
      ctx.beginPath();
      ctx.arc(x, y, 52 + (i % 4) * 20, 0, Math.PI * 2);
      ctx.fill();
    }

    // Real Bani Brgy Rd curving along the West -> Southwest edge (matching satellite map)
    ctx.strokeStyle = '#2a3545';
    ctx.lineWidth = 36;
    ctx.beginPath();
    ctx.moveTo(size * 0.24, 0);
    ctx.quadraticCurveTo(size * 0.08, size * 0.36, size * 0.28, size * 0.72);
    ctx.lineTo(size * 0.56, size);
    ctx.stroke();

    // Dashed centerline on Bani Brgy Rd
    ctx.strokeStyle = '#f3b35c';
    ctx.lineWidth = 3;
    ctx.setLineDash([16, 16]);
    ctx.beginPath();
    ctx.moveTo(size * 0.24, 0);
    ctx.quadraticCurveTo(size * 0.08, size * 0.36, size * 0.28, size * 0.72);
    ctx.lineTo(size * 0.56, size);
    ctx.stroke();
    ctx.setLineDash([]);

    // BYB Metro & Blue Sky Theme Park NW -> SE diagonal promenade spine
    ctx.save();
    ctx.translate(size * 0.48, size * 0.5);
    ctx.rotate(-0.52);
    ctx.fillStyle = '#334257';
    ctx.fillRect(-58, -260, 116, 520);
    ctx.restore();

    // Central paved Blue Sky Theme Park circular ride plaza
    ctx.fillStyle = '#3a495e';
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 130, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#9db3cc';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 112, 0, Math.PI * 2);
    ctx.stroke();

    // Connecting avenue east across the open meadow to St. Vincent Ferrer Prayer Park
    ctx.strokeStyle = '#364559';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(size * 0.58, size * 0.52);
    ctx.quadraticCurveTo(size * 0.74, size * 0.50, size * 0.86, size * 0.54);
    ctx.stroke();

    // St. Vincent Ferrer Prayer Park circular sanctuary plaza on the East side
    ctx.fillStyle = '#474642';
    ctx.beginPath();
    ctx.arc(size * 0.85, size * 0.54, 62, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function buildTropicalPalm(): THREE.Group {
  const palm = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3b281c, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x164a32, roughness: 0.75 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 6.2, 7), trunkMat);
  trunk.position.y = 3.1;
  trunk.rotation.z = 0.06;
  palm.add(trunk);

  const frondGeo = new THREE.ConeGeometry(0.55, 3.2, 5);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const frond = new THREE.Mesh(frondGeo, leafMat);
    frond.position.set(Math.cos(a) * 1.15, 6.0, Math.sin(a) * 1.15);
    frond.rotation.z = -Math.cos(a) * 1.15;
    frond.rotation.x = Math.sin(a) * 1.15;
    palm.add(frond);
  }
  return palm;
}

export interface ParkWorldHandles {
  group: THREE.Group;
  ferrisWheel: THREE.Group;
  christmasTree: THREE.Group;
  bybExpress: {
    curve: THREE.CatmullRomCurve3;
    cars: THREE.Group[];
    progress: number;
    update: (dt: number, speedMult?: number) => void;
  };
  textures: THREE.Texture[];
}

/**
 * Builds the 3D grounds of Blue Sky Theme Park & Events Center at BYB Metro, Bayambang:
 * - Landscaped emerald lawns, paved circular promenade & Bani Barangay Road
 * - Illuminated "BLUE SKY" Grand Entrance Archway
 * - 50m Giant Ferris Wheel landmark
 * - 800-Seat Events Center Grand Pavilion
 * - Snow World frosted winter attraction hall
 * - BYB Metro SME food stalls & dining row
 * - Distant St. Vincent Ferrer Bamboo Statue monument on the Bayambang horizon
 * - Tropical palms, plaza lamp posts, and seasonal Giant Christmas Tree
 */
export function buildBlueSkyParkWorld(season: SeasonId, groundY = 0): ParkWorldHandles {
  const group = new THREE.Group();
  const textures: THREE.Texture[] = [];

  // 1. Landscaped Ground & Promenade + Distant Pangasinan Rolling Hills
  const groundTex = createParkGroundTexture();
  textures.push(groundTex);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(380, 380),
    new THREE.MeshStandardMaterial({
      map: groundTex,
      roughness: 0.85,
      metalness: 0.05,
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = groundY;
  group.add(ground);

  // Smooth, organic rolling Pangasinan mountain ridges along the distant horizon (no sharp cones!)
  const hillMat = new THREE.MeshStandardMaterial({
    color: 0x0f2b22,
    roughness: 0.95,
    metalness: 0.0,
  });
  const hillGeo = new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const dist = 152 + (i % 3) * 16;
    const hill = new THREE.Mesh(hillGeo, hillMat);
    const sx = 34 + (i % 4) * 12;
    const sy = 10 + (i % 3) * 6;
    const sz = 28 + (i % 3) * 10;
    hill.scale.set(sx, sy, sz);
    hill.position.set(Math.cos(a) * dist, groundY - 1.5, Math.sin(a) * dist);
    hill.rotation.y = a;
    group.add(hill);
  }

  // 2. Illuminated "BLUE SKY" Grand Entrance Archway (along promenade south side)
  const archGroup = new THREE.Group();
  const pillarMat = new THREE.MeshStandardMaterial({
    color: 0x0a3d6b,
    metalness: 0.5,
    roughness: 0.35,
  });
  const archGoldMat = new THREE.MeshStandardMaterial({
    color: 0xf3a257,
    emissive: 0x99530c,
    emissiveIntensity: 0.55,
    metalness: 0.8,
    roughness: 0.2,
  });
  const leftCol = new THREE.Mesh(new THREE.BoxGeometry(1.6, 10, 1.6), pillarMat);
  leftCol.position.set(-7.5, 5, 0);
  const rightCol = leftCol.clone();
  rightCol.position.x = 7.5;
  const headerBeam = new THREE.Mesh(new THREE.BoxGeometry(17.5, 3.2, 1.8), pillarMat);
  headerBeam.position.set(0, 10.6, 0);
  const archTrim = new THREE.Mesh(new THREE.TorusGeometry(7.5, 0.25, 8, 28, Math.PI), archGoldMat);
  archTrim.position.set(0, 6.5, 0);

  const blueSkySignTex = createMarqueeTexture('BLUE SKY', '#F3A257', '#00274A');
  textures.push(blueSkySignTex);
  const signPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(14.5, 2.6),
    new THREE.MeshBasicMaterial({ map: blueSkySignTex, side: THREE.DoubleSide })
  );
  signPlane.position.set(0, 10.6, 0.96);
  const signBack = signPlane.clone();
  signBack.position.z = -0.96;
  signBack.rotation.y = Math.PI;
  archGroup.add(leftCol, rightCol, headerBeam, archTrim, signPlane, signBack);
  // Aligned at the South-West entrance off Bani Brgy Rd (outside coaster corridor)
  archGroup.position.set(-22, groundY, 82);
  archGroup.rotation.y = 0.52;
  group.add(archGroup);

  // 3. 50m Giant Ferris Wheel (Iconic Centerpiece)
  const ferrisGroup = new THREE.Group();
  const ferrisWheel = new THREE.Group();
  const radius = 18;

  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xe6f0ff,
    metalness: 0.72,
    roughness: 0.24,
    emissive: 0x204b85,
    emissiveIntensity: 0.55,
  });
  const goldBasicMat = new THREE.MeshBasicMaterial({ color: 0xf3a257 });
  const spokeMat = new THREE.MeshStandardMaterial({
    color: 0x81a9dd,
    metalness: 0.65,
    roughness: 0.3,
  });

  const rimGeo = new THREE.TorusGeometry(radius, 0.28, 8, 42);
  const fRim = new THREE.Mesh(rimGeo, rimMat);
  fRim.position.z = 1.5;
  const bRim = new THREE.Mesh(rimGeo, rimMat);
  bRim.position.z = -1.5;
  ferrisWheel.add(fRim, bRim);

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.62, 0.14, 8, 32),
    goldBasicMat
  );
  ferrisWheel.add(innerRing);

  const spokeGeo = new THREE.CylinderGeometry(0.08, 0.08, radius * 2, 6);
  const cabGeo = new THREE.BoxGeometry(1.2, 1.4, 2.0);
  const cabMat = new THREE.MeshStandardMaterial({
    color: 0xffdcc1,
    emissive: 0xf3a257,
    emissiveIntensity: 0.85,
  });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const spoke = new THREE.Mesh(spokeGeo, spokeMat);
    spoke.rotation.z = a;
    ferrisWheel.add(spoke);
    const cab = new THREE.Mesh(cabGeo, cabMat);
    cab.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
    ferrisWheel.add(cab);
  }
  ferrisWheel.position.y = 22;
  ferrisGroup.add(ferrisWheel);

  const legMat = new THREE.MeshStandardMaterial({ color: 0x102c4d, metalness: 0.8, roughness: 0.35 });
  const legGeo = new THREE.CylinderGeometry(0.45, 0.72, 26, 8);
  for (const [x, z, rotZ] of [
    [-6.0, 2.5, 0.24],
    [6.0, 2.5, -0.24],
    [-6.0, -2.5, 0.24],
    [6.0, -2.5, -0.24],
  ]) {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(x, 10.5, z);
    leg.rotation.z = rotZ;
    ferrisGroup.add(leg);
  }
  // Anchoring the West-Northwest skyline of Blue Sky Theme Park
  ferrisGroup.position.set(-76, groundY, -26);
  ferrisGroup.rotation.y = 0.52;
  group.add(ferrisGroup);

  // 4. 800-Seat Blue Sky Events Center Pavilion
  const pavilion = new THREE.Group();
  const pavBody = new THREE.Mesh(
    new THREE.BoxGeometry(22, 8, 14),
    new THREE.MeshStandardMaterial({ color: 0x102947, metalness: 0.35, roughness: 0.45 })
  );
  pavBody.position.y = 4;
  const pavRoof = new THREE.Mesh(
    new THREE.CylinderGeometry(7.6, 7.6, 22.8, 16, 1, false, 0, Math.PI),
    new THREE.MeshStandardMaterial({
      color: 0x1d4675,
      emissive: 0x0a203d,
      metalness: 0.6,
      roughness: 0.3,
    })
  );
  pavRoof.rotation.z = Math.PI / 2;
  pavRoof.position.y = 8;
  const pavWindows = new THREE.Mesh(
    new THREE.BoxGeometry(19, 2.6, 14.2),
    new THREE.MeshBasicMaterial({ color: 0xffcf87 })
  );
  pavWindows.position.y = 3.5;

  const eventsSignTex = createMarqueeTexture('EVENTS CENTER', '#F3A257', '#00274A');
  textures.push(eventsSignTex);
  const eventsSign = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 2.1),
    new THREE.MeshBasicMaterial({ map: eventsSignTex, side: THREE.DoubleSide })
  );
  eventsSign.position.set(0, 7.2, 7.2);
  pavilion.add(pavBody, pavRoof, pavWindows, eventsSign);
  // Real blueprint position: large rectangular Events Center hall at the North-West pad
  pavilion.position.set(-34, groundY, -82);
  pavilion.rotation.y = 0.52;
  group.add(pavilion);

  // 5. Snow World Frosted Pavilion
  const snowHall = new THREE.Group();
  const snowDome = new THREE.Mesh(
    new THREE.SphereGeometry(8.2, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({
      color: 0xd3e4ff,
      emissive: 0x265994,
      emissiveIntensity: 0.55,
      roughness: 0.25,
      metalness: 0.15,
    })
  );
  const snowRing = new THREE.Mesh(
    new THREE.TorusGeometry(8.3, 0.24, 8, 32),
    new THREE.MeshBasicMaterial({ color: 0x81a9dd })
  );
  snowRing.rotation.x = Math.PI / 2;
  snowRing.position.y = 0.25;

  const snowSignTex = createMarqueeTexture('SNOW WORLD', '#81A9DD', '#06264a');
  textures.push(snowSignTex);
  const snowSign = new THREE.Mesh(
    new THREE.PlaneGeometry(9.2, 2.0),
    new THREE.MeshBasicMaterial({ map: snowSignTex, side: THREE.DoubleSide })
  );
  snowSign.position.set(0, 4.5, 8.1);
  snowHall.add(snowDome, snowRing, snowSign);
  // South-West leisure pad along BYB Metro strip
  snowHall.position.set(-74, groundY, 44);
  snowHall.rotation.y = 0.52;
  group.add(snowHall);

  // 6. BYB Metro SME Dining & Food Stall Row
  const stallRoofColors = [0xb6240e, 0xf3a257, 0x0a3d6b, 0xb6240e, 0xf3a257];
  const stallBaseMat = new THREE.MeshStandardMaterial({ color: 0xf1f0f5, roughness: 0.7 });
  const warmCounterMat = new THREE.MeshBasicMaterial({ color: 0xffe0a8 });

  for (let i = 0; i < 5; i++) {
    const stall = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.8, 3.2), stallBaseMat);
    base.position.y = 1.4;
    const awning = new THREE.Mesh(
      new THREE.ConeGeometry(3.2, 1.5, 4),
      new THREE.MeshStandardMaterial({ color: stallRoofColors[i], roughness: 0.4 })
    );
    awning.rotation.y = Math.PI / 4;
    awning.position.y = 3.55;
    const windowGlow = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.1, 3.3), warmCounterMat);
    windowGlow.position.y = 1.65;
    stall.add(base, awning, windowGlow);
    // Lined along the South-East BYB Metro commercial dining strip (parallel to Bani Brgy Rd)
    const offset = (i - 2) * 10;
    stall.position.set(22 + offset * 0.85, groundY, 76 + offset * 0.52);
    stall.rotation.y = 0.52;
    group.add(stall);
  }

  // 7. Authentic St. Vincent Ferrer Bamboo Statue & Prayer Park (warmly floodlit, matching real Bayambang landmark)
  const monument = new THREE.Group();
  const bambooLitMat = new THREE.MeshStandardMaterial({
    color: 0xa47551,
    emissive: 0x4f2f16,
    emissiveIntensity: 0.72,
    roughness: 0.62,
    metalness: 0.15,
  });
  const bambooAccentMat = new THREE.MeshStandardMaterial({
    color: 0x875c3c,
    emissive: 0x3b220f,
    emissiveIntensity: 0.55,
    roughness: 0.68,
  });
  const stoneBaseMat = new THREE.MeshStandardMaterial({
    color: 0x6b6258,
    emissive: 0x261f18,
    emissiveIntensity: 0.35,
    roughness: 0.8,
  });
  const lawnMoundMat = new THREE.MeshStandardMaterial({
    color: 0x1e563b,
    roughness: 0.9,
  });

  // Landscaped grassy hill & circular stepped dome pedestal
  const mound = new THREE.Mesh(new THREE.CylinderGeometry(14, 21, 4.5, 24), lawnMoundMat);
  mound.position.y = 2.25;
  const baseLower = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 12.2, 4.2, 20), stoneBaseMat);
  baseLower.position.y = 6.2;
  const baseDome = new THREE.Mesh(
    new THREE.SphereGeometry(9.5, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.42),
    bambooAccentMat
  );
  baseDome.position.y = 7.4;

  // Sculpted Dominican robe & torso
  const robeLower = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 5.0, 20, 14), bambooLitMat);
  robeLower.position.y = 20.5;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.0, 10.5, 14), bambooLitMat);
  torso.position.y = 35.0;
  const head = new THREE.Mesh(new THREE.SphereGeometry(2.25, 14, 14), bambooLitMat);
  head.position.set(0, 42.4, 0.3);

  // Iconic raised right arm pointing heavenward
  const rightUpperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.2, 8.0, 10), bambooLitMat);
  rightUpperArm.position.set(-3.8, 41.0, 0.5);
  rightUpperArm.rotation.z = 0.38;
  const rightForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.88, 7.5, 10), bambooLitMat);
  rightForearm.position.set(-5.2, 47.6, 0.7);
  rightForearm.rotation.z = 0.1;

  // Left arm holding open scripture at chest
  const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.1, 7.2, 10), bambooLitMat);
  leftArm.position.set(3.4, 35.2, 1.2);
  leftArm.rotation.z = -0.35;
  leftArm.rotation.x = 0.35;

  // Sleek, tall sculpted angel wings tapering gracefully along his back (matching real sculpture)
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.bezierCurveTo(3.2, 5.2, 7.6, 4.2, 8.8, -3.0);
  wingShape.bezierCurveTo(7.8, -11.5, 4.4, -18.0, 1.0, -21.0);
  wingShape.bezierCurveTo(2.4, -12.0, 1.8, -5.5, 0, 0);
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.9,
    bevelEnabled: false,
  });

  const rightWing = new THREE.Mesh(wingGeo, bambooAccentMat);
  rightWing.position.set(-1.1, 38.2, -2.5);
  rightWing.rotation.y = Math.PI + 0.42;
  const leftWing = new THREE.Mesh(wingGeo, bambooAccentMat);
  leftWing.position.set(1.1, 38.2, -2.5);
  leftWing.rotation.y = -0.42;

  // Curved Prayer Park Pavilion with warm lit windows & golden roof trim
  const prayerPavGroup = new THREE.Group();
  const prayerPavBody = new THREE.Mesh(
    new THREE.CylinderGeometry(16, 16, 5.0, 20, 1, true, -0.55, 1.1),
    new THREE.MeshStandardMaterial({
      color: 0xd9c7ad,
      emissive: 0x4f381c,
      emissiveIntensity: 0.55,
      side: THREE.DoubleSide,
      roughness: 0.65,
    })
  );
  const prayerPavWindows = new THREE.Mesh(
    new THREE.CylinderGeometry(16.12, 16.12, 2.0, 20, 1, true, -0.48, 0.96),
    new THREE.MeshBasicMaterial({ color: 0xffd599, side: THREE.DoubleSide })
  );
  prayerPavWindows.position.y = -0.3;
  const prayerPavRoof = new THREE.Mesh(
    new THREE.CylinderGeometry(16.5, 16.5, 0.6, 20, 1, true, -0.58, 1.16),
    new THREE.MeshBasicMaterial({ color: 0xf3a257, side: THREE.DoubleSide })
  );
  prayerPavRoof.position.y = 2.6;
  prayerPavGroup.add(prayerPavBody, prayerPavWindows, prayerPavRoof);
  prayerPavGroup.position.set(-18, 2.8, 12);

  // Illuminated plaque (no extra dynamic PointLight for 60fps shader performance)
  const monSignTex = createMarqueeTexture('ST. VINCENT FERRER', '#F3A257', '#2b1b12');
  textures.push(monSignTex);
  const monSign = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 2.6),
    new THREE.MeshBasicMaterial({ map: monSignTex, side: THREE.DoubleSide })
  );
  monSign.position.set(-8, 6.2, 13.5);
  monSign.rotation.y = -0.4;

  monument.add(
    mound,
    baseLower,
    baseDome,
    robeLower,
    torso,
    head,
    rightUpperArm,
    rightForearm,
    leftArm,
    rightWing,
    leftWing,
    prayerPavGroup,
    monSign
  );
  // Positioned directly EAST-SOUTHEAST matching the real Google Maps "St. V..." location
  monument.position.set(132, groundY, 14);
  monument.rotation.y = -Math.PI / 2 - 0.1;
  group.add(monument);

  // 8. Seasonal 3D Giant Christmas Tree in Central Plaza
  const christmasTree = new THREE.Group();
  const foliageMat = new THREE.MeshStandardMaterial({
    color: 0x0b4a2f,
    roughness: 0.65,
    emissive: 0x052618,
    emissiveIntensity: 0.45,
  });
  const redMat = new THREE.MeshBasicMaterial({ color: 0xff4b3e });
  const bulbGeo = new THREE.SphereGeometry(0.24, 8, 8);

  const tiers = [
    { r: 5.8, h: 8.0, y: 6.0 },
    { r: 4.5, h: 6.8, y: 10.6 },
    { r: 3.1, h: 5.4, y: 14.6 },
    { r: 1.8, h: 4.0, y: 17.8 },
  ];
  tiers.forEach((tier, idx) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(tier.r, tier.h, 12), foliageMat);
    cone.position.y = tier.y;
    christmasTree.add(cone);
    const count = 10 - idx * 2;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + idx * 0.4;
      const bulb = new THREE.Mesh(bulbGeo, i % 2 === 0 ? goldBasicMat : redMat);
      bulb.position.set(
        Math.cos(a) * tier.r * 0.88,
        tier.y - tier.h * 0.36,
        Math.sin(a) * tier.r * 0.88
      );
      christmasTree.add(bulb);
    }
  });
  const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.05, 0),
    new THREE.MeshBasicMaterial({ color: 0xffe49e })
  );
  star.position.y = 20.6;
  christmasTree.add(star);
  // North-East festive lawn overlooking the park & Prayer Park meadow
  christmasTree.position.set(52, groundY, -58);
  christmasTree.visible = season === 'christmas';
  group.add(christmasTree);

  // 9. Clean, uncluttered Plaza Lamp Posts (r=34m) & Sparse Tropical Palms (r=92m+)
  const lampPostMat = new THREE.MeshStandardMaterial({ color: 0x142c47, metalness: 0.7 });
  const lampBulbMat = new THREE.MeshBasicMaterial({ color: 0xffd599 });

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const lampR = 34;
    const lx = Math.cos(a) * lampR;
    const lz = Math.sin(a) * lampR;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 4.2, 6), lampPostMat);
    post.position.set(lx, groundY + 2.1, lz);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), lampBulbMat);
    bulb.position.set(lx, groundY + 4.35, lz);
    group.add(post, bulb);

    if (i % 2 === 0) {
      const palm = buildTropicalPalm();
      const palmR = 92 + (i % 3) * 14;
      palm.position.set(Math.cos(a + 0.2) * palmR, groundY, Math.sin(a + 0.2) * palmR);
      group.add(palm);
    }
  }

  // 10. Lively Park Visitors & Families strolling the Blue Sky promenade (lightweight shared geometry)
  const guestSkinMat = new THREE.MeshStandardMaterial({ color: 0xe6b89c, roughness: 0.7 });
  const guestPantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
  const guestShirtColors = [0xf43f5e, 0x38bdf8, 0xfbbf24, 0x34d399, 0xa78bfa, 0xf97316];
  const guestShirtMats = guestShirtColors.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 })
  );
  const gHeadGeo = new THREE.SphereGeometry(0.22, 8, 8);
  const gBodyGeo = new THREE.BoxGeometry(0.46, 0.72, 0.26);
  const gLegsGeo = new THREE.BoxGeometry(0.4, 0.72, 0.24);

  const visitorCoords: [number, number][] = [
    [-16, 18], [-14.8, 18.6], [15, 20], [16.2, 19.4],
    [-22, -14], [-20.8, -13.2], [20, -16], [21.2, -15.4],
    [-8, 28], [-6.8, 28.4], [10, 26], [11.2, 26.8],
    [18, 66], [20, 67], [28, 72], [-18, 74],
  ];
  visitorCoords.forEach(([vx, vz], idx) => {
    const person = new THREE.Group();
    const isKid = idx % 5 === 1;
    const scale = isKid ? 0.72 : 1.0;

    const legs = new THREE.Mesh(gLegsGeo, guestPantsMat);
    legs.position.y = 0.36;
    const body = new THREE.Mesh(gBodyGeo, guestShirtMats[idx % guestShirtMats.length]);
    body.position.y = 1.06;
    const head = new THREE.Mesh(gHeadGeo, guestSkinMat);
    head.position.y = 1.62;

    person.add(legs, body, head);
    person.scale.setScalar(scale);
    person.position.set(vx, groundY, vz);
    person.rotation.y = (idx * 1.3) % (Math.PI * 2);
    group.add(person);
  });

  // 11. BYB Express Scenic Railway Loop & Animated Locomotive + 3 Passenger Carriages
  const trainPts: THREE.Vector3[] = [];
  const trainSegments = 36;
  for (let i = 0; i < trainSegments; i++) {
    const a = (i / trainSegments) * Math.PI * 2;
    // Clean ground-level loop at r=64m (outside the 42-56m coaster ring, inside 74-95m outer landmarks)
    const rx = 64 + Math.sin(a * 2) * 3;
    const rz = 64 + Math.cos(a * 2) * 3;
    trainPts.push(new THREE.Vector3(Math.cos(a) * rx, groundY + 0.12, Math.sin(a) * rz));
  }
  const trainCurve = new THREE.CatmullRomCurve3(trainPts, true, 'catmullrom', 0.5);

  // Dual steel ground rails + wooden railroad sleepers
  const railHalf = 0.65;
  const worldUp = new THREE.Vector3(0, 1, 0);
  const leftRailPts: THREE.Vector3[] = [];
  const rightRailPts: THREE.Vector3[] = [];
  const railSamples = 120;
  for (let i = 0; i < railSamples; i++) {
    const t = i / railSamples;
    const p = trainCurve.getPointAt(t);
    const tan = trainCurve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tan, worldUp).normalize();
    leftRailPts.push(p.clone().addScaledVector(right, -railHalf));
    rightRailPts.push(p.clone().addScaledVector(right, railHalf));
  }
  const trainRailMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.85,
    roughness: 0.25,
  });
  group.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(leftRailPts, true), 120, 0.06, 5, true),
      trainRailMat
    ),
    new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rightRailPts, true), 120, 0.06, 5, true),
      trainRailMat
    )
  );

  // Instanced wooden sleepers along the BYB Express loop
  const sleeperCount = 120;
  const sleeperGeo = new THREE.BoxGeometry(1.75, 0.08, 0.24);
  const sleeperMat = new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.9 });
  const sleepersMesh = new THREE.InstancedMesh(sleeperGeo, sleeperMat, sleeperCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < sleeperCount; i++) {
    const t = i / sleeperCount;
    const p = trainCurve.getPointAt(t);
    const tan = trainCurve.getTangentAt(t).normalize();
    dummy.position.set(p.x, groundY + 0.06, p.z);
    dummy.lookAt(p.x + tan.x, groundY + 0.06, p.z + tan.z);
    dummy.updateMatrix();
    sleepersMesh.setMatrixAt(i, dummy.matrix);
  }
  group.add(sleepersMesh);

  // Build BYB Express Locomotive + 3 Illuminated Open-Air Passenger Carriages
  const locoRedMat = new THREE.MeshStandardMaterial({
    color: 0xb6240e,
    emissive: 0x3b0800,
    emissiveIntensity: 0.35,
    metalness: 0.5,
    roughness: 0.3,
  });
  const locoNavyMat = new THREE.MeshStandardMaterial({
    color: 0x00274a,
    metalness: 0.55,
    roughness: 0.35,
  });
  const locoGoldMat = new THREE.MeshStandardMaterial({
    color: 0xf3a257,
    emissive: 0x7a4208,
    emissiveIntensity: 0.45,
    metalness: 0.85,
    roughness: 0.2,
  });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.7, roughness: 0.4 });
  const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });

  const buildExpressCar = (isLoco: boolean, carIdx: number): THREE.Group => {
    const car = new THREE.Group();
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.36, 3.6), locoNavyMat);
    chassis.position.y = 0.48;
    car.add(chassis);

    // Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.16, 10);
    for (const wz of [-1.15, 1.15]) {
      for (const wx of [-0.88, 0.88]) {
        const w = new THREE.Mesh(wheelGeo, wheelMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.32, wz);
        car.add(w);
      }
    }

    if (isLoco) {
      // Classic theme-park steam boiler, brass smokestack, engineer cab & bright headlamp
      const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 2.2, 14), locoRedMat);
      boiler.rotation.x = Math.PI / 2;
      boiler.position.set(0, 1.25, 0.45);
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.95, 10), locoGoldMat);
      stack.position.set(0, 2.15, 1.15);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.65, 1.35), locoNavyMat);
      cab.position.set(0, 1.45, -1.05);
      const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.16, 1.6), locoGoldMat);
      cabRoof.position.set(0, 2.32, -1.05);
      const cowcatcher = new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.75, 4), locoGoldMat);
      cowcatcher.rotation.x = Math.PI / 2;
      cowcatcher.rotation.y = Math.PI / 4;
      cowcatcher.position.set(0, 0.55, 2.0);
      const headlamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), lampGlowMat);
      headlamp.position.set(0, 1.55, 1.6);
      car.add(boiler, stack, cab, cabRoof, cowcatcher, headlamp);
    } else {
      // Illuminated open-air touring carriage with canopy roof, gold trim & 3D passengers
      const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.72, 3.4), locoRedMat);
      lowerBody.position.y = 0.98;
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.14, 3.55), locoNavyMat);
      roof.position.y = 2.28;
      const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 3.6), locoGoldMat);
      roofTrim.position.y = 2.18;
      car.add(lowerBody, roof, roofTrim);

      const postGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.0, 6);
      for (const px of [-0.78, 0.78]) {
        for (const pz of [-1.5, 1.5]) {
          const post = new THREE.Mesh(postGeo, locoGoldMat);
          post.position.set(px, 1.72, pz);
          car.add(post);
        }
      }

      // Seated 3D passengers in the open-air carriage
      for (let pIdx = 0; pIdx < 2; pIdx++) {
        const pz = pIdx === 0 ? -0.65 : 0.65;
        const pTorso = new THREE.Mesh(
          new THREE.BoxGeometry(0.42, 0.45, 0.24),
          guestShirtMats[(carIdx * 2 + pIdx) % guestShirtMats.length]
        );
        pTorso.position.set(pIdx === 0 ? -0.32 : 0.32, 1.48, pz);
        const pHead = new THREE.Mesh(gHeadGeo, guestSkinMat);
        pHead.position.set(pIdx === 0 ? -0.32 : 0.32, 1.86, pz);
        car.add(pTorso, pHead);
      }
    }
    return car;
  };

  const expressCars: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const car = buildExpressCar(i === 0, i);
    group.add(car);
    expressCars.push(car);
  }

  const bybExpress = {
    curve: trainCurve,
    cars: expressCars,
    progress: 0.18,
    update(dt: number, speedMult = 1.0) {
      this.progress = (this.progress + dt * 0.018 * speedMult) % 1;
      const spacing = 0.0115;
      for (let i = 0; i < this.cars.length; i++) {
        const t = ((this.progress - i * spacing) % 1 + 1) % 1;
        const pos = this.curve.getPointAt(t);
        const tan = this.curve.getTangentAt(t).normalize();
        this.cars[i].position.set(pos.x, groundY, pos.z);
        this.cars[i].lookAt(pos.x + tan.x, groundY, pos.z + tan.z);
      }
    },
  };
  bybExpress.update(0, 1);

  return { group, ferrisWheel, christmasTree, bybExpress, textures };
}
