import * as THREE from 'three';
import { GoshalaMaterialLibrary } from './materials';
import { createCowModel, CowActor, CowCoatVariant } from './cowModel';
import { TRACK_WAYPOINTS, DOCK_POSITION } from '../simulation/engine';

export interface LabelAnchor {
  id: string;
  label: string;
  sublabel: string;
  worldPos: THREE.Vector3;
}

export interface GoshalaEnvironment {
  root: THREE.Group;
  roofMeshes: THREE.Mesh[];
  fanBlades: THREE.Group[];
  shedLightFixtures: THREE.Mesh[];
  shedPointLights: THREE.PointLight[];
  troughFeedMeshes: THREE.Mesh[];
  cows: CowActor[];
  loadingStream: THREE.Group;
  siloAugerScrew: THREE.Group;
  labelAnchors: LabelAnchor[];
  updateEnvironment: (params: {
    elapsedSec: number;
    troughLevels: number[];
    isLoadingFeed: boolean;
    isNight: boolean;
    roofOpacity: number;
  }) => void;
}

function createTree(mats: GoshalaMaterialLibrary, scale = 1): THREE.Group {
  const tree = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4632, roughness: 0.9 });
  const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x2f6839, roughness: 0.88 });
  const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x3b7d44, roughness: 0.85 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.4, 8), trunkMat);
  trunk.position.y = 1.2;
  trunk.castShadow = true;
  tree.add(trunk);

  const canopy1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35, 1), leafMat1);
  canopy1.position.set(0, 3.0, 0);
  canopy1.castShadow = true;
  tree.add(canopy1);

  const canopy2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 1), leafMat2);
  canopy2.position.set(0.65, 2.6, 0.35);
  tree.add(canopy2);

  const canopy3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.88, 1), leafMat2);
  canopy3.position.set(-0.6, 2.7, -0.3);
  tree.add(canopy3);

  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.6, 16), mats.contactShadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  tree.add(shadow);

  tree.scale.setScalar(scale);
  return tree;
}

