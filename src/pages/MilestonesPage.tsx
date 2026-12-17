import React, { useState } from 'react';
import { Play, Check } from 'lucide-react';
import { MILESTONES } from '../data/goshalaContent';
import { GoshalaViewport3D, FocusTarget } from '../components/GoshalaViewport3D';
import { MilestoneId, SimulationState } from '../simulation/engine';

interface MilestonesPageProps {
  simState: SimulationState;
  onStepSim: (dt: number) => void;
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

export const MilestonesPage: React.FC<MilestonesPageProps> = ({
  simState,
  onStepSim,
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
  const [selectedMilestone, setSelectedMilestone] = useState<MilestoneId>(1);
  const activeSpec = MILESTONES.find((m) => m.id === selectedMilestone) ?? MILESTONES[0];

  const handleSelectMilestone = (id: MilestoneId) => {
    setSelectedMilestone(id);
  };

  const handleTriggerMilestoneDemo = () => {
    if (selectedMilestone === 1) {
      onResetSimulation();
      onStartFeeding();
    } else if (selectedMilestone === 2 || selectedMilestone === 3) {
      if (simState.status === 'docked') {
        onStartFeeding();
      } else if (simState.status === 'paused') {
        onResumeFeeding();
      }
    }
  };

  const focusTarget: FocusTarget = activeSpec.focusTarget;

  return (
    <div className="mx-auto max-w-[1400px] space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-2">
          <div className="text-xs font-medium text-emerald-800">System Milestones</div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Three-Stage Engineering Architecture
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            Switch between the three system milestones below to inspect the corresponding 3D
            goshala hardware, feed transfer mechanics, and autonomous control loops.
          </p>
        </div>

        {/* Segmented Milestone Switcher */}
        <div
          role="tablist"
          aria-label="System Milestones"
          className="inline-flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5"
        >
          {MILESTONES.map((m) => {
            const active = selectedMilestone === m.id;
            return (
              <button
                key={m.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => handleSelectMilestone(m.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-emerald-700 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {m.code}: {m.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: 3D Subsystem Inspector + Milestone Technical Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <GoshalaViewport3D
            simState={simState}
            onStepSim={onStepSim}
            cameraPreset={focusTarget}
            isNightMode={isNightMode}
            onToggleNightMode={onToggleNightMode}
            showLabels={showLabels}
            onToggleLabels={onToggleLabels}
            showSensors={selectedMilestone === 2 ? true : showSensors}
            onToggleSensors={onToggleSensors}
            onStartFeeding={onStartFeeding}
            onPauseFeeding={onPauseFeeding}
            onResumeFeeding={onResumeFeeding}
            onResetSimulation={onResetSimulation}
            onReturnToDock={onReturnToDock}
            heightClassName="h-[460px] sm:h-[520px]"
            compactHeaderLabel={`${activeSpec.code} — ${activeSpec.title}`}
          />
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
          <div className="space-y-4">
            <div className="text-xs font-mono font-semibold text-emerald-800">
              {activeSpec.code.toUpperCase()}
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-950">
                {activeSpec.title}
              </h2>
              <p className="mt-1 text-sm font-medium text-slate-700">{activeSpec.subtitle}</p>
            </div>

            <p className="text-sm leading-relaxed text-slate-600">{activeSpec.summary}</p>

            <div className="border-t border-slate-100 pt-4">
              <div className="text-xs font-semibold text-slate-900">Key Hardware &amp; Functional Scope</div>
              <ul className="mt-2.5 space-y-2">
                {activeSpec.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-slate-700">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
              <strong className="text-slate-900">Operational Principle: </strong>
              {activeSpec.mechanismNotes}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={handleTriggerMilestoneDemo}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <Play className="h-3.5 w-3.5" />
              <span>
                {selectedMilestone === 1
                  ? 'Simulate Direct Reservoir Collection'
                  : selectedMilestone === 2
                    ? 'Demonstrate Sensor Navigation'
                    : 'Run Full 8-Station Feeding Cycle'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
