import * as THREE from 'three';
import { GoshalaMaterialLibrary } from './materials';

export interface RobotAssembly {
  root: THREE.Group;
  wheels: THREE.Group[];
  augerScrew: THREE.Group;
  hopperFeedMesh: THREE.Mesh;
  dispenseStream: THREE.Group;
  sensorVisuals: THREE.Group;
  beaconLightMat: THREE.MeshStandardMaterial;
  headlightMat: THREE.MeshStandardMaterial;
  headlights: THREE.SpotLight[];
  chuteGroup: THREE.Group;
  updateVisuals: (params: {
    hopperLevelPct: number;
    wheelRotationRad: number;
    augerRotationRad: number;
    isDispensing: boolean;
    troughSide: 'north' | 'south' | null;
    showSensors: boolean;
    isNight: boolean;
    status: string;
    elapsedSec: number;
  }) => void;
}

/**
 * Builds an industrial rectangular mobile cattle-feeding robot with distinct front
 * auger dispenser, mid-mounted stainless hopper, 4 heavy-duty wheels, rear ESP32
 * controller enclosure, and front ultrasonic / bottom IR sensor arrays.
 * Local forward direction = +X. Bottom sits flush at Y = 0.
 */
export function createFeedingRobot(mats: GoshalaMaterialLibrary): RobotAssembly {
  const root = new THREE.Group();
  root.name = 'FeedingRobot';

  // Radial contact shadow at ground level
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.18, 32),
    mats.contactShadowMat,
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.scale.set(1.25, 0.85, 1);
  contactShadow.position.set(0, 0.015, 0);
  root.add(contactShadow);

  // 1. Primary Rectangular Beveled Chassis Deck (ExtrudeGeometry)
  // Length along X: 1.56m (-0.78 to +0.78), Width along Z: 0.92m (-0.46 to +0.46)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-0.76, -0.22);
  hullShape.lineTo(0.68, -0.22);
  hullShape.lineTo(0.78, -0.08);
  hullShape.lineTo(0.78, 0.16);
  hullShape.lineTo(0.62, 0.24);
  hullShape.lineTo(-0.76, 0.24);
  hullShape.closePath();

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 0.88,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  hullGeo.center();
  const chassisDeck = new THREE.Mesh(hullGeo, mats.chassisGreen);
  chassisDeck.position.set(0, 0.36, 0);
  chassisDeck.castShadow = true;
  chassisDeck.receiveShadow = true;
  root.add(chassisDeck);

  // Lower dark steel underframe & battery tray
  const underFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 0.14, 0.72),
    mats.chassisDarkSteel,
  );
  underFrame.position.set(-0.02, 0.22, 0);
  underFrame.castShadow = true;
  root.add(underFrame);

  // Stainless steel upper deck trim & side louver panels
  const topTrim = new THREE.Mesh(
    new THREE.BoxGeometry(1.44, 0.04, 0.92),
    mats.brushedStainless,
  );
  topTrim.position.set(-0.04, 0.59, 0);
  topTrim.castShadow = true;
  root.add(topTrim);

  for (const side of [-1, 1]) {
    const louverPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.2, 0.03),
      mats.brushedStainless,
    );
    louverPlate.position.set(-0.18, 0.38, side * 0.465);
    root.add(louverPlate);

    // Side safety reflectors
    const reflector = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.055, 0.02),
      mats.safetyYellow,
    );
    reflector.position.set(0.45, 0.48, side * 0.47);
    root.add(reflector);
  }

  // Front brushed steel bumper & rear charging contact plate
  const frontBumper = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.09, 0.94),
    mats.brushedStainless,
  );
  frontBumper.position.set(0.81, 0.22, 0);
  frontBumper.castShadow = true;
  root.add(frontBumper);

  const rearChargePlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.12, 0.44),
    mats.copperAccent,
  );
  rearChargePlate.position.set(-0.8, 0.24, 0);
  root.add(rearChargePlate);

  // 2. Four Industrial Wheels with treads, rims, and lug hubs
  const wheelCoords: [number, number][] = [
    [0.52, -0.52],
    [0.52, 0.52],
    [-0.52, -0.52],
    [-0.52, 0.52],
  ];
  const wheels: THREE.Group[] = [];

  for (const [wx, wz] of wheelCoords) {
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(wx, 0.22, wz);

    // Tire
    const tire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.14, 24),
      mats.rubberTire,
    );
    tire.rotation.x = Math.PI / 2;
    tire.castShadow = true;
    wheelGroup.add(tire);

    // Tread ribs so wheel spin is clearly visible
    for (let r = 0; r < 8; r++) {
      const angle = (r / 8) * Math.PI * 2;
      const rib = new THREE.Mesh(
        new THREE.BoxGeometry(0.035, 0.02, 0.145),
        mats.rubberTire,
      );
      rib.position.set(Math.cos(angle) * 0.218, Math.sin(angle) * 0.218, 0);
      rib.rotation.z = angle + Math.PI / 2;
      wheelGroup.add(rib);
    }

    // Metallic wheel rim & hub
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.125, 0.125, 0.148, 16),
      mats.chassisDarkSteel,
    );
    rim.rotation.x = Math.PI / 2;
    wheelGroup.add(rim);

    const hubCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.16, 12),
      mats.brushedStainless,
    );
    hubCap.rotation.x = Math.PI / 2;
    wheelGroup.add(hubCap);

    root.add(wheelGroup);
    wheels.push(wheelGroup);
  }

  // 3. Tapered Stainless Steel Feed Hopper + Protective Frame + Dynamic Fodder Mesh
  const hopperGroup = new THREE.Group();
  hopperGroup.position.set(-0.08, 0.61, 0);

  const hopperLower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.24, 0.32, 4),
    mats.brushedStainless,
  );
  hopperLower.rotation.y = Math.PI / 4;
  hopperLower.scale.set(1.22, 1, 0.96);
  hopperLower.position.y = 0.16;
  hopperLower.castShadow = true;
  hopperGroup.add(hopperLower);

  const hopperUpper = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.34, 0.68),
    mats.brushedStainless,
  );
  hopperUpper.position.y = 0.49;
  hopperUpper.castShadow = true;
  hopperGroup.add(hopperUpper);

  // Hopper rim lip
  const hopperRim = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.04, 0.74),
    mats.chassisDarkSteel,
  );
  hopperRim.position.y = 0.68;
  hopperGroup.add(hopperRim);

  // Tubular stainless guardrail around hopper
  const railPost1 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.52, 8), mats.brushedStainless);
  railPost1.position.set(-0.48, 0.38, -0.37);
  const railPost2 = railPost1.clone();
  railPost2.position.set(-0.48, 0.38, 0.37);
  const railCross = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.74, 8), mats.brushedStainless);
  railCross.rotation.x = Math.PI / 2;
  railCross.position.set(-0.48, 0.64, 0);
  hopperGroup.add(railPost1, railPost2, railCross);

  // Visible dynamic fodder mass inside 80 kg hopper
  const hopperFeedMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.34, 0.62),
    mats.fodderFeed,
  );
  hopperFeedMesh.position.y = 0.49;
  hopperGroup.add(hopperFeedMesh);

  root.add(hopperGroup);

  // 4. Side-Swivel Screw Auger & Extended Trough Discharge Chute Assembly
  // Mounted beneath the hopper outlet at (0.12, 0.56, -0.28). Swings 90 deg (+PI/2)
  // toward local -Z during dispensing so the outlet reaches Z = -1.10m (center of trough).
  const chuteGroup = new THREE.Group();
  chuteGroup.position.set(0.12, 0.56, -0.28);

  // Turret pivot collar beneath hopper
  const turretCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.15, 0.12, 16),
    mats.chassisDarkSteel,
  );
  turretCollar.position.set(0, 0.04, 0);
  chuteGroup.add(turretCollar);

  // Auger housing shroud
  const augerShroud = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.16, 0.2),
    mats.chassisGreen,
  );
  augerShroud.position.set(0.22, 0.02, 0);
  augerShroud.castShadow = true;
  chuteGroup.add(augerShroud);

  // Rotating helical auger screw inside shroud
  const augerScrew = new THREE.Group();
  augerScrew.position.set(0.32, 0.02, 0);
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.48, 12),
    mats.brushedStainless,
  );
  shaft.rotation.z = Math.PI / 2;
  augerScrew.add(shaft);

  for (let i = 0; i < 7; i++) {
    const flight = new THREE.Mesh(
      new THREE.TorusGeometry(0.06, 0.013, 8, 16),
      mats.brushedStainless,
    );
    flight.position.x = -0.18 + i * 0.06;
    flight.rotation.y = Math.PI / 2 + 0.35;
    augerScrew.add(flight);
  }
  chuteGroup.add(augerScrew);

  // Extended stainless steel trough discharge tray reaching over concrete trough rim (Y = 0.44m)
  const dischargeTray = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.024, 0.18),
    mats.brushedStainless,
  );
  dischargeTray.position.set(0.58, -0.05, 0);
  dischargeTray.rotation.z = -0.16;
  dischargeTray.castShadow = true;
  chuteGroup.add(dischargeTray);

  // Side lip rails on discharge tray
  for (const sideZ of [-0.085, 0.085]) {
    const trayWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.06, 0.016),
      mats.brushedStainless,
    );
    trayWall.position.set(0.58, -0.025, sideZ);
    trayWall.rotation.z = -0.16;
    chuteGroup.add(trayWall);
  }

  // Animated falling feed particles landing directly inside trough basin (local X = 0.82 -> world Z = ±2.72)
  const dispenseStream = new THREE.Group();
  dispenseStream.position.set(0.82, -0.1, 0);
  for (let p = 0; p < 12; p++) {
    const grain = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.028, 0),
      mats.fodderFeed,
    );
    grain.position.set(((p % 3) - 1) * 0.03, -p * 0.025, ((p % 2) - 0.5) * 0.06);
    dispenseStream.add(grain);
  }
  dispenseStream.visible = false;
  chuteGroup.add(dispenseStream);

  root.add(chuteGroup);

  // 5. Rear ESP32 Controller Enclosure, Cooling Fins & Status Beacon
  const controllerBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.22, 0.56),
    mats.chassisDarkSteel,
  );
  controllerBox.position.set(-0.62, 0.72, 0);
  controllerBox.castShadow = true;
  root.add(controllerBox);

  // Status beacon dome on top of controller enclosure
  const beaconLightMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x10b981,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.052, 0.08, 14),
    beaconLightMat,
  );
  beacon.position.set(-0.62, 0.87, 0);
  root.add(beacon);

  // Antenna mast for ESP32 Wi-Fi telemetry
  const antenna = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.01, 0.22, 8),
    mats.chassisDarkSteel,
  );
  antenna.position.set(-0.68, 0.92, 0.2);
  root.add(antenna);

  // 6. Front Ultrasonic Sensor Pods & Headlights + Bottom IR Line Sensors
  for (const side of [-0.22, 0.22]) {
    const pod = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.075, 0.14),
      mats.chassisDarkSteel,
    );
    pod.position.set(0.79, 0.45, side);
    root.add(pod);

    // Twin ultrasonic transducer eyes
    for (const eyeOffset of [-0.035, 0.035]) {
      const eye = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 0.02, 12),
        mats.brushedStainless,
      );
      eye.rotation.z = Math.PI / 2;
      eye.position.set(0.822, 0.45, side + eyeOffset);
      root.add(eye);
    }
  }

  // Front LED headlights
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfef08a,
    emissiveIntensity: 0.2,
    roughness: 0.15,
  });
  const headlights: THREE.SpotLight[] = [];
  for (const side of [-0.34, 0.34]) {
    const lamp = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.055, 0.09),
      headlightMat,
    );
    lamp.position.set(0.79, 0.34, side);
    root.add(lamp);
  }
  const frontBeam = new THREE.SpotLight(0xfef3c7, 0, 8, Math.PI / 5, 0.5, 1.5);
  frontBeam.position.set(0.82, 0.38, 0);
  const beamTarget = new THREE.Object3D();
  beamTarget.position.set(4.5, 0.1, 0);
  root.add(beamTarget);
  frontBeam.target = beamTarget;
  root.add(frontBeam);
  headlights.push(frontBeam);

  // Bottom IR sensor array bar
  const irBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.03, 0.38),
    mats.chassisDarkSteel,
  );
  irBar.position.set(0.68, 0.09, 0);
  root.add(irBar);

  // 7. Toggleable 3D Sensor Cone & IR Tracking Visualizations
  const sensorVisuals = new THREE.Group();

  // Ultrasonic detection cone ahead of robot
  const coneGeo = new THREE.ConeGeometry(0.75, 2.2, 20, 1, true);
  coneGeo.rotateZ(Math.PI / 2);
  const ultrasonicCone = new THREE.Mesh(coneGeo, mats.sensorConeMat);
  ultrasonicCone.position.set(1.92, 0.44, 0);
  sensorVisuals.add(ultrasonicCone);

  // Dual downward IR guide beams
  for (const zOff of [-0.11, 0, 0.11]) {
    const irRay = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.024, 0.1, 8),
      mats.irBeamMat,
    );
    irRay.position.set(0.68, 0.045, zOff);
    sensorVisuals.add(irRay);
  }
  root.add(sensorVisuals);

  return {
    root,
    wheels,
    augerScrew,
    hopperFeedMesh,
    dispenseStream,
    sensorVisuals,
    beaconLightMat,
    headlightMat,
    headlights,
    chuteGroup,
    updateVisuals: ({
      hopperLevelPct,
      wheelRotationRad,
      augerRotationRad,
      isDispensing,
      troughSide,
      showSensors,
      isNight,
      status,
      elapsedSec,
    }) => {
      // Spin all 4 wheels
      for (const w of wheels) {
        w.rotation.z = -wheelRotationRad;
      }

      // Rotate screw auger
      augerScrew.rotation.x = augerRotationRad;

      // Swing discharge chute perpendicular (+90 deg toward local -Z trough) when dispensing
      const targetYaw = isDispensing && troughSide !== null ? Math.PI / 2 : 0;
      chuteGroup.rotation.y += (targetYaw - chuteGroup.rotation.y) * 0.32;

      // Scale visible feed level inside 80 kg hopper
      const fillFrac = Math.max(0.06, Math.min(1, hopperLevelPct / 100));
      hopperFeedMesh.scale.y = fillFrac;
      hopperFeedMesh.position.y = 0.32 + fillFrac * 0.17;

      // Animate falling feed stream straight down into the concrete trough basin
      dispenseStream.visible = isDispensing;
      if (isDispensing) {
        dispenseStream.children.forEach((child, idx) => {
          const cycle = (elapsedSec * 4.5 + idx * 0.12) % 1;
          child.position.y = -cycle * 0.24;
        });
      }

      // Sensor cones visibility
      sensorVisuals.visible = showSensors;

      // Status beacon color
      if (status === 'paused') {
        beaconLightMat.color.setHex(0xf59e0b);
        beaconLightMat.emissive.setHex(0xf59e0b);
      } else if (status === 'dispensing' || status === 'loading') {
        beaconLightMat.color.setHex(0x22c55e);
        beaconLightMat.emissive.setHex(0x22c55e);
      } else if (status === 'docked') {
        beaconLightMat.color.setHex(0x38bdf8);
        beaconLightMat.emissive.setHex(0x38bdf8);
      } else {
        beaconLightMat.color.setHex(0x10b981);
        beaconLightMat.emissive.setHex(0x10b981);
      }

      // Night headlights
      headlightMat.emissiveIntensity = isNight ? 2.4 : 0.2;
      headlights.forEach((spot) => {
        spot.intensity = isNight ? 4.5 : 0;
      });
    },
  };
}
