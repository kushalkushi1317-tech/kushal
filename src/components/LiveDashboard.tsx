import React from 'react';
import { Info, Battery, Gauge, Radar, CheckCircle2, Layers } from 'lucide-react';
import { HOPPER_CAPACITY_KG, SimulationState, formatSimTime } from '../simulation/engine';

interface LiveDashboardProps {
  simState: SimulationState;
}

function getStatusBadge(status: SimulationState['status']): {
  label: string;
  classes: string;
} {
  switch (status) {
    case 'loading':
      return { label: 'Loading Feed at Silo', classes: 'bg-sky-100 text-sky-900 border-sky-300' };
    case 'navigating':
      return { label: 'Navigating Feeding Track', classes: 'bg-emerald-100 text-emerald-900 border-emerald-300' };
    case 'dispensing':
      return { label: 'Dispensing Ration', classes: 'bg-emerald-700 text-white border-emerald-800' };
    case 'paused':
      return { label: 'Paused by Operator', classes: 'bg-amber-100 text-amber-950 border-amber-300' };
    case 'returning':
      return { label: 'Returning to Dock', classes: 'bg-slate-200 text-slate-900 border-slate-300' };
    case 'docked':
    default:
      return { label: 'Docked & Ready', classes: 'bg-slate-100 text-slate-800 border-slate-300' };
  }
}

