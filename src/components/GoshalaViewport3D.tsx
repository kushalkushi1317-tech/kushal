import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Play,
  Pause,
  RotateCcw,
  Home as DockIcon,
  Sun,
  Moon,
  Tag,
  Radar,
  Eye,
  ChevronDown,
  ChevronUp,
  Video,
} from 'lucide-react';
import { createMaterialLibrary } from '../three/materials';
import { createFeedingRobot } from '../three/robotModel';
import { createGoshalaEnvironment } from '../three/goshalaEnvironment';
import {
  CameraPreset,
  SimulationState,
  TRACK_WAYPOINTS,
} from '../simulation/engine';

export type FocusTarget =
  | CameraPreset
  | 'milestone-1'
  | 'milestone-2'
  | 'milestone-3'
  | 'step-reservoir'
  | 'step-loading'
  | 'step-navigation'
  | 'step-dispensing'
  | 'step-docking';

interface GoshalaViewport3DProps {
  simState: SimulationState;
  onStepSim: (dtSec: number) => void;
  cameraPreset: FocusTarget;
  onCameraPresetChange?: (preset: CameraPreset) => void;
  isNightMode: boolean;
  onToggleNightMode?: () => void;
  showLabels: boolean;
  onToggleLabels?: () => void;
  showSensors: boolean;
  onToggleSensors?: () => void;
  onStartFeeding?: () => void;
  onPauseFeeding?: () => void;
  onResumeFeeding?: () => void;
  onResetSimulation?: () => void;
  onReturnToDock?: () => void;
  showControlDock?: boolean;
  heightClassName?: string;
  compactHeaderLabel?: string;
}

const _camGoal = new THREE.Vector3();
const _targetGoal = new THREE.Vector3();
const _projVec = new THREE.Vector3();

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

function getPresetPose(
  preset: FocusTarget,
  robotX: number,
  robotZ: number,
): { pos: [number, number, number]; target: [number, number, number] } {
  switch (preset) {
    case 'top':
      return { pos: [0, 26, 0.01], target: [0, 0, 0] };
    case 'side':
      return { pos: [0, 4.2, 19.5], target: [0, 1.4, 0] };
    case 'follow':
      return { pos: [robotX - 4.4, 3.2, robotZ + 4.2], target: [robotX, 0.65, robotZ] };
    case 'robot-closeup':
      return {
        pos: [robotX + 2.35, 1.85, robotZ + (robotZ <= 0 ? 1.85 : -1.85)],
        target: [robotX + 0.05, 0.5, robotZ + (robotZ <= 0 ? -0.58 : 0.58)],
      };
    case 'milestone-1':
    case 'step-reservoir':
    case 'step-loading':
      return { pos: [-15.2, 3.8, 5.4], target: [-10.28, 1.75, 0] };
    case 'milestone-2':
    case 'step-navigation':
      return { pos: [robotX + 3.0, 2.5, robotZ + 3.4], target: [robotX, 0.55, robotZ] };
    case 'milestone-3':
    case 'step-dispensing':
      return { pos: [10.5, 9.5, 13.5], target: [0, 1.0, 0] };
    case 'step-docking':
      return { pos: [-13.6, 3.4, 4.2], target: [-10.2, 0.6, 0] };
    case 'overview':
    default:
      return { pos: [-16.5, 10.5, 15.5], target: [-1.0, 1.0, 0] };
  }
}

