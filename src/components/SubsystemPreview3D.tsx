import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createMaterialLibrary } from '../three/materials';
import { createFeedingRobot } from '../three/robotModel';

export type SubsystemKind =
  | 'esp32'
  | 'ultrasonic'
  | 'ir'
  | 'motors'
  | 'driver'
  | 'battery'
  | 'dispenser'
  | 'chassis'
  | 'wireless'
  | 'firmware';

interface SubsystemPreview3DProps {
  kind: SubsystemKind;
  heightClassName?: string;
}

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function buildSubsystemMesh(kind: SubsystemKind): THREE.Group {
  const group = new THREE.Group();
  const pcbGreen = new THREE.MeshStandardMaterial({ color: 0x0f5132, roughness: 0.48, metalness: 0.15 });
  const darkChip = new THREE.MeshStandardMaterial({ color: 0x1a1e1c, roughness: 0.42, metalness: 0.35 });
  const silverMetal = new THREE.MeshStandardMaterial({ color: 0xcbd5d1, roughness: 0.25, metalness: 0.88 });
  const copper = new THREE.MeshStandardMaterial({ color: 0xb87333, roughness: 0.3, metalness: 0.85 });
  const blueTerminal = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45, metalness: 0.1 });
  const accentAmber = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.38, metalness: 0.2 });

  if (kind === 'chassis' || kind === 'dispenser') {
    const mats = createMaterialLibrary(4);
    const robot = createFeedingRobot(mats);
    robot.root.scale.setScalar(1.05);
    robot.root.position.set(0, -0.35, 0);
    robot.updateVisuals({
      hopperLevelPct: 78,
      wheelRotationRad: 0.3,
      augerRotationRad: 0.6,
      isDispensing: kind === 'dispenser',
      troughSide: kind === 'dispenser' ? 'north' : null,
      showSensors: true,
      isNight: false,
      status: kind === 'dispenser' ? 'dispensing' : 'navigating',
      elapsedSec: 0.5,
    });
    group.add(robot.root);
    return group;
  }

  if (kind === 'esp32' || kind === 'wireless' || kind === 'firmware') {
    // PCB base
    const pcb = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.85), darkChip);
    pcb.castShadow = true;
    group.add(pcb);

    // RF metal shield can
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.55), silverMetal);
    shield.position.set(-0.28, 0.1, 0);
    group.add(shield);

    // PCB Wi-Fi trace antenna
    const ant = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.5), copper);
    ant.position.set(-0.62, 0.05, 0);
    group.add(ant);

    // Micro-USB port
    const usb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.24), silverMetal);
    usb.position.set(0.68, 0.08, 0);
    group.add(usb);

    // Dual GPIO pin header rows
    for (const zOff of [-0.34, 0.34]) {
      for (let p = 0; p < 12; p++) {
        const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.16, 6), copper);
        pin.position.set(-0.55 + p * 0.1, -0.06, zOff);
        group.add(pin);
      }
    }

    // Status LED
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.06), pcbGreen);
    led.position.set(0.35, 0.07, 0.2);
    group.add(led);
    return group;
  }

  if (kind === 'ultrasonic') {
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.72, 0.08), blueTerminal);
    board.position.y = 0.2;
    group.add(board);

    for (const xOff of [-0.44, 0.44]) {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.36, 20), silverMetal);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(xOff, 0.2, 0.2);
      group.add(barrel);

      const meshGrid = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 16), darkChip);
      meshGrid.rotation.x = Math.PI / 2;
      meshGrid.position.set(xOff, 0.2, 0.38);
      group.add(meshGrid);
    }

    const crystal = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.12), silverMetal);
    crystal.position.set(0, 0.46, 0.08);
    group.add(crystal);
    return group;
  }

  if (kind === 'ir') {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.48), darkChip);
    group.add(bar);

    for (const xOff of [-0.6, 0, 0.6]) {
      const emitter = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), blueTerminal);
      emitter.position.set(xOff - 0.09, 0.08, 0);
      const receiver = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), accentAmber);
      receiver.position.set(xOff + 0.09, 0.08, 0);
      const trimPot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.16), blueTerminal);
      trimPot.position.set(xOff, 0.08, -0.14);
      group.add(emitter, receiver, trimPot);
    }
    return group;
  }

  if (kind === 'motors') {
    const motorCan = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.95, 20), silverMetal);
    motorCan.rotation.z = Math.PI / 2;
    motorCan.position.set(-0.25, 0.2, 0);
    group.add(motorCan);

    const gearbox = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.58, 0.58), darkChip);
    gearbox.position.set(0.42, 0.2, 0);
    group.add(gearbox);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.5, 14), silverMetal);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.set(0.88, 0.2, 0);
    group.add(shaft);

    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.18, 22), darkChip);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(1.02, 0.2, 0);
    group.add(wheel);
    return group;
  }

  if (kind === 'driver') {
    const pcb = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 1.3), pcbGreen);
    group.add(pcb);

    const heatsink = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.52, 0.32), darkChip);
    heatsink.position.set(0, 0.3, -0.25);
    group.add(heatsink);

    for (const xOff of [-0.45, 0.45]) {
      const terminal = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.48), blueTerminal);
      terminal.position.set(xOff, 0.15, 0.28);
      group.add(terminal);
    }

    for (const cOff of [-0.22, 0.22]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.28, 14), darkChip);
      cap.position.set(cOff, 0.18, 0.18);
      group.add(cap);
    }
    return group;
  }

  // Battery pack
  const pack = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.72, 0.95), darkChip);
  pack.position.y = 0.2;
  group.add(pack);
  const labelBand = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.22, 0.97), pcbGreen);
  labelBand.position.y = 0.24;
  group.add(labelBand);
  for (const xOff of [-0.45, 0.45]) {
    const terminal = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 12), copper);
    terminal.position.set(xOff, 0.64, 0);
    group.add(terminal);
  }
  return group;
}

export const SubsystemPreview3D: React.FC<SubsystemPreview3DProps> = ({
  kind,
  heightClassName = 'h-64',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));

    const w = Math.max(container.clientWidth, 260);
    const h = Math.max(container.clientHeight, 200);
    renderer.setSize(w, h);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeef2f0);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 40);
    if (kind === 'chassis' || kind === 'dispenser') {
      camera.position.set(2.85, 1.85, -2.75);
    } else {
      camera.position.set(2.4, 1.75, 2.5);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.enableZoom = true;
    controls.target.set(0, kind === 'chassis' || kind === 'dispenser' ? 0.15 : 0.2, 0);
    controls.update();

    const hemi = new THREE.HemisphereLight(0xffffff, 0x94a3b8, 0.85);
    const key = new THREE.DirectionalLight(0xfff7ed, 1.4);
    key.position.set(3, 5, 4);
    scene.add(hemi, key);

    const model = buildSubsystemMesh(kind);
    scene.add(model);

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const st = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    controls.addEventListener('change', requestRender);
    requestRender();

    const resizeObs = new ResizeObserver(() => {
      const nw = Math.max(container.clientWidth, 260);
      const nh = Math.max(container.clientHeight, 200);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      requestRender();
    });
    resizeObs.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObs.disconnect();
      controls.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, [kind]);

  return (
    <div
      ref={mountRef}
      className={`w-full overflow-hidden rounded-lg border border-slate-200 bg-[#eef2f0] cursor-grab active:cursor-grabbing ${heightClassName}`}
      aria-label={`Interactive 3D model preview for ${kind}`}
    />
  );
};
