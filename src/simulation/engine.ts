export type RobotOperationalStatus =
  | 'docked'
  | 'loading'
  | 'navigating'
  | 'dispensing'
  | 'paused'
  | 'returning';

export type CameraPreset = 'overview' | 'top' | 'side' | 'follow' | 'robot-closeup';

export type MilestoneId = 1 | 2 | 3;

export type PageId =
  | 'home'
  | 'about'
  | 'goshala-3d'
  | 'milestones'
  | 'simulation'
  | 'how-it-works'
  | 'components'
  | 'benefits';

export interface Waypoint {
  id: string;
  x: number;
  z: number;
  label: string;
  stationIndex: number | null; // 1..8 for feeding troughs, null for transit
  troughSide: 'north' | 'south' | null;
}

export interface FeedingHistoryEntry {
  id: string;
  cycle: number;
  stationLabel: string;
  dispensedKg: number;
  timestampSim: string;
  hopperAfterPct: number;
}

export interface SimulationState {
  status: RobotOperationalStatus;
  resumeStatus: RobotOperationalStatus;
  x: number;
  z: number;
  headingRad: number;
  wheelRotationRad: number;
  augerRotationRad: number;
  waypointIndex: number;
  currentStation: number | null;
  locationLabel: string;
  hopperLevelPct: number;
  siloReservePct: number;
  batteryPct: number;
  motorLeftRpm: number;
  motorRightRpm: number;
  motorStatus: string;
  ultrasonicFrontCm: number;
  irTrackOffsetMm: number;
  sensorStatus: string;
  stationsCompleted: number;
  totalStations: number;
  totalCycles: number;
  dispenseTimerSec: number;
  loadTimerSec: number;
  simElapsedSec: number;
  troughLevels: number[]; // 8 troughs, 0..100
  history: FeedingHistoryEntry[];
  isDispensingActive: boolean;
  isLoadingFeedActive: boolean;
}

export const TOTAL_STATIONS = 8;
export const HOPPER_CAPACITY_KG = 80;
export const RATION_PER_STATION_KG = 9.0;
export const DISPENSE_DURATION_SEC = 1.8;
export const LOAD_DURATION_SEC = 2.0;
export const ROBOT_SPEED_MPS = 2.6;
export const FEED_PER_STATION_PCT = 11.25;

export const DOCK_POSITION = { x: -10.2, z: 0.0 };

export const TRACK_WAYPOINTS: Waypoint[] = [
  { id: 'dock', x: -10.2, z: 0.0, label: 'Reservoir & Charging Dock', stationIndex: null, troughSide: null },
  { id: 'north-entry', x: -8.4, z: -1.62, label: 'North Lane Entry', stationIndex: null, troughSide: null },
  { id: 'station-1', x: -6.0, z: -1.62, label: 'North Stall 01 · Trough A1', stationIndex: 1, troughSide: 'north' },
  { id: 'station-2', x: -2.0, z: -1.62, label: 'North Stall 02 · Trough A2', stationIndex: 2, troughSide: 'north' },
  { id: 'station-3', x: 2.0, z: -1.62, label: 'North Stall 03 · Trough A3', stationIndex: 3, troughSide: 'north' },
  { id: 'station-4', x: 6.0, z: -1.62, label: 'North Stall 04 · Trough A4', stationIndex: 4, troughSide: 'north' },
  { id: 'east-turn-n', x: 8.6, z: -1.0, label: 'East Aisle Turnaround', stationIndex: null, troughSide: null },
  { id: 'east-turn-s', x: 8.6, z: 1.0, label: 'South Lane Alignment', stationIndex: null, troughSide: null },
  { id: 'station-5', x: 6.0, z: 1.62, label: 'South Stall 05 · Trough B1', stationIndex: 5, troughSide: 'south' },
  { id: 'station-6', x: 2.0, z: 1.62, label: 'South Stall 06 · Trough B2', stationIndex: 6, troughSide: 'south' },
  { id: 'station-7', x: -2.0, z: 1.62, label: 'South Stall 07 · Trough B3', stationIndex: 7, troughSide: 'south' },
  { id: 'station-8', x: -6.0, z: 1.62, label: 'South Stall 08 · Trough B4', stationIndex: 8, troughSide: 'south' },
  { id: 'west-return', x: -8.4, z: 1.62, label: 'Dock Approach Lane', stationIndex: null, troughSide: null },
];

