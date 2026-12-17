import React, { useState } from 'react';
import { PROJECT_BENEFITS } from '../data/goshalaContent';
import { PageId } from '../simulation/engine';

interface BenefitsPageProps {
  onNavigate: (page: PageId) => void;
}

export const BenefitsPage: React.FC<BenefitsPageProps> = ({ onNavigate }) => {
  const [cattleCount, setCattleCount] = useState(32);

  // Transparent engineering estimates based on ~12 kg green/dry fodder per cow per day
  const dailyFodderKg = cattleCount * 12;
  const hopperCapacityKg = 80;
  const cyclesPerDay = Math.ceil(dailyFodderKg / hopperCapacityKg);
  const manualHoursPerDay = ((cattleCount / 16) * 1.4).toFixed(1);
  const automatedOperatorMinutes = Math.round(cyclesPerDay * 3.5);

  return (
    <div className="mx-auto max-w-[1400px] space-y-12 px-4 py-10 sm:px-6">
      <div className="max-w-3xl space-y-2">
        <div className="text-xs font-medium text-emerald-800">Impact &amp; Scalability</div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
          Project Benefits for Modern Goshala Operations
        </h1>
        <p className="text-sm leading-relaxed text-slate-600">
          Automated feeding improves daily consistency for cattle while reducing heavy manual
          fodder transport for caretakers across shelters of every scale.
        </p>
      </div>

      {/* 6 Core Benefit Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {PROJECT_BENEFITS.map((b, i) => (
          <div
            key={b.title}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
          >
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Benefit 0{i + 1}</span>
                <span className="font-mono font-semibold text-emerald-800">{b.metric}</span>
              </div>
              <h2 className="mt-2 font-display text-lg font-bold text-slate-950">{b.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{b.description}</p>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
              {b.comparison}
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Scalability Estimator */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 lg:p-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="text-xs font-medium text-emerald-800">
              Interactive Scalability Estimator (Planning Model)
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-950">
              Estimate Daily Cycles by Goshala Herd Size
            </h2>
            <p className="text-sm text-slate-600">
              Adjust the number of cattle in your shelter to preview estimated daily fodder volume,
              80 kg hopper dispatch cycles, and manual cart-pushing time saved.
            </p>

            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="cattle-slider" className="font-semibold text-slate-900">
                  Herd Size in Shelter
                </label>
                <span className="font-mono font-bold tabular-nums text-emerald-800">
                  {cattleCount} Cattle
                </span>
              </div>
              <input
                id="cattle-slider"
                type="range"
                min={8}
                max={120}
                step={4}
                value={cattleCount}
                onChange={(e) => setCattleCount(Number(e.target.value))}
                className="w-full accent-emerald-700"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-500">
                <span>8 Cattle (Small)</span>
                <span>48 Cattle (Medium)</span>
                <span>120 Cattle (Large)</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs text-slate-500">Est. Daily Fodder</div>
              <div className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-950">
                {dailyFodderKg} kg
              </div>
              <div className="mt-1 text-[11px] text-slate-500">At 12 kg/cow daily ration</div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs text-slate-500">Robot Dispatch Cycles</div>
              <div className="mt-1 font-display text-2xl font-bold tabular-nums text-emerald-800">
                {cyclesPerDay} / day
              </div>
              <div className="mt-1 text-[11px] text-slate-500">80 kg hopper per circuit</div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs text-slate-500">Manual Hauling Replaced</div>
              <div className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-950">
                ~{manualHoursPerDay} hrs
              </div>
              <div className="mt-1 text-[11px] text-slate-500">Caretaker cart work/day</div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs text-slate-500">Operator Supervision</div>
              <div className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-950">
                ~{automatedOperatorMinutes} min
              </div>
              <div className="mt-1 text-[11px] text-slate-500">Dashboard monitoring &amp; checks</div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={() => onNavigate('goshala-3d')}
            className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            Test in 3D Simulation
          </button>
          <button
            type="button"
            onClick={() => onNavigate('milestones')}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-50"
          >
            Review System Milestones
          </button>
        </div>
      </div>
    </div>
  );
};
