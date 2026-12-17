import React, { useState } from 'react';
import { SYSTEM_COMPONENTS } from '../data/goshalaContent';
import { SubsystemPreview3D, SubsystemKind } from '../components/SubsystemPreview3D';

export const ComponentsPage: React.FC = () => {
  const [selectedId, setSelectedId] = useState<SubsystemKind>('esp32');
  const activeComponent =
    SYSTEM_COMPONENTS.find((c) => c.id === selectedId) ?? SYSTEM_COMPONENTS[0];

  return (
    <div className="mx-auto max-w-[1400px] space-y-10 px-4 py-10 sm:px-6">
      <div className="max-w-3xl space-y-2">
        <div className="text-xs font-medium text-emerald-800">Technology &amp; Hardware Stack</div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
          Robotic Components &amp; Embedded Architecture
        </h1>
        <p className="text-sm leading-relaxed text-slate-600">
          Select any hardware or firmware subsystem below to rotate its interactive 3D assembly and
          review its specifications and operational role inside the goshala robot.
        </p>
      </div>

      {/* Interactive 3D Component Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Component Selector List */}
        <div className="lg:col-span-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
          {SYSTEM_COMPONENTS.map((comp, idx) => {
            const isSelected = comp.id === selectedId;
            return (
              <button
                key={comp.id}
                type="button"
                onClick={() => setSelectedId(comp.id)}
                className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors ${
                  isSelected
                    ? 'border-emerald-700 bg-emerald-50/70'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="text-[11px] font-medium text-slate-500">
                    {String(idx + 1).padStart(2, '0')} · {comp.category}
                  </div>
                  <div className="font-display text-sm font-bold text-slate-950">{comp.name}</div>
                </div>
                <span
                  className={`text-xs font-semibold ${
                    isSelected ? 'text-emerald-800' : 'text-slate-400'
                  }`}
                >
                  Inspect
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Interactive 3D Model + Technical Spec Sheet + Hardware Bench Photo */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-xs font-medium text-emerald-800">
                  {activeComponent.category}
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-950">
                  {activeComponent.name}
                </h2>
              </div>
              <span className="text-xs text-slate-500">Drag 3D model to inspect</span>
            </div>

            <SubsystemPreview3D kind={activeComponent.id} heightClassName="h-72 sm:h-80" />

            <div className="space-y-3">
              <p className="text-sm leading-relaxed text-slate-700">{activeComponent.summary}</p>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
                <strong className="text-slate-950">Role in Feeding Cycle: </strong>
                {activeComponent.roleInSystem}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-4">
              {activeComponent.specs.map((sp) => (
                <div key={sp.label}>
                  <div className="text-[11px] text-slate-500">{sp.label}</div>
                  <div className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-slate-900">
                    {sp.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Real Hardware Bench Reference Image */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-12 sm:items-center">
            <div className="sm:col-span-5 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
              <img
                src="/src/assets/images/esp32_automation_module_1797520563020.jpg"
                alt="ESP32 controller, motor driver, ultrasonic and IR sensors mounted on aluminum backplane"
                referrerPolicy="no-referrer"
                className="h-44 w-full object-cover"
              />
            </div>
            <div className="sm:col-span-7 space-y-2">
              <h3 className="font-display text-base font-bold text-slate-950">
                Integrated Control Backplane Assembly
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                In the physical robot enclosure, the ESP32 controller, BTS7960 dual H-bridge driver,
                ultrasonic bus, and 3-channel IR array mount to a vibration-damped aluminum plate
                with strain-relieved harness connectors for quick field servicing.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