export function createGoshalaEnvironment(mats: GoshalaMaterialLibrary): GoshalaEnvironment {
  const root = new THREE.Group();
  root.name = 'GoshalaEnvironment';

  // 1. Extended Natural Outdoor Pasture Terrain + Perimeter Fence + Trees
  const pasture = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), mats.pastureGround);
  pasture.rotation.x = -Math.PI / 2;
  pasture.position.y = -0.04;
  pasture.receiveShadow = true;
  root.add(pasture);

  // Concrete apron around the shed
  const shedSlab = new THREE.Mesh(new THREE.BoxGeometry(25.2, 0.14, 15.6), mats.concreteFloor);
  shedSlab.position.set(0, -0.07, 0);
  shedSlab.receiveShadow = true;
  root.add(shedSlab);

  // Raised concrete walkway guide borders
  const aisleGuideMat = new THREE.MeshStandardMaterial({
    color: 0x15803d,
    roughness: 0.72,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  // 2. Painted Robotic Feeding Track Loop on Central Aisle Floor
  const trackPoints = TRACK_WAYPOINTS.map((wp) => new THREE.Vector3(wp.x, 0.022, wp.z));
  const trackCurve = new THREE.CatmullRomCurve3(trackPoints, true, 'catmullrom', 0.12);
  const trackTube = new THREE.Mesh(
    new THREE.TubeGeometry(trackCurve, 140, 0.065, 6, true),
    aisleGuideMat,
  );
  trackTube.scale.set(1, 0.15, 1);
  root.add(trackTube);

  // Station magnetic/IR floor markers at the 8 feeding points
  for (const wp of TRACK_WAYPOINTS) {
    if (wp.stationIndex === null) continue;
    const marker = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.025, 0.56),
      mats.safetyYellow,
    );
    marker.position.set(wp.x, 0.014, wp.z);
    root.add(marker);
  }

  // 3. Structural Steel Pillars, Roof Trusses, and Corrugated Roof
  const roofMeshes: THREE.Mesh[] = [];
  const pillarXs = [-11.5, -5.75, 0, 5.75, 11.5];
  const pillarZs = [-7.1, 7.1];

  for (const px of pillarXs) {
    for (const pz of pillarZs) {
      const pedestal = new THREE.Mesh(
        new THREE.BoxGeometry(0.44, 0.35, 0.44),
        mats.troughConcrete,
      );
      pedestal.position.set(px, 0.175, pz);
      pedestal.castShadow = true;
      root.add(pedestal);

      const column = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 4.6, 0.22),
        mats.chassisDarkSteel,
      );
      column.position.set(px, 2.48, pz);
      column.castShadow = true;
      root.add(column);
    }

    // Steel gable roof truss spanning Z (pitches upward toward center ridge)
    const trussLeft = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.16, 7.9),
      mats.chassisDarkSteel,
    );
    trussLeft.position.set(px, 5.25, -3.7);
    trussLeft.rotation.x = -0.21;
    root.add(trussLeft);

    const trussRight = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.16, 7.9),
      mats.chassisDarkSteel,
    );
    trussRight.position.set(px, 5.25, 3.7);
    trussRight.rotation.x = 0.21;
    root.add(trussRight);

    const tieBeam = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.12, 14.2),
      mats.chassisDarkSteel,
    );
    tieBeam.position.set(px, 4.55, 0);
    root.add(tieBeam);
  }

  // Corrugated pitched roof panels (split north/south slopes meeting under central ridge vent)
  const northRoof = new THREE.Mesh(
    new THREE.BoxGeometry(24.6, 0.08, 7.8),
    mats.galvanizedRoof,
  );
  northRoof.position.set(0, 5.4, -3.95);
  northRoof.rotation.x = -0.21;
  northRoof.castShadow = true;
  root.add(northRoof);
  roofMeshes.push(northRoof);

  const southRoof = new THREE.Mesh(
    new THREE.BoxGeometry(24.6, 0.08, 7.8),
    mats.galvanizedRoof,
  );
  southRoof.position.set(0, 5.4, 3.95);
  southRoof.rotation.x = 0.21;
  southRoof.castShadow = true;
  root.add(southRoof);
  roofMeshes.push(southRoof);

  // Ridge cap above central ventilation gap
  const ridgeCap = new THREE.Mesh(
    new THREE.BoxGeometry(24.6, 0.08, 1.4),
    mats.galvanizedRoof,
  );
  ridgeCap.position.set(0, 6.45, 0);
  root.add(ridgeCap);
  roofMeshes.push(ridgeCap);

  // 4. Four Rotating Industrial Ventilation Fans & Overhead LED High-Bay Lights
  const fanBlades: THREE.Group[] = [];
  for (const fx of [-6, 0, 6]) {
    const fanHousing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 0.2, 18, 1, true),
      mats.chassisDarkSteel,
    );
    fanHousing.position.set(fx, 4.42, 0);
    root.add(fanHousing);

    const blades = new THREE.Group();
    blades.position.set(fx, 4.42, 0);
    for (let b = 0; b < 4; b++) {
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.02, 0.14),
        mats.brushedStainless,
      );
      const angle = (b / 4) * Math.PI * 2;
      blade.position.set(Math.cos(angle) * 0.24, 0, Math.sin(angle) * 0.24);
      blade.rotation.y = -angle;
      blade.rotation.x = 0.22;
      blades.add(blade);
    }
    root.add(blades);
    fanBlades.push(blades);
  }

  // Overhead LED light fixtures (4 along central aisle)
  const shedLightFixtures: THREE.Mesh[] = [];
  const shedPointLights: THREE.PointLight[] = [];
  for (const lx of [-7.5, -2.5, 2.5, 7.5]) {
    const fixtureHood = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.34, 0.16, 12),
      mats.chassisDarkSteel,
    );
    fixtureHood.position.set(lx, 4.48, 0);
    root.add(fixtureHood);

    const bulb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.26, 0.04, 12),
      mats.ledGlowDay,
    );
    bulb.position.set(lx, 4.4, 0);
    root.add(bulb);
    shedLightFixtures.push(bulb);

    const pt = new THREE.PointLight(0xfef3c7, 0, 14, 1.6);
    pt.position.set(lx, 4.2, 0);
    root.add(pt);
    shedPointLights.push(pt);
  }

  // 5. Entry and Exit Tubular Gates (West & East ends)
  const buildGate = (gx: number, gz: number, openAngle: number) => {
    const gate = new THREE.Group();
    gate.position.set(gx, 0, gz);
    gate.rotation.y = openAngle;

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 10), mats.chassisGreen);
    post.position.set(0, 0.7, 0);
    gate.add(post);

    for (const ry of [0.35, 0.75, 1.15]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.1, 8), mats.brushedStainless);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(0, ry, 1.05);
      gate.add(rail);
    }
    const endBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 8), mats.brushedStainless);
    endBar.position.set(0, 0.75, 2.08);
    gate.add(endBar);

    return gate;
  };
  root.add(buildGate(-11.8, -4.6, 0.28)); // Entry gate (North-West)
  root.add(buildGate(11.8, -1.0, -0.22)); // Exit gate (East)

  // 6. Cattle Stalls, Feeding Troughs, Dynamic Fodder Piles, & Cows
  const troughFeedMeshes: THREE.Mesh[] = [];
  const cows: CowActor[] = [];
  const cowVariants: CowCoatVariant[] = [
    'gir',
    'sahiwal',
    'cream',
    'holstein',
    'sahiwal',
    'gir',
    'holstein',
    'cream',
  ];

  // Stall divider rails along North (Z = -7.0..-3.1) and South (Z = 3.1..7.0)
  for (const rowZ of [-5.0, 5.0]) {
    for (const divX of [-8, -4, 0, 4, 8]) {
      const postA = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.25, 8), mats.brushedStainless);
      postA.position.set(divX, 0.625, rowZ - (rowZ < 0 ? 1.8 : -1.8));
      const postB = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.25, 8), mats.brushedStainless);
      postB.position.set(divX, 0.625, rowZ + (rowZ < 0 ? 1.8 : -1.8));
      const topRail = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 3.6, 8), mats.brushedStainless);
      topRail.rotation.x = Math.PI / 2;
      topRail.position.set(divX, 1.15, rowZ);
      const midRail = topRail.clone();
      midRail.position.y = 0.68;
      root.add(postA, postB, topRail, midRail);
    }
  }

  // Build 8 feeding stations (Stations 1-4 North row, Stations 5-8 South row)
  const stationWaypoints = TRACK_WAYPOINTS.filter((wp) => wp.stationIndex !== null);
  stationWaypoints.forEach((wp, idx) => {
    const isNorth = wp.troughSide === 'north';
    const troughZ = isNorth ? -2.72 : 2.72;

    // Concrete trough shell (base + front wall + back wall + end caps)
    const troughGroup = new THREE.Group();
    troughGroup.position.set(wp.x, 0, troughZ);

    const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.16, 0.88), mats.troughConcrete);
    base.position.y = 0.08;
    base.receiveShadow = true;
    troughGroup.add(base);

    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.44, 0.1), mats.troughConcrete);
    frontWall.position.set(0, 0.22, isNorth ? 0.39 : -0.39);
    frontWall.castShadow = true;
    troughGroup.add(frontWall);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.44, 0.1), mats.troughConcrete);
    backWall.position.set(0, 0.22, isNorth ? -0.39 : 0.39);
    backWall.castShadow = true;
    troughGroup.add(backWall);

    for (const endX of [-1.65, 1.65]) {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.44, 0.88), mats.troughConcrete);
      cap.position.set(endX, 0.22, 0);
      troughGroup.add(cap);
    }

    // Dynamic fodder pile inside trough
    const feedPile = new THREE.Mesh(new THREE.BoxGeometry(3.12, 0.26, 0.64), mats.fodderFeed);
    feedPile.position.set(0, 0.22, 0);
    troughGroup.add(feedPile);
    troughFeedMeshes.push(feedPile);

    root.add(troughGroup);

    // Place 1–2 cows per stall facing the trough
    const cow = createCowModel(cowVariants[idx % cowVariants.length], mats);
    cow.root.position.set(wp.x - 0.55, 0, isNorth ? -4.55 : 4.55);
    cow.root.rotation.y = isNorth ? 0 : Math.PI;
    root.add(cow.root);
    cows.push(cow);

    // Second companion cow in alternate stalls for rich herd density
    if (idx % 2 === 0) {
      const cow2 = createCowModel(cowVariants[(idx + 3) % cowVariants.length], mats);
      cow2.root.position.set(wp.x + 0.85, 0, isNorth ? -4.7 : 4.7);
      cow2.root.rotation.y = isNorth ? -0.08 : Math.PI + 0.08;
      root.add(cow2.root);
      cows.push(cow2);
    }
  });

  // 7. Milestone 1: Direct Overhead Bulk Feed Reservoir Silo (Zero Connecting Escalator)
  // Positioned directly over the robot's 80 kg hopper at (-10.28, 0, 0) on a wide portal frame
  // so the robot drives underneath and collects fodder straight from the reservoir discharge gate.
  const reservoirGroup = new THREE.Group();
  reservoirGroup.position.set(-10.28, 0, 0);

  // 4 wide portal steel support columns & concrete footings outside the robot drive/turn path
  const gantryLegs: [number, number][] = [
    [-1.35, -1.65],
    [-1.35, 1.65],
    [1.35, -2.15],
    [1.35, 2.15],
  ];
  for (const [lx, lz] of gantryLegs) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.36), mats.troughConcrete);
    pad.position.set(lx, 0.08, lz);
    reservoirGroup.add(pad);

    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.25, 0.16), mats.chassisDarkSteel);
    leg.position.set(lx, 1.2, lz);
    leg.castShadow = true;
    reservoirGroup.add(leg);
  }

  // Overhead gantry crossbeams supporting the elevated silo collar at Y = 2.28m
  for (const bx of [-1.35, 1.35]) {
    const span = bx < 0 ? 3.45 : 4.45;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, span), mats.chassisDarkSteel);
    beam.position.set(bx, 2.28, 0);
    beam.castShadow = true;
    reservoirGroup.add(beam);
  }
  for (const bz of [-0.95, 0.95]) {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.14, 0.14), mats.chassisDarkSteel);
    tie.position.set(0, 2.28, bz);
    reservoirGroup.add(tie);
  }

  // Elevated reservoir silo centered directly above the robot hopper (top fits cleanly under shed roof)
  const siloConeBottom = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.88, 24), mats.brushedStainless);
  siloConeBottom.rotation.x = Math.PI;
  siloConeBottom.position.y = 2.38;
  siloConeBottom.castShadow = true;
  reservoirGroup.add(siloConeBottom);

  const siloBody = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 1.85, 24), mats.brushedStainless);
  siloBody.position.y = 3.74;
  siloBody.castShadow = true;
  reservoirGroup.add(siloBody);

  // Green brand band around silo
  const siloBand = new THREE.Mesh(new THREE.CylinderGeometry(1.265, 1.265, 0.36, 24), mats.chassisGreen);
  siloBand.position.y = 3.92;
  reservoirGroup.add(siloBand);

  const siloRoof = new THREE.Mesh(new THREE.ConeGeometry(1.34, 0.72, 24), mats.chassisDarkSteel);
  siloRoof.position.y = 5.02;
  siloRoof.castShadow = true;
  reservoirGroup.add(siloRoof);

  // Direct vertical gravity discharge sleeve directly above the robot's 80 kg hopper (no connecting escalator)
  const loadingSpout = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.18, 0.36, 16),
    mats.brushedStainless,
  );
  loadingSpout.position.set(0, 1.82, 0);
  reservoirGroup.add(loadingSpout);

  const siloAugerScrew = new THREE.Group();
  siloAugerScrew.position.set(0, 1.68, 0);
  const gateRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.19, 0.025, 8, 18),
    mats.chassisGreen,
  );
  gateRing.rotation.x = Math.PI / 2;
  siloAugerScrew.add(gateRing);
  reservoirGroup.add(siloAugerScrew);

  // Animated fodder dropping straight down from the reservoir valve into the robot hopper (Y = 1.64 -> 1.15)
  const loadingStream = new THREE.Group();
  loadingStream.position.set(0, 1.64, 0);
  for (let p = 0; p < 10; p++) {
    const pellet = new THREE.Mesh(new THREE.DodecahedronGeometry(0.038, 0), mats.fodderFeed);
    pellet.position.set(((p % 3) - 1) * 0.05, -p * 0.05, ((p % 2) - 0.5) * 0.05);
    loadingStream.add(pellet);
  }
  loadingStream.visible = false;
  reservoirGroup.add(loadingStream);

  root.add(reservoirGroup);

  // Docking station pad & safety bollards at DOCK_POSITION
  const dockGroup = new THREE.Group();
  dockGroup.position.set(DOCK_POSITION.x, 0, DOCK_POSITION.z);

  const dockPad = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.04, 1.6), mats.chassisDarkSteel);
  dockPad.position.y = 0.02;
  dockGroup.add(dockPad);

  const chargerStation = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.88, 0.72), mats.chassisGreen);
  chargerStation.position.set(-1.12, 0.44, 0);
  chargerStation.castShadow = true;
  dockGroup.add(chargerStation);

  const contactBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.44), mats.copperAccent);
  contactBar.position.set(-0.95, 0.24, 0);
  dockGroup.add(contactBar);

  for (const bz of [-0.88, 0.88]) {
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.75, 10), mats.safetyYellow);
    bollard.position.set(-0.9, 0.375, bz);
    dockGroup.add(bollard);
  }
  root.add(dockGroup);

  // 8. Perimeter Trees & Pasture Fence Posts outside the shed
  const treePositions: [number, number, number][] = [
    [-19, -14, 1.15],
    [-10, -16, 1.3],
    [4, -17, 1.1],
    [18, -14, 1.25],
    [20, 12, 1.3],
    [6, 16, 1.05],
    [-16, 14, 1.2],
  ];
  for (const [tx, tz, sc] of treePositions) {
    const tree = createTree(mats, sc);
    tree.position.set(tx, 0, tz);
    root.add(tree);
  }

  // Label anchors for Show/Hide Labels overlay
  const labelAnchors: LabelAnchor[] = [
    {
      id: 'reservoir',
      label: 'Direct Overhead Feed Reservoir',
      sublabel: 'Gravity Valve Collection',
      worldPos: new THREE.Vector3(-10.28, 5.2, 0),
    },
    {
      id: 'dock',
      label: 'Robot Charging & Load Bay',
      sublabel: '24V Auto-Dock Pad',
      worldPos: new THREE.Vector3(-10.2, 1.0, 2.2),
    },
    {
      id: 'north-trough',
      label: 'North Feeding Troughs (A1–A4)',
      sublabel: '4 Cattle Stations',
      worldPos: new THREE.Vector3(-3.2, 1.4, -3.2),
    },
    {
      id: 'south-trough',
      label: 'South Feeding Troughs (B1–B4)',
      sublabel: '4 Cattle Stations',
      worldPos: new THREE.Vector3(3.2, 1.4, 3.2),
    },
    {
      id: 'fans',
      label: 'Overhead Ventilation Fans',
      sublabel: 'Airflow System',
      worldPos: new THREE.Vector3(0, 4.9, 0),
    },
    {
      id: 'gate',
      label: 'Shed Entry & Exit Gates',
      sublabel: 'Tubular Steel Access',
      worldPos: new THREE.Vector3(11.8, 1.8, -1.2),
    },
  ];

  return {
    root,
    roofMeshes,
    fanBlades,
    shedLightFixtures,
    shedPointLights,
    troughFeedMeshes,
    cows,
    loadingStream,
    siloAugerScrew,
    labelAnchors,
    updateEnvironment: ({ elapsedSec, troughLevels, isLoadingFeed, isNight, roofOpacity }) => {
      // Rotate ventilation fans
      for (let i = 0; i < fanBlades.length; i++) {
        fanBlades[i].rotation.y = elapsedSec * (3.2 + i * 0.25);
      }

      // Roof opacity (transparent in Top View so interior is clearly visible)
      mats.galvanizedRoof.opacity = roofOpacity;
      roofMeshes.forEach((m) => {
        m.visible = roofOpacity > 0.05;
      });

      // Night shed lights
      shedLightFixtures.forEach((bulb) => {
        bulb.material = isNight ? mats.ledGlowNight : mats.ledGlowDay;
      });
      shedPointLights.forEach((pt) => {
        pt.intensity = isNight ? 12 : 0;
      });

      // Trough feed heights + cows grazing animation
      troughFeedMeshes.forEach((mesh, idx) => {
        const level = Math.max(0.05, Math.min(1, (troughLevels[idx] ?? 10) / 100));
        mesh.scale.y = level;
        mesh.position.y = 0.16 + level * 0.13;
      });

      cows.forEach((cow, i) => {
        const stationIdx = Math.min(troughLevels.length - 1, Math.floor(i / 1.5));
        const hasFeed = (troughLevels[stationIdx] ?? 0) > 35;
        cow.animate(elapsedSec, hasFeed, i * 1.15);
      });

      // Direct reservoir gravity stream animation
      loadingStream.visible = isLoadingFeed;
      if (isLoadingFeed) {
        siloAugerScrew.rotation.y = elapsedSec * 4.0;
        loadingStream.children.forEach((pellet, idx) => {
          const drop = (elapsedSec * 3.0 + idx * 0.11) % 1;
          pellet.position.y = -drop * 0.48;
        });
      }
    },
  };
}
