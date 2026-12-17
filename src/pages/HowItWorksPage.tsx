import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';
import { HOW_IT_WORKS_STEPS } from '../data/goshalaContent';
import { GoshalaViewport3D } from '../components/GoshalaViewport3D';
import { SimulationState } from '../simulation/engine';

interface HowItWorksPageProps {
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

export const HowItWorksPage: React.FC<HowItWorksPageProps> = ({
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
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [autoAdvance, setAutoAdvance] = useState(false);

  useEffect(() => {
    if (!autoAdvance) return;
    const timer = window.setInterval(() => {
      setActiveStepIdx((prev) => (prev + 1) % HOW_IT_WORKS_STEPS.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [autoAdvance]);

  const currentStep = HOW_IT_WORKS_STEPS[activeStepIdx];

  return (
    <div className="mx-auto max-w-[1400px] space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-2">
          <div className="text-xs font-medium text-emerald-800">Step-by-Step Workflow</div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            How the Automated Feeding Cycle Works
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            Select any stage in the 8-step operational sequence or run the guided walkthrough to
            focus the 3D goshala scene on each mechanical and sensor transition.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !autoAdvance;
              setAutoAdvance(next);
              if (next && simState.status === 'docked') {
                onStartFeeding();
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 whitespace-nowrap shrink-0"
          >
            {autoAdvance ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{autoAdvance ? 'Pause Walkthrough' : 'Play Guided Walkthrough'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: 8 Interactive Steps List */}
        <div className="lg:col-span-5 space-y-2">
          {HOW_IT_WORKS_STEPS.map((step, idx) => {
            const isActive = idx === activeStepIdx;
            return (
              <button
                key={step.stepNumber}
                type="button"
                onClick={() => {
                  setAutoAdvance(false);
                  setActiveStepIdx(idx);
                }}
                className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                  isActive
                    ? 'border-emerald-700 bg-emerald-50/70'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold ${
                      isActive ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {step.stepNumber}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-sm font-bold text-slate-950">
                      {step.title}
                    </div>
                    {isActive && (
                      <div className="mt-1.5 space-y-1.5">
                        <p className="text-xs leading-relaxed text-slate-700">{step.description}</p>
                        <div className="font-mono text-[11px] font-medium text-emerald-800">
                          {step.telemetryHighlight}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Synchronized 3D Viewport + Step Controls */}
        <div className="lg:col-span-7 space-y-4">
          <GoshalaViewport3D
            simState={simState}
            onStepSim={onStepSim}
            cameraPreset={currentStep.focusTarget}
            isNightMode={isNightMode}
            onToggleNightMode={onToggleNightMode}
            showLabels={true}
            onToggleLabels={onToggleLabels}
            showSensors={activeStepIdx === 3 || activeStepIdx === 4 ? true : showSensors}
            onToggleSensors={onToggleSensors}
            onStartFeeding={onStartFeeding}
            onPauseFeeding={onPauseFeeding}
            onResumeFeeding={onResumeFeeding}
            onResetSimulation={onResetSimulation}
            onReturnToDock={onReturnToDock}
            heightClassName="h-[460px] sm:h-[520px]"
            compactHeaderLabel={`Step 0${currentStep.stepNumber} of 08`}
          />

          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
            <button
              type="button"
              onClick={() => {
                setAutoAdvance(false);
                setActiveStepIdx((p) => (p - 1 + HOW_IT_WORKS_STEPS.length) % HOW_IT_WORKS_STEPS.length);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous Step
            </button>

            <span className="font-mono text-xs tabular-nums text-slate-600">
              Step {currentStep.stepNumber} / {HOW_IT_WORKS_STEPS.length}
            </span>

            <button
              type="button"
              onClick={() => {
                setAutoAdvance(false);
                setActiveStepIdx((p) => (p + 1) % HOW_IT_WORKS_STEPS.length);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Next Step
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
