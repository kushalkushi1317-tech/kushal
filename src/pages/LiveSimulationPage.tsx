import React from 'react';
import { GoshalaViewport3D } from '../components/GoshalaViewport3D';
import { LiveDashboard } from '../components/LiveDashboard';
import { CameraPreset, SimulationState } from '../simulation/engine';

interface LiveSimulationPageProps {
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
}

export const LiveSimulationPage: React.FC<LiveSimulationPageProps> = ({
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
}) => {
  return (
    <div className="mx-auto max-w-[1400px] space-y-8 px-4 py-8 sm:px-6">
      <div className="space-y-2">
        <div className="text-xs font-medium text-emerald-800">Simulated Robotics Console</div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950">
          Live Simulation &amp; Telemetry Dashboard
        </h1>
        <p className="max-w-3xl text-sm text-slate-600">
          Control the autonomous feeding robot in real time and monitor simulated operational status,
          station progress, hopper levels, motor speeds, ultrasonic/IR sensors, and cycle history.
        </p>
      </div>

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
        heightClassName="h-[460px] sm:h-[520px]"
        compactHeaderLabel="Live Simulation Viewport"
      />

      <LiveDashboard simState={simState} />
    </div>
  );
};
