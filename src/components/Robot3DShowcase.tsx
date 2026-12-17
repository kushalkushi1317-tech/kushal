import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Play, Pause, Radar, Eye, RotateCw } from 'lucide-react';
import { createMaterialLibrary } from '../three/materials';
import { createFeedingRobot } from '../three/robotModel';

type RobotAnglePreset = 'hero' | 'chute' | 'front' | 'rear' | 'top';

interface Robot3DShowcaseProps {
  heightClassName?: string;
}

const _camGoal = new THREE.Vector3();
const _targetGoal = new THREE.Vector3();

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

function getRobotAnglePose(angle: RobotAnglePreset): {
  pos: [number, number, number];
  target: [number, number, number];
} {
  switch (angle) {
    case 'chute':
      return { pos: [1.65, 1.35, -2.55], target: [0.1, 0.48, -0.55] };
    case 'front':
      return { pos: [2.75, 1.15, 0.75], target: [0.2, 0.45, 0] };
    case 'rear':
      return { pos: [-2.45, 1.35, 1.35], target: [-0.2, 0.65, 0] };
    case 'top':
      return { pos: [0.05, 3.35, 0.05], target: [0, 0.45, -0.2] };
    case 'hero':
    default:
      return { pos: [2.25, 1.65, -2.2], target: [0.05, 0.52, -0.25] };
  }
}