export const LiveDashboard: React.FC<LiveDashboardProps> = ({ simState }) => {
  const statusInfo = getStatusBadge(simState.status);
  const feedingProgressPct = Math.round(
    (simState.stationsCompleted / simState.totalStations) * 100,
  );

  return (
    <div className="space-y-6" data-testid="live-telemetry-dashboard">
      {/* Explicit Simulation Data Disclosure */}
      <div className="flex flex-col gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5 sm:items-center">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 sm:mt-0" />
          <span>
            <strong>Simulated Sensor &amp; Telemetry Data:</strong> All readings below are generated
            live by the client-side physics and robotics simulation model. No physical ESP32 hardware
            is connected.
          </span>
        </div>
        <span className="font-mono tabular-nums font-medium text-amber-900 whitespace-nowrap shrink-0">
          Sim Clock: {formatSimTime(simState.simElapsedSec)}
        </span>
      </div>

      {/* Primary Telemetry Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* 1. Robot Operational Status & Location */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Operational Status</span>
            <Layers className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-2">
            <span
              className={`inline-block rounded-md border px-2.5 py-1 text-xs font-semibold ${statusInfo.classes}`}
              data-testid="dash-robot-status"
            >
              {statusInfo.label}
            </span>
          </div>
          <div className="mt-3 border-t border-slate-100 pt-2.5 text-xs">
            <div className="text-slate-500">Robot Location</div>
            <div className="mt-0.5 font-medium text-slate-900" data-testid="dash-robot-location">
              {simState.locationLabel}
            </div>
            <div className="mt-1 font-mono tabular-nums text-[11px] text-slate-500">
              XY ({simState.x.toFixed(1)}m, {simState.z.toFixed(1)}m)
            </div>
          </div>
        </div>

        {/* 2. Current Feeding Station & Progress */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Feeding Progress</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-display text-2xl font-bold tabular-nums text-slate-900" data-testid="dash-stations-completed">
              {simState.stationsCompleted} / {simState.totalStations}
            </span>
            <span className="font-mono text-xs tabular-nums text-emerald-800">
              {feedingProgressPct}%
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full bg-emerald-600 transition-all duration-200"
              style={{ width: `${feedingProgressPct}%` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
            <span className="text-slate-500">Current Station</span>
            <span className="font-mono font-semibold tabular-nums text-slate-900">
              {simState.currentStation ? `Station 0${simState.currentStation}` : 'In Transit / Dock'}
            </span>
          </div>
        </div>

        {/* 3. Feed Hopper Level & Total Cycles */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Feed Hopper Level</span>
            <span className="font-mono tabular-nums text-slate-600">Max {HOPPER_CAPACITY_KG} kg</span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-display text-2xl font-bold tabular-nums text-slate-900" data-testid="dash-hopper-level">
              {Math.round(simState.hopperLevelPct)}%
            </span>
            <span className="font-mono text-xs tabular-nums text-slate-600">
              {((simState.hopperLevelPct / 100) * HOPPER_CAPACITY_KG).toFixed(1)} kg
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full bg-emerald-700 transition-all duration-200"
              style={{ width: `${Math.round(simState.hopperLevelPct)}%` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
            <span className="text-slate-500">Total Feeding Cycles</span>
            <span className="font-mono font-semibold tabular-nums text-slate-900" data-testid="dash-total-cycles">
              {simState.totalCycles}
            </span>
          </div>
        </div>

        {/* 4. Battery, Motor & Sensor Telemetry */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Battery Level (24V Pack)</span>
            <Battery className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-display text-2xl font-bold tabular-nums text-slate-900">
              {Math.round(simState.batteryPct)}%
            </span>
            <span className="font-mono text-xs tabular-nums text-slate-600">
              {(23.2 + (simState.batteryPct / 100) * 2.4).toFixed(1)} V
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full transition-all duration-200 ${
                simState.batteryPct > 30 ? 'bg-emerald-600' : 'bg-amber-600'
              }`}
              style={{ width: `${Math.round(simState.batteryPct)}%` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
            <span className="text-slate-500">Silo Reserve</span>
            <span className="font-mono font-semibold tabular-nums text-slate-900">
              {Math.round(simState.siloReservePct)}%
            </span>
          </div>
        </div>
      </div>

      {/* Motor & Sensor Detailed Strip + Station Trough Bars */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <Gauge className="h-4 w-4 text-emerald-700" />
            <span>Motor &amp; Actuator Telemetry (Simulated)</span>
          </div>
          <dl className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
              <dt className="text-slate-500">Motor Status</dt>
              <dd className="font-medium text-slate-900">{simState.motorStatus}</dd>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
              <dt className="text-slate-500">Left / Right Drive RPM</dt>
              <dd className="font-mono tabular-nums text-slate-900">
                {simState.motorLeftRpm} / {simState.motorRightRpm} RPM
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-500">Screw Auger State</dt>
              <dd className="font-mono tabular-nums text-slate-900">
                {simState.isDispensingActive ? 'Dispensing · 120 RPM' : 'Idle · 0 RPM'}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <Radar className="h-4 w-4 text-emerald-700" />
            <span>Sensor Array Readings (Simulated)</span>
          </div>
          <dl className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
              <dt className="text-slate-500">Sensor Status</dt>
              <dd className="font-medium text-slate-900">{simState.sensorStatus}</dd>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
              <dt className="text-slate-500">Front Ultrasonic Distance</dt>
              <dd className="font-mono tabular-nums text-slate-900">
                {simState.ultrasonicFrontCm} cm
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-500">IR Line Alignment Offset</dt>
              <dd className="font-mono tabular-nums text-slate-900">
                {simState.irTrackOffsetMm >= 0 ? `+${simState.irTrackOffsetMm}` : simState.irTrackOffsetMm} mm
              </dd>
            </div>
          </dl>
        </div>

        {/* 8 Trough Levels Mini Overview */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>Trough Feed Distribution (A1–B4)</span>
            <span className="font-mono text-[11px] font-normal text-slate-500">Simulated %</span>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {simState.troughLevels.map((lvl, idx) => {
              const label = idx < 4 ? `A${idx + 1}` : `B${idx - 3}`;
              const isCurrent = simState.currentStation === idx + 1;
              return (
                <div
                  key={label}
                  className={`rounded-lg border px-2 py-1.5 text-center ${
                    isCurrent ? 'border-emerald-600 bg-emerald-50' : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="text-[11px] font-semibold text-slate-700">{label}</div>
                  <div className="mt-0.5 font-mono text-xs tabular-nums text-slate-900">
                    {Math.round(lvl)}%
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Feeding Cycle History Table */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Simulated Feeding History Log
            </h3>
            <p className="text-xs text-slate-500">
              Records each station dispensing event during the active simulation session.
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-slate-500">
            {simState.history.length} events
          </span>
        </div>

        {simState.history.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-500">
            No feeding deliveries recorded yet. Press <strong>Start Feeding</strong> in the 3D viewport
            controls to begin a cycle.
          </div>
        ) : (
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500">
                  <th className="py-2 pr-4 font-medium">Sim Time</th>
                  <th className="py-2 pr-4 font-medium">Cycle</th>
                  <th className="py-2 pr-4 font-medium">Feeding Station</th>
                  <th className="py-2 pr-4 text-right font-medium">Dispensed</th>
                  <th className="py-2 text-right font-medium">Hopper After</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {simState.history.slice(0, 8).map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50">
                    <td className="py-2 pr-4 font-mono tabular-nums text-slate-600">{row.timestampSim}</td>
                    <td className="py-2 pr-4 font-mono tabular-nums text-slate-900">#{row.cycle}</td>
                    <td className="py-2 pr-4 font-medium text-slate-900">{row.stationLabel}</td>
                    <td className="py-2 pr-4 text-right font-mono tabular-nums text-emerald-800">
                      {row.dispensedKg.toFixed(1)} kg
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums text-slate-700">
                      {row.hopperAfterPct}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