export const GoshalaViewport3D: React.FC<GoshalaViewport3DProps> = ({
  simState,
  onStepSim,
  cameraPreset,
  onCameraPresetChange,
  isNightMode,
  onToggleNightMode,
  showLabels,
  onToggleLabels,
  showSensors,
  onToggleSensors,
  onStartFeeding,
  onPauseFeeding,
  onResumeFeeding,
  onResetSimulation,
  onReturnToDock,
  showControlDock = true,
  heightClassName = 'h-[560px] lg:h-[640px]',
  compactHeaderLabel,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelOverlayRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [dockCollapsed, setDockCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false,
  );
  const [webglError, setWebglError] = useState(false);

  // Store latest React state/callbacks in refs so WebGL mounts once
  const simStateRef = useRef(simState);
  simStateRef.current = simState;

  const onStepSimRef = useRef(onStepSim);
  onStepSimRef.current = onStepSim;

  const cameraPresetRef = useRef<FocusTarget>(cameraPreset);
  const transitionActiveRef = useRef(true);
  const prevPresetRef = useRef<FocusTarget>(cameraPreset);
  if (prevPresetRef.current !== cameraPreset) {
    prevPresetRef.current = cameraPreset;
    cameraPresetRef.current = cameraPreset;
    transitionActiveRef.current = true;
  }

  const isNightRef = useRef(isNightMode);
  isNightRef.current = isNightMode;

  const showLabelsRef = useRef(showLabels);
  showLabelsRef.current = showLabels;

  const showSensorsRef = useRef(showSensors);
  showSensorsRef.current = showSensors;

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
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);
    renderer.setSize(width, height);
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
    const dayBg = new THREE.Color(0xdde8e2);
    const nightBg = new THREE.Color(0x0f1714);
    scene.background = dayBg.clone();
    scene.fog = new THREE.FogExp2(0xdde8e2, 0.013);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.2, 160);
    const initialPose = getPresetPose(
      cameraPresetRef.current,
      simStateRef.current.x,
      simStateRef.current.z,
    );
    camera.position.set(...initialPose.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initialPose.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 3.5;
    controls.maxDistance = 42;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.update();

    controls.addEventListener('start', () => {
      transitionActiveRef.current = false;
    });

    // Balanced 3-point lighting rig (1 shadow caster + Hemisphere fill + Rim light)
    const hemiLight = new THREE.HemisphereLight(0xbfd8e8, 0x4b5842, 0.56);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff4de, 1.35);
    sunLight.position.set(16, 24, 14);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 65;
    const d = 18;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xc7e2f5, 0.45);
    rimLight.position.set(-16, 10, -14);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const mats = createMaterialLibrary(maxAniso);
    const environment = createGoshalaEnvironment(mats);
    const robot = createFeedingRobot(mats);

    scene.add(environment.root);
    scene.add(robot.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 320);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs = new ResizeObserver(handleResize);
    resizeObs.observe(container);

    let frameId = 0;
    let lastTimeMs = performance.now();
    let elapsedSec = 0;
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
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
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
      const rawDt = Math.max(0, (nowMs - lastTimeMs) / 1000);
      const dt = Math.min(rawDt, 0.4);
      lastTimeMs = nowMs;
      elapsedSec += dt;

      // Advance simulation engine in fixed 0.05s sub-steps so speed is real-time even on software WebGL
      let rem = dt;
      while (rem > 0.0001) {
        const sub = Math.min(rem, 0.05);
        onStepSimRef.current(sub);
        rem -= sub;
      }

      const st = simStateRef.current;
      const night = isNightRef.current;
      const preset = cameraPresetRef.current;

      // Smooth Day / Night sky, fog & key light blending
      const targetBg = night ? nightBg : dayBg;
      (scene.background as THREE.Color).lerp(targetBg, 0.12);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(scene.background as THREE.Color);
        scene.fog.density = night ? 0.017 : 0.011;
      }
      sunLight.intensity += ((night ? 0.25 : 1.35) - sunLight.intensity) * 0.12;
      hemiLight.intensity += ((night ? 0.3 : 0.56) - hemiLight.intensity) * 0.12;
      rimLight.intensity += ((night ? 0.25 : 0.45) - rimLight.intensity) * 0.12;

      // Update robot transform and articulated sub-parts
      robot.root.position.set(st.x, 0, st.z);
      robot.root.rotation.y = -st.headingRad;

      const activeWp = TRACK_WAYPOINTS[st.waypointIndex];
      robot.updateVisuals({
        hopperLevelPct: st.hopperLevelPct,
        wheelRotationRad: st.wheelRotationRad,
        augerRotationRad: st.augerRotationRad,
        isDispensing: st.isDispensingActive,
        troughSide: activeWp?.troughSide ?? null,
        showSensors: showSensorsRef.current,
        isNight: night,
        status: st.status,
        elapsedSec,
      });

      // Roof transparency in Top View or Reservoir Focus so interior silo & robot are clear
      const roofOpacity =
        preset === 'top'
          ? 0.12
          : preset === 'milestone-1' || preset === 'step-reservoir' || preset === 'step-loading'
            ? 0.25
            : 0.92;
      environment.updateEnvironment({
        elapsedSec,
        troughLevels: st.troughLevels,
        isLoadingFeed: st.isLoadingFeedActive,
        isNight: night,
        roofOpacity,
      });

      // Smooth camera transition or Follow Robot / Close-Up tracking
      if (preset === 'follow' || preset === 'robot-closeup') {
        const pose = getPresetPose(preset, st.x, st.z);
        _camGoal.set(...pose.pos);
        _targetGoal.set(...pose.target);
        const dampAlpha = 1 - Math.exp(-5.0 * dt);
        camera.position.lerp(_camGoal, dampAlpha);
        controls.target.lerp(_targetGoal, dampAlpha);
      } else if (transitionActiveRef.current) {
        const pose = getPresetPose(preset, st.x, st.z);
        _camGoal.set(...pose.pos);
        _targetGoal.set(...pose.target);
        const dampAlpha = 1 - Math.exp(-6.0 * dt);
        camera.position.lerp(_camGoal, dampAlpha);
        controls.target.lerp(_targetGoal, dampAlpha);
        if (camera.position.distanceTo(_camGoal) < 0.08 && controls.target.distanceTo(_targetGoal) < 0.05) {
          transitionActiveRef.current = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      // Update projected 3D DOM labels without React state updates
      if (showLabelsRef.current) {
        const canvasW = renderer.domElement.clientWidth;
        const canvasH = renderer.domElement.clientHeight;

        const updateDomLabel = (id: string, worldPos: THREE.Vector3) => {
          const el = labelOverlayRefs.current[id];
          if (!el) return;
          _projVec.copy(worldPos).project(camera);
          if (_projVec.z > 1 || _projVec.z < -1) {
            el.style.opacity = '0';
            return;
          }
          const sx = ((_projVec.x + 1) / 2) * canvasW;
          const sy = ((-_projVec.y + 1) / 2) * canvasH;
          if (sx < 60 || sx > canvasW - 60 || sy < 48 || sy > canvasH - 135) {
            el.style.opacity = '0';
            return;
          }
          el.style.opacity = '1';
          el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
        };

        environment.labelAnchors.forEach((anchor) => {
          updateDomLabel(anchor.id, anchor.worldPos);
        });
        _projVec.set(st.x, 1.85, st.z);
        updateDomLabel('robot-live', _projVec);
      }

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

  const isRunning =
    simState.status === 'navigating' ||
    simState.status === 'dispensing' ||
    simState.status === 'loading' ||
    simState.status === 'returning';

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-slate-200 bg-[#d8e3dd] ${heightClassName}`}
      data-testid="goshala-3d-viewport"
      data-sim-status={simState.status}
    >
      {/* Dedicated empty Three.js WebGL mount container */}
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Graceful fallback if WebGL fails */}
      {webglError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 p-6 text-center text-white">
          <p className="font-display text-lg font-semibold">3D Simulation Canvas Unavailable</p>
          <p className="mt-2 max-w-md text-sm text-slate-300">
            Hardware or software WebGL context could not be initialized in this browser session.
          </p>
        </div>
      )}

      {/* Minimal Top-Left Context Badge */}
      <div className="pointer-events-none absolute top-4 left-4 z-10 flex max-w-[calc(100%-2rem)] flex-wrap items-center gap-2 sm:max-w-[56%]">
        <div className="truncate rounded-lg border border-slate-900/15 bg-white/95 px-3 py-1.5 text-xs font-medium text-slate-900 shadow-sm">
          <span className="font-semibold text-emerald-800">
            {compactHeaderLabel || 'Interactive 3D Goshala'}
          </span>
          <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-slate-700">
            {simState.locationLabel}
          </span>
        </div>
      </div>

      {/* Top-Right Compact Navigation Hint */}
      <div className="pointer-events-none absolute top-4 right-4 z-10 hidden sm:block">
        <div className="rounded-lg border border-slate-900/10 bg-slate-950/80 px-3 py-1.5 text-xs text-slate-200">
          Drag to orbit · Scroll to zoom · Right-drag to pan
        </div>
      </div>

      {/* Projected 3D Scene Labels (positioned directly via refs) */}
      {showLabels && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {[
            { id: 'reservoir', label: 'Direct Overhead Feed Reservoir', sublabel: 'Gravity Valve Collection' },
            { id: 'dock', label: 'Robot Charging & Load Bay', sublabel: '24V Auto-Dock Pad' },
            { id: 'north-trough', label: 'North Feeding Troughs (A1–A4)', sublabel: '4 Cattle Stations' },
            { id: 'south-trough', label: 'South Feeding Troughs (B1–B4)', sublabel: '4 Cattle Stations' },
            { id: 'fans', label: 'Overhead Ventilation Fans', sublabel: 'Airflow System' },
            { id: 'gate', label: 'Entry & Exit Gates', sublabel: 'Tubular Steel Access' },
            { id: 'robot-live', label: 'Autonomous Feeding Robot', sublabel: `Hopper ${Math.round(simState.hopperLevelPct)}%` },
          ].map((item) => (
            <div
              key={item.id}
              ref={(el) => {
                labelOverlayRefs.current[item.id] = el;
              }}
              className="absolute top-0 left-0 rounded-md border border-slate-900/20 bg-slate-950/85 px-2.5 py-1 text-[11px] leading-tight text-white shadow-sm transition-opacity duration-150"
              style={{ opacity: 0 }}
            >
              <div className="font-semibold">{item.label}</div>
              <div className="text-[10px] text-emerald-300">{item.sublabel}</div>
            </div>
          ))}
        </div>
      )}

      {/* Collapsible Bottom Control Dock (Zero Mid-Screen Occlusion) */}
      {showControlDock && (
        <div className="pointer-events-auto absolute bottom-3 left-1/2 z-20 w-[min(960px,96%)] -translate-x-1/2">
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setDockCollapsed((v) => !v)}
              aria-expanded={!dockCollapsed}
              aria-label={dockCollapsed ? 'Show Simulation Controls' : 'Hide Simulation Controls'}
              className="flex items-center gap-1.5 rounded-t-lg border border-b-0 border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50"
            >
              {dockCollapsed ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" />
                  <span>Show Controls</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" />
                  <span>Hide Controls</span>
                </>
              )}
            </button>
          </div>

          {!dockCollapsed && (
            <div className="rounded-xl border border-slate-300 bg-[#111815]/95 p-2.5 text-white shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {/* Primary Feeding Controls */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {!isRunning && simState.status !== 'paused' && (
                    <button
                      type="button"
                      onClick={onStartFeeding}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap shrink-0"
                    >
                      <Play className="h-3.5 w-3.5" />
                      Start Feeding
                    </button>
                  )}

                  {isRunning && (
                    <button
                      type="button"
                      onClick={onPauseFeeding}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-amber-500 whitespace-nowrap shrink-0"
                    >
                      <Pause className="h-3.5 w-3.5" />
                      Pause Feeding
                    </button>
                  )}

                  {simState.status === 'paused' && (
                    <button
                      type="button"
                      onClick={onResumeFeeding}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap shrink-0"
                    >
                      <Play className="h-3.5 w-3.5" />
                      Resume Feeding
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onReturnToDock}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs font-medium text-slate-100 transition-colors hover:bg-white/20 whitespace-nowrap shrink-0"
                  >
                    <DockIcon className="h-3.5 w-3.5" />
                    Return to Dock
                  </button>

                  <button
                    type="button"
                    onClick={onResetSimulation}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs font-medium text-slate-100 transition-colors hover:bg-white/20 whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Simulation
                  </button>
                </div>

                {/* Camera Presets */}
                <div className="flex flex-wrap items-center gap-1">
                  {(
                    [
                      { id: 'overview', label: 'Overview' },
                      { id: 'top', label: 'Camera Top View' },
                      { id: 'side', label: 'Camera Side View' },
                      { id: 'follow', label: 'Follow Robot' },
                      { id: 'robot-closeup', label: 'Robot Close-Up' },
                    ] as const
                  ).map((cam) => {
                    const active = cameraPreset === cam.id;
                    return (
                      <button
                        key={cam.id}
                        type="button"
                        onClick={() => onCameraPresetChange?.(cam.id)}
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-emerald-700 text-white'
                            : 'bg-white/10 text-slate-200 hover:bg-white/20'
                        }`}
                      >
                        <Video className="h-3 w-3" />
                        {cam.label}
                      </button>
                    );
                  })}
                </div>

                {/* Environment & Visualization Toggles */}
                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={onToggleNightMode}
                    aria-pressed={isNightMode}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isNightMode
                        ? 'bg-amber-600 text-white'
                        : 'bg-white/10 text-slate-200 hover:bg-white/20'
                    }`}
                  >
                    {isNightMode ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
                    {isNightMode ? 'Night Mode' : 'Day Mode'}
                  </button>

                  <button
                    type="button"
                    onClick={onToggleLabels}
                    aria-pressed={showLabels}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      showLabels
                        ? 'bg-emerald-700 text-white'
                        : 'bg-white/10 text-slate-200 hover:bg-white/20'
                    }`}
                  >
                    <Tag className="h-3.5 w-3.5" />
                    {showLabels ? 'Hide Labels' : 'Show Labels'}
                  </button>

                  <button
                    type="button"
                    onClick={onToggleSensors}
                    aria-pressed={showSensors}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      showSensors
                        ? 'bg-emerald-700 text-white'
                        : 'bg-white/10 text-slate-200 hover:bg-white/20'
                    }`}
                  >
                    {showSensors ? <Radar className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {showSensors ? 'Hide Sensors' : 'Show Sensors'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