export function formatSimTime(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = Math.floor(totalSec % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function createInitialSimulationState(): SimulationState {
  return {
    status: 'docked',
    resumeStatus: 'docked',
    x: DOCK_POSITION.x,
    z: DOCK_POSITION.z,
    headingRad: 0, // facing +X initially
    wheelRotationRad: 0,
    augerRotationRad: 0,
    waypointIndex: 0,
    currentStation: null,
    locationLabel: 'Reservoir & Charging Dock',
    hopperLevelPct: 32,
    siloReservePct: 92,
    batteryPct: 96,
    motorLeftRpm: 0,
    motorRightRpm: 0,
    motorStatus: 'Standby · Brake Engaged',
    ultrasonicFrontCm: 185,
    irTrackOffsetMm: 0,
    sensorStatus: 'IR Lock · Clear Path',
    stationsCompleted: 0,
    totalStations: TOTAL_STATIONS,
    totalCycles: 0,
    dispenseTimerSec: 0,
    loadTimerSec: 0,
    simElapsedSec: 0,
    troughLevels: [12, 10, 14, 8, 12, 10, 15, 11],
    history: [],
    isDispensingActive: false,
    isLoadingFeedActive: false,
  };
}

export function startFeeding(state: SimulationState): SimulationState {
  if (state.status === 'navigating' || state.status === 'dispensing' || state.status === 'loading') {
    return state;
  }
  if (state.status === 'paused') {
    return resumeFeeding(state);
  }

  const needsRefill = state.hopperLevelPct < 92;
  const resetTroughs =
    state.stationsCompleted >= TOTAL_STATIONS
      ? [10, 10, 10, 10, 10, 10, 10, 10]
      : [...state.troughLevels];

  if (needsRefill && state.status === 'docked') {
    return {
      ...state,
      status: 'loading',
      resumeStatus: 'loading',
      loadTimerSec: 0,
      stationsCompleted: 0,
      currentStation: null,
      troughLevels: resetTroughs,
      locationLabel: 'Direct Collection at Reservoir Gate',
      motorStatus: 'Reservoir Gravity Valve Open',
      sensorStatus: '80 kg Hopper Ultrasonic Filling',
      isLoadingFeedActive: true,
      isDispensingActive: false,
    };
  }

  return {
    ...state,
    status: 'navigating',
    resumeStatus: 'navigating',
    waypointIndex: 1,
    stationsCompleted: 0,
    currentStation: null,
    troughLevels: resetTroughs,
    locationLabel: 'Departing Dock to North Lane',
    motorLeftRpm: 68,
    motorRightRpm: 68,
    motorStatus: 'DC Geared Drive · 68 RPM',
    sensorStatus: 'IR Track Follow + Ultrasonic Guard',
    isLoadingFeedActive: false,
    isDispensingActive: false,
  };
}

export function pauseFeeding(state: SimulationState): SimulationState {
  if (state.status === 'docked' || state.status === 'paused') {
    return state;
  }
  return {
    ...state,
    resumeStatus: state.status,
    status: 'paused',
    motorLeftRpm: 0,
    motorRightRpm: 0,
    motorStatus: 'Paused · Motors Halted',
    isDispensingActive: false,
    isLoadingFeedActive: false,
  };
}

export function resumeFeeding(state: SimulationState): SimulationState {
  if (state.status !== 'paused') {
    return state;
  }
  const target = state.resumeStatus === 'paused' ? 'navigating' : state.resumeStatus;
  return {
    ...state,
    status: target,
    motorLeftRpm: target === 'navigating' || target === 'returning' ? 68 : 0,
    motorRightRpm: target === 'navigating' || target === 'returning' ? 68 : 0,
    motorStatus:
      target === 'dispensing'
        ? 'Feed Screw Auger Active'
        : target === 'loading'
          ? 'Reservoir Gravity Valve Open'
          : 'DC Geared Drive · 68 RPM',
    isDispensingActive: target === 'dispensing',
    isLoadingFeedActive: target === 'loading',
  };
}

export function returnToDock(state: SimulationState): SimulationState {
  if (state.status === 'docked') {
    return state;
  }
  return {
    ...state,
    status: 'returning',
    resumeStatus: 'returning',
    isDispensingActive: false,
    isLoadingFeedActive: false,
    currentStation: null,
    locationLabel: 'Returning to Reservoir & Charging Dock',
    motorLeftRpm: 72,
    motorRightRpm: 72,
    motorStatus: 'Return Transit · 72 RPM',
    sensorStatus: 'IR Return Path Active',
  };
}

export function resetSimulation(): SimulationState {
  return createInitialSimulationState();
}

function normalizeAngle(rad: number): number {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function stepSimulation(state: SimulationState, rawDtSec: number): SimulationState {
  const dt = Math.min(Math.max(rawDtSec, 0), 0.1);
  if (dt <= 0) return state;

  if (state.status === 'paused') {
    return state;
  }

  if (state.status === 'docked') {
    const rechargedBattery = Math.min(100, state.batteryPct + dt * 2.5);
    return {
      ...state,
      batteryPct: Number(rechargedBattery.toFixed(2)),
      motorLeftRpm: 0,
      motorRightRpm: 0,
      ultrasonicFrontCm: 185,
      irTrackOffsetMm: 0,
      isDispensingActive: false,
      isLoadingFeedActive: false,
    };
  }

  const nextElapsed = state.simElapsedSec + dt;

  // Loading feed from reservoir into robot hopper
  if (state.status === 'loading') {
    const nextLoadTimer = state.loadTimerSec + dt;
    const progress = Math.min(1, nextLoadTimer / LOAD_DURATION_SEC);
    const nextHopper = Math.min(100, 32 + progress * 68);
    const nextSilo = Math.max(20, state.siloReservePct - dt * 1.4);

    if (nextLoadTimer >= LOAD_DURATION_SEC) {
      return {
        ...state,
        simElapsedSec: nextElapsed,
        status: 'navigating',
        resumeStatus: 'navigating',
        waypointIndex: 1,
        hopperLevelPct: 100,
        siloReservePct: Number(nextSilo.toFixed(1)),
        loadTimerSec: 0,
        locationLabel: 'Departing Dock · Hopper Full',
        motorLeftRpm: 68,
        motorRightRpm: 68,
        motorStatus: 'DC Geared Drive · 68 RPM',
        sensorStatus: 'IR Track Follow + Ultrasonic Clear',
        isLoadingFeedActive: false,
      };
    }

    return {
      ...state,
      simElapsedSec: nextElapsed,
      loadTimerSec: nextLoadTimer,
      hopperLevelPct: Number(nextHopper.toFixed(1)),
      siloReservePct: Number(nextSilo.toFixed(1)),
      augerRotationRad: state.augerRotationRad + dt * 6.5,
      isLoadingFeedActive: true,
    };
  }

  // Dispensing feed at a cattle station
  if (state.status === 'dispensing') {
    const nextDispenseTimer = state.dispenseTimerSec + dt;
    const stationIdx = (state.currentStation ?? 1) - 1;
    const nextTroughs = [...state.troughLevels];
    nextTroughs[stationIdx] = Math.min(100, nextTroughs[stationIdx] + dt * 42);
    const nextHopper = Math.max(5, state.hopperLevelPct - (FEED_PER_STATION_PCT / DISPENSE_DURATION_SEC) * dt);
    const nextBattery = Math.max(10, state.batteryPct - dt * 0.25);

    if (nextDispenseTimer >= DISPENSE_DURATION_SEC) {
      const wp = TRACK_WAYPOINTS[state.waypointIndex];
      const completed = Math.min(TOTAL_STATIONS, state.stationsCompleted + 1);
      const nextWpIndex = (state.waypointIndex + 1) % TRACK_WAYPOINTS.length;
      const isLastStation = nextWpIndex === 0;
      const newEntry: FeedingHistoryEntry = {
        id: `cycle-${state.totalCycles + 1}-st-${wp.stationIndex}-${Math.round(nextElapsed * 10)}`,
        cycle: state.totalCycles + 1,
        stationLabel: wp.label,
        dispensedKg: RATION_PER_STATION_KG,
        timestampSim: formatSimTime(nextElapsed),
        hopperAfterPct: Math.round(nextHopper),
      };

      return {
        ...state,
        simElapsedSec: nextElapsed,
        status: isLastStation ? 'returning' : 'navigating',
        resumeStatus: isLastStation ? 'returning' : 'navigating',
        waypointIndex: nextWpIndex,
        currentStation: null,
        dispenseTimerSec: 0,
        stationsCompleted: completed,
        hopperLevelPct: Number(nextHopper.toFixed(1)),
        batteryPct: Number(nextBattery.toFixed(2)),
        troughLevels: nextTroughs,
        history: [newEntry, ...state.history].slice(0, 16),
        locationLabel: isLastStation ? 'Returning to Dock' : `Transit toward ${TRACK_WAYPOINTS[nextWpIndex].label}`,
        motorLeftRpm: 68,
        motorRightRpm: 68,
        motorStatus: 'DC Geared Drive · 68 RPM',
        sensorStatus: 'IR Track Follow · Path Clear',
        isDispensingActive: false,
      };
    }

    return {
      ...state,
      simElapsedSec: nextElapsed,
      dispenseTimerSec: nextDispenseTimer,
      augerRotationRad: state.augerRotationRad + dt * 9.0,
      hopperLevelPct: Number(nextHopper.toFixed(1)),
      batteryPct: Number(nextBattery.toFixed(2)),
      troughLevels: nextTroughs,
      motorLeftRpm: 0,
      motorRightRpm: 0,
      motorStatus: 'Screw Auger Dispensing · 120 RPM',
      sensorStatus: `Station 0${state.currentStation} IR Marker Locked`,
      isDispensingActive: true,
    };
  }

  // Navigating along waypoints or returning directly to dock
  const targetWp =
    state.status === 'returning' && state.waypointIndex === 0
      ? TRACK_WAYPOINTS[0]
      : TRACK_WAYPOINTS[state.waypointIndex];

  const dx = targetWp.x - state.x;
  const dz = targetWp.z - state.z;
  const dist = Math.hypot(dx, dz);
  const stepDist = ROBOT_SPEED_MPS * dt;

  const targetHeading = Math.atan2(dz, dx);
  const headingDiff = normalizeAngle(targetHeading - state.headingRad);
  const smoothedHeading = normalizeAngle(state.headingRad + headingDiff * Math.min(1, dt * 8));

  const nextBattery = Math.max(10, state.batteryPct - dt * 0.32);
  const irOscillation = Math.round(Math.sin(nextElapsed * 4.2) * 3);
  const ultrasonicDist = Math.round(145 + Math.cos(nextElapsed * 1.7) * 35);

  if (dist <= stepDist + 0.04) {
    // Arrived at waypoint
    const arrivedX = targetWp.x;
    const arrivedZ = targetWp.z;

    if (state.status === 'returning' && targetWp.id === 'dock') {
      const completedCycle = state.stationsCompleted > 0 ? state.totalCycles + 1 : state.totalCycles;
      return {
        ...state,
        simElapsedSec: nextElapsed,
        status: 'docked',
        resumeStatus: 'docked',
        x: arrivedX,
        z: arrivedZ,
        headingRad: 0,
        waypointIndex: 0,
        currentStation: null,
        totalCycles: completedCycle,
        batteryPct: Number(nextBattery.toFixed(2)),
        locationLabel: 'Docked · Charging & Ready',
        motorLeftRpm: 0,
        motorRightRpm: 0,
        motorStatus: 'Docked · Auto-Charging Active',
        ultrasonicFrontCm: 185,
        irTrackOffsetMm: 0,
        sensorStatus: 'Dock Proximity Switch Engaged',
        isDispensingActive: false,
      };
    }

    if (state.status === 'navigating' && targetWp.stationIndex !== null) {
      return {
        ...state,
        simElapsedSec: nextElapsed,
        status: 'dispensing',
        resumeStatus: 'dispensing',
        x: arrivedX,
        z: arrivedZ,
        headingRad: targetHeading,
        currentStation: targetWp.stationIndex,
        dispenseTimerSec: 0,
        batteryPct: Number(nextBattery.toFixed(2)),
        locationLabel: targetWp.label,
        motorLeftRpm: 0,
        motorRightRpm: 0,
        motorStatus: 'Screw Auger Dispensing · 120 RPM',
        ultrasonicFrontCm: 162,
        irTrackOffsetMm: 0,
        sensorStatus: `Station 0${targetWp.stationIndex} IR Marker Locked`,
        isDispensingActive: true,
      };
    }

    // Transit waypoint: advance to next
    const nextWpIndex = (state.waypointIndex + 1) % TRACK_WAYPOINTS.length;
    const returningHome = nextWpIndex === 0;
    return {
      ...state,
      simElapsedSec: nextElapsed,
      x: arrivedX,
      z: arrivedZ,
      headingRad: targetHeading,
      waypointIndex: nextWpIndex,
      status: returningHome ? 'returning' : state.status,
      resumeStatus: returningHome ? 'returning' : state.resumeStatus,
      batteryPct: Number(nextBattery.toFixed(2)),
      locationLabel: TRACK_WAYPOINTS[nextWpIndex].label,
      ultrasonicFrontCm: ultrasonicDist,
      irTrackOffsetMm: irOscillation,
    };
  }

  // Advance along segment
  const nx = state.x + (dx / dist) * stepDist;
  const nz = state.z + (dz / dist) * stepDist;
  const differentialBias = Math.round(headingDiff * 14);

  return {
    ...state,
    simElapsedSec: nextElapsed,
    x: nx,
    z: nz,
    headingRad: smoothedHeading,
    wheelRotationRad: state.wheelRotationRad + stepDist / 0.22,
    batteryPct: Number(nextBattery.toFixed(2)),
    locationLabel: targetWp.label,
    motorLeftRpm: 68 - differentialBias,
    motorRightRpm: 68 + differentialBias,
    motorStatus: state.status === 'returning' ? 'Return Transit · 72 RPM' : 'DC Geared Drive · 68 RPM',
    ultrasonicFrontCm: ultrasonicDist,
    irTrackOffsetMm: irOscillation,
    sensorStatus: 'IR Track Follow · Ultrasonic Clear',
  };
}
