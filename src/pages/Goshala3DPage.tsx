import React, { useState } from 'react';
import { GoshalaViewport3D } from '../components/GoshalaViewport3D';
import { Robot3DShowcase } from '../components/Robot3DShowcase';
import { CameraPreset, SimulationState, PageId } from '../simulation/engine';

interface Goshala3DPageProps {
  simState: SimulationState;
  onStepSim: (dt: number) => void;
  cameraPreset: CameraPreset;
  onCameraPresetChange: (p: CameraPreset) => void;
  isNightMode: boolean;
  onToggleNightMode: () => void;
  showLabels: boolean;
  onToggleLabels: () => void;
  showSensors: boolean;
  onToggleSensors: () => void;
  onStartFeeding: () => void;
  onPauseFeeding: () => void;
  onResumeFeeding: () => void;
  onResetSimulation: () => void;
  onReturnToDock: () => void;
  onNavigate: (page: PageId) => void;
}

export const Goshala3DPage: React.FC<Goshala3DPageProps> = ({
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
  onNavigate,
}) => {
  const [viewMode, setViewMode] = useState<'goshala' | 'robot'>('goshala');

  return (
    <div className="mx-auto max-w-[1400px] space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-xs font-medium text-emerald-800">Interactive 3D Digital Twin</div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950">
            {viewMode === 'goshala'
              ? '3D Goshala Simulation Environment'
              : '3D Automated Feeding Robot View'}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            {viewMode === 'goshala'
              ? 'Inspect the rectangular automated feeding robot, cattle stalls, feeding troughs, roof trusses, ventilation fans, and bulk reservoir silo. Select Robot Close-Up to watch the side auger dispense into troughs.'
              : 'Inspect the rectangular feeding robot up close in 360°: 4 industrial drive wheels, 304 stainless hopper, side-swivel screw auger chute dispensing directly into a concrete trough, ultrasonic pods, and rear ESP32 enclosure.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-300 bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode('goshala')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'goshala'
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Full Goshala 3D
            </button>
            <button
              type="button"
              onClick={() => setViewMode('robot')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'robot'
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              3D Robot View
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('simulation')}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            View Full Telemetry Dashboard →
          </button>
        </div>
      </div>

      {/* Main 3D Simulation or Dedicated Robot Inspector Viewport */}
      {viewMode === 'goshala' ? (
        <GoshalaViewport3D
          simState={simState}
          onStepSim={onStepSim}
          cameraPreset={cameraPreset}
          onCameraPresetChange={onCameraPresetChange}
          isNightMode={isNightMode}
          onToggleNightMode={onToggleNightMode}
          showLabels={showLabels}
          onToggleLabels={onToggleLabels}
          showSensors={showSensors}
          onToggleSensors={onToggleSensors}
          onStartFeeding={onStartFeeding}
          onPauseFeeding={onPauseFeeding}
          onResumeFeeding={onResumeFeeding}
          onResetSimulation={onResetSimulation}
          onReturnToDock={onReturnToDock}
          heightClassName="h-[540px] lg:h-[640px]"
          compactHeaderLabel="3D Goshala Shelter"
        />
      ) : (
        <Robot3DShowcase heightClassName="h-[520px] lg:h-[600px]" />
      )}

      {/* Station Trough Strip (Simulated Status) */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-sm font-bold text-slate-950">
              Cattle Stall Trough Fill Status (Simulated)
            </h2>
            <p className="text-xs text-slate-500">
              Stations A1–A4 line the North cattle stalls; B1–B4 line the South cattle stalls.
            </p>
          </div>
          <div className="font-mono text-xs tabular-nums text-slate-700">
            Hopper: {Math.round(simState.hopperLevelPct)}% · Completed: {simState.stationsCompleted}/
            {simState.totalStations}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {simState.troughLevels.map((level, idx) => {
            const stationNum = idx + 1;
            const code = idx < 4 ? `A${idx + 1}` : `B${idx - 3}`;
            const rowName = idx < 4 ? 'North Row' : 'South Row';
            const isActive = simState.currentStation === stationNum;

            return (
              <div
                key={code}
                className={`rounded-lg border p-3 transition-colors ${
                  isActive
                    ? 'border-emerald-700 bg-emerald-50'
                    : 'border-slate-200 bg-slate-50/70'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-display font-bold text-slate-900">Stall {code}</span>
                  <span className="font-mono tabular-nums text-slate-700">
                    {Math.round(level)}%
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">{rowName}</div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full bg-emerald-700 transition-all duration-200"
                    style={{ width: `${Math.round(level)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
