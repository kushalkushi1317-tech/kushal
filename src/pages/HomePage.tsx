import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, PlayCircle } from 'lucide-react';
import { CameraPreset, PageId, SimulationState } from '../simulation/engine';
import { GoshalaViewport3D } from '../components/GoshalaViewport3D';
import { Robot3DShowcase } from '../components/Robot3DShowcase';
import { MILESTONES, PROJECT_BENEFITS } from '../data/goshalaContent';

interface HomePageProps {
  simState: SimulationState;
  onStepSim: (dt: number) => void;
  onNavigate: (page: PageId) => void;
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

export const HomePage: React.FC<HomePageProps> = ({
  simState,
  onStepSim,
  onNavigate,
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
    <div className="space-y-16 pb-16">
      {/* Hero Section: Title + Large Interactive 3D Goshala Preview */}
      <section className="mx-auto max-w-[1400px] px-4 pt-8 sm:px-6 lg:pt-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-5 space-y-5"
          >
            <div className="text-xs font-medium text-emerald-800">
              Autonomous Agricultural Robotics · Cattle Shelter Automation
            </div>

            <h1
              className="font-display text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              SMART GOSHALA
            </h1>

            <p className="font-display text-xl font-medium text-slate-800">
              Intelligent Automated Cattle Feeding System
            </p>

            <p className="max-w-xl text-base leading-relaxed text-slate-600">
              An innovative robotic solution designed to automate cattle feeding, reduce manual
              labour, improve feeding efficiency, and support better cattle management.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('goshala-3d')}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap shrink-0"
              >
                <span>Explore 3D Simulation</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('how-it-works')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <PlayCircle className="h-4 w-4 text-emerald-700" />
                <span>How It Works</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 text-xs text-slate-500">
              <span>ESP32 Embedded Control</span>
              <span aria-hidden="true">·</span>
              <span>8 Automated Feeding Stations</span>
              <span aria-hidden="true">·</span>
              <span>24V Auto-Docking Silo Loop</span>
            </div>
          </motion.div>

          {/* Large 3D Goshala Preview */}
          <div className="lg:col-span-7">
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
              heightClassName="h-[440px] sm:h-[500px]"
              compactHeaderLabel="Live 3D Goshala Preview"
            />
          </div>
        </div>

        {/* Full-Width 4-Column Engineering KPI Strip */}
        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-b border-slate-200 bg-white p-6 rounded-xl sm:grid-cols-4">
          <div>
            <div className="text-xs text-slate-500">Hopper Capacity</div>
            <div className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900">
              80 kg
            </div>
            <div className="mt-0.5 text-xs text-slate-600">160 L 304 Stainless Hopper</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Shelter Coverage</div>
            <div className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900">
              8 Stations
            </div>
            <div className="mt-0.5 text-xs text-slate-600">Dual North &amp; South Troughs</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Powertrain</div>
            <div className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900">
              24 V DC
            </div>
            <div className="mt-0.5 text-xs text-slate-600">4-Wheel Geared Drive + BMS</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Ration Accuracy</div>
            <div className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900">
              ±5%
            </div>
            <div className="mt-0.5 text-xs text-slate-600">Timed Screw-Auger Dosing</div>
          </div>
        </div>
      </section>

      {/* Project Overview Section */}
      <section className="mx-auto max-w-[1400px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 rounded-xl border border-slate-200 bg-white p-6 lg:grid-cols-12 lg:items-stretch lg:p-8">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="text-xs font-medium text-emerald-800">Project Overview</div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                Engineered for Narrow Cattle Shed Aisles and Daily Fodder Cycles
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                Traditional goshalas rely on manual cart-pushing along concrete feeding passages,
                creating inconsistent ration distribution and strenuous early-morning labour. SMART
                GOSHALA replaces repetitive hauling with a low-profile rectangular autonomous mobile
                vehicle built specifically for real cattle shelters.
              </p>
              <p className="text-sm leading-relaxed text-slate-600">
                From bulk feed loading at the West reservoir silo to infrared track locking and
                ultrasonic obstacle protection around cows, every subsystem is structured across
                three verifiable engineering milestones.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-50"
              >
                Read Project Architecture
              </button>
              <button
                type="button"
                onClick={() => onNavigate('simulation')}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Open Live Telemetry Console
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
              <img
                src="/src/assets/images/goshala_facility_context_1797520560925.jpg"
                alt="Clean modern goshala shelter with steel pillars and Gir cows at feeding troughs"
                referrerPolicy="no-referrer"
                className="h-52 w-full object-cover lg:h-full"
              />
            </div>
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
              <img
                src="/src/assets/images/robot_chassis_prototype_1797520559950.jpg"
                alt="Rectangular industrial cattle feeding robot with stainless hopper and front screw auger"
                referrerPolicy="no-referrer"
                className="h-52 w-full object-cover lg:h-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 3D Feeding Robot View Section */}
      <section className="mx-auto max-w-[1400px] px-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-5">
          <div>
            <div className="text-xs font-medium text-emerald-800">
              Interactive 3D Vehicle Architecture
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              3D Automated Feeding Robot View
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              Rotate 360° around the rectangular feeding vehicle and test the side-swivel screw
              auger chute dispensing ration directly into the concrete cattle trough.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('components')}
            className="text-xs font-semibold text-emerald-800 hover:underline whitespace-nowrap shrink-0"
          >
            Inspect Individual Hardware Modules →
          </button>
        </div>

        <Robot3DShowcase heightClassName="h-[460px] lg:h-[540px]" />
      </section>

      {/* Three Milestones Summary */}
      <section className="mx-auto max-w-[1400px] px-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-xs font-medium text-emerald-800">System Architecture</div>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Three Engineering Milestones
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('milestones')}
            className="text-xs font-semibold text-emerald-800 hover:underline whitespace-nowrap shrink-0"
          >
            Inspect All Milestones in 3D →
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {MILESTONES.map((m) => (
            <div
              key={m.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
            >
              <div>
                <div className="text-xs font-mono font-semibold text-emerald-800">{m.code}</div>
                <h3 className="mt-1 font-display text-xl font-bold text-slate-950">{m.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{m.summary}</p>
              </div>
              <div className="mt-5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => onNavigate('milestones')}
                  className="text-xs font-semibold text-slate-900 hover:text-emerald-800"
                >
                  Explore {m.code} →
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Key Benefits & Technology Highlights */}
      <section className="mx-auto max-w-[1400px] px-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-xs font-medium text-emerald-800">Operational Value</div>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Key Benefits &amp; Technology Highlights
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('components')}
            className="text-xs font-semibold text-emerald-800 hover:underline whitespace-nowrap shrink-0"
          >
            View Hardware Components →
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROJECT_BENEFITS.slice(0, 6).map((benefit, idx) => (
            <div
              key={benefit.title}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>0{idx + 1}</span>
                <span className="font-mono font-medium text-emerald-800">{benefit.metric}</span>
              </div>
              <h3 className="mt-2 font-display text-base font-bold text-slate-950">
                {benefit.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