export const Robot3DShowcase: React.FC<Robot3DShowcaseProps> = ({
  heightClassName = 'h-[480px] lg:h-[560px]',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [anglePreset, setAnglePreset] = useState<RobotAnglePreset>('hero');
  const [isDispensingTest, setIsDispensingTest] = useState(true);
  const [isDrivingTest, setIsDrivingTest] = useState(true);
  const [showSensors, setShowSensors] = useState(true);
  const [hopperPct, setHopperPct] = useState(76);
  const [webglError, setWebglError] = useState(false);

  const angleRef = useRef<RobotAnglePreset>(anglePreset);
  const transitionActiveRef = useRef(true);
  const prevAngleRef = useRef<RobotAnglePreset>(anglePreset);
  if (prevAngleRef.current !== anglePreset) {
    prevAngleRef.current = anglePreset;
    angleRef.current = anglePreset;
    transitionActiveRef.current = true;
  }

  const dispensingRef = useRef(isDispensingTest);
  dispensingRef.current = isDispensingTest;

  const drivingRef = useRef(isDrivingTest);
  drivingRef.current = isDrivingTest;

  const sensorsRef = useRef(showSensors);
  sensorsRef.current = showSensors;

  const hopperRef = useRef(hopperPct);
  hopperRef.current = hopperPct;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const w = Math.max(container.clientWidth, 320);
    const h = Math.max(container.clientHeight, 300);
    renderer.setSize(w, h);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe6ede9);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 45);
    const initialPose = getRobotAnglePose(angleRef.current);
    camera.position.set(...initialPose.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initialPose.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 1.5;
    controls.maxDistance = 8.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.update();

    controls.addEventListener('start', () => {
      transitionActiveRef.current = false;
    });

    // 3-Point Studio Lighting Rig
    const hemi = new THREE.HemisphereLight(0xf1f5f9, 0x475569, 0.65);
    const keyLight = new THREE.DirectionalLight(0xfff8eb, 1.45);
    keyLight.position.set(4.5, 6.5, 3.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -3;
    keyLight.shadow.camera.right = 3;
    keyLight.shadow.camera.top = 3;
    keyLight.shadow.camera.bottom = -3;
    keyLight.shadow.bias = -0.0005;

    const rimLight = new THREE.DirectionalLight(0xcbd5e1, 0.55);
    rimLight.position.set(-4.5, 3.5, -4.5);
    scene.add(hemi, keyLight, rimLight);

    const mats = createMaterialLibrary(renderer.capabilities.getMaxAnisotropy());
    const robot = createFeedingRobot(mats);
    scene.add(robot.root);

    // Industrial studio floor + green IR guide tape + companion concrete trough segment at Z = -1.10
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 3.4, 0.06, 48),
      mats.concreteFloor,
    );
    floor.position.set(0, -0.03, -0.25);
    floor.receiveShadow = true;
    scene.add(floor);

    const trackLine = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.008, 0.09),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 }),
    );
    trackLine.position.set(0, 0.004, 0);
    scene.add(trackLine);

    // Concrete trough sample aligned directly at Z = -1.10 (matching real goshala spacing)
    const troughSample = new THREE.Group();
    troughSample.position.set(0, 0, -1.1);

    const tBase = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.16, 0.88), mats.troughConcrete);
    tBase.position.y = 0.08;
    tBase.receiveShadow = true;
    troughSample.add(tBase);

    const tFront = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.44, 0.1), mats.troughConcrete);
    tFront.position.set(0, 0.22, 0.39);
    tFront.castShadow = true;
    troughSample.add(tFront);

    const tBack = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.44, 0.1), mats.troughConcrete);
    tBack.position.set(0, 0.22, -0.39);
    tBack.castShadow = true;
    troughSample.add(tBack);

    for (const ex of [-1.1, 1.1]) {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.44, 0.88), mats.troughConcrete);
      cap.position.set(ex, 0.22, 0);
      troughSample.add(cap);
    }

    const sampleFodder = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.24, 0.62), mats.fodderFeed);
    sampleFodder.position.set(0, 0.24, 0);
    troughSample.add(sampleFodder);
    scene.add(troughSample);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!container) return;
      const nw = Math.max(container.clientWidth, 320);
      const nh = Math.max(container.clientHeight, 300);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    const resizeObs = new ResizeObserver(handleResize);
    resizeObs.observe(container);

    let frameId = 0;
    let lastMs = performance.now();
    let elapsedSec = 0;
    let wheelAngle = 0;
    let augerAngle = 0;
    let troughFillLevel = 0.38;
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

    function tick() {
      if (disposed) return;
      const nowMs = performance.now();
      const dt = Math.min(Math.max((nowMs - lastMs) / 1000, 0), 0.2);
      lastMs = nowMs;
      elapsedSec += dt;

      if (drivingRef.current) {
        wheelAngle += dt * 3.4;
      }
      if (dispensingRef.current) {
        augerAngle += dt * 9.5;
        troughFillLevel = Math.min(1, troughFillLevel + dt * 0.08);
      } else {
        troughFillLevel = Math.max(0.32, troughFillLevel - dt * 0.06);
      }

      sampleFodder.scale.y = troughFillLevel;
      sampleFodder.position.y = 0.16 + troughFillLevel * 0.11;

      robot.updateVisuals({
        hopperLevelPct: hopperRef.current,
        wheelRotationRad: wheelAngle,
        augerRotationRad: augerAngle,
        isDispensing: dispensingRef.current,
        troughSide: dispensingRef.current ? 'north' : null,
        showSensors: sensorsRef.current,
        isNight: false,
        status: dispensingRef.current ? 'dispensing' : 'navigating',
        elapsedSec,
      });

      if (transitionActiveRef.current) {
        const pose = getRobotAnglePose(angleRef.current);
        _camGoal.set(...pose.pos);
        _targetGoal.set(...pose.target);
        const alpha = 1 - Math.exp(-6.5 * dt);
        camera.position.lerp(_camGoal, alpha);
        controls.target.lerp(_targetGoal, alpha);
        if (
          camera.position.distanceTo(_camGoal) < 0.04 &&
          controls.target.distanceTo(_targetGoal) < 0.04
        ) {
          transitionActiveRef.current = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObs.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      mats.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      className="overflow-hidden rounded-xl border border-slate-200 bg-white"
      data-testid="robot-3d-showcase"
    >
      <div className={`relative w-full bg-[#e6ede9] ${heightClassName}`}>
        <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

        {webglError && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900 p-6 text-center text-sm text-slate-200">
            3D Robot Viewer requires WebGL support in your browser.
          </div>
        )}

        <div className="pointer-events-none absolute top-4 left-4 z-10 rounded-lg border border-slate-900/15 bg-white/95 px-3 py-1.5 text-xs text-slate-900 shadow-sm">
          <span className="font-semibold text-emerald-800">3D Robot Inspector</span>
          <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
          <span className="text-slate-600">
            {isDispensingTest ? 'Side-Auger Dispensing into Concrete Trough' : 'Chute Stowed · Transit Mode'}
          </span>
        </div>

        <div className="pointer-events-none absolute top-4 right-4 z-10 hidden sm:block rounded-lg border border-slate-900/10 bg-slate-950/80 px-3 py-1.5 text-xs text-slate-200">
          Drag to orbit 360° · Scroll to zoom
        </div>
      </div>

      {/* Bottom Interactive Inspection Bar */}
      <div className="flex flex-col gap-3 border-t border-slate-200 bg-[#111815] px-4 py-3 text-white lg:flex-row lg:items-center lg:justify-between">
        {/* Camera Angles */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'hero', label: '3/4 Hero View' },
              { id: 'chute', label: 'Side Auger & Trough' },
              { id: 'front', label: 'Front Ultrasonic' },
              { id: 'rear', label: 'Rear ESP32 Bay' },
              { id: 'top', label: 'Top Hopper' },
            ] as const
          ).map((cam) => (
            <button
              key={cam.id}
              type="button"
              onClick={() => setAnglePreset(cam.id)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                anglePreset === cam.id
                  ? 'bg-emerald-700 text-white'
                  : 'bg-white/10 text-slate-200 hover:bg-white/20'
              }`}
            >
              {cam.label}
            </button>
          ))}
        </div>

        {/* Interactive Hardware Actuators */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsDispensingTest((v) => !v)}
            aria-pressed={isDispensingTest}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isDispensingTest
                ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                : 'bg-white/10 text-slate-200 hover:bg-white/20'
            }`}
          >
            {isDispensingTest ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isDispensingTest ? 'Chute Active (Dispensing)' : 'Test Dispense Chute'}
          </button>

          <button
            type="button"
            onClick={() => setIsDrivingTest((v) => !v)}
            aria-pressed={isDrivingTest}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              isDrivingTest
                ? 'bg-emerald-700 text-white'
                : 'bg-white/10 text-slate-200 hover:bg-white/20'
            }`}
          >
            <RotateCw className="h-3.5 w-3.5" />
            {isDrivingTest ? 'Wheels Spinning' : 'Spin Wheels'}
          </button>

          <button
            type="button"
            onClick={() => setShowSensors((v) => !v)}
            aria-pressed={showSensors}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              showSensors
                ? 'bg-emerald-700 text-white'
                : 'bg-white/10 text-slate-200 hover:bg-white/20'
            }`}
          >
            {showSensors ? <Radar className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showSensors ? 'Sensors On' : 'Sensors Off'}
          </button>

          <label className="flex items-center gap-2 rounded-md bg-white/10 px-2.5 py-1 text-xs text-slate-200">
            <span>Hopper</span>
            <input
              type="range"
              min={15}
              max={100}
              value={hopperPct}
              onChange={(e) => setHopperPct(Number(e.target.value))}
              aria-label="Hopper Fill Level"
              className="h-1.5 w-20 accent-emerald-500"
            />
            <span className="font-mono tabular-nums w-8 text-right">{hopperPct}%</span>
          </label>
        </div>
      </div>
    </div>
  );
};
