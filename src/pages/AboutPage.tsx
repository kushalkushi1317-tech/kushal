import React from 'react';
import { PageId } from '../simulation/engine';

interface AboutPageProps {
  onNavigate: (page: PageId) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="mx-auto max-w-[1400px] space-y-12 px-4 py-10 sm:px-6">
      <div className="max-w-3xl space-y-3">
        <div className="text-xs font-medium text-emerald-800">About Project</div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
          Automating Daily Cattle Feeding Without Altering Traditional Goshala Care
        </h1>
        <p className="text-base leading-relaxed text-slate-600">
          SMART GOSHALA is an interdisciplinary robotics and embedded systems project combining
          mechanical fabrication, ESP32 real-time control, and interactive 3D digital-twin
          simulation to solve repetitive bulk fodder transport in cattle shelters.
        </p>
      </div>

      {/* Hero Photo + Architectural Rationale */}
      <div className="grid grid-cols-1 gap-8 rounded-xl border border-slate-200 bg-white p-6 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-7 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
          <img
            src="/src/assets/images/goshala_facility_context_1797520560925.jpg"
            alt="Goshala architectural layout with central aisle and parallel feeding troughs"
            referrerPolicy="no-referrer"
            className="h-72 w-full object-cover lg:h-full"
          />
        </div>
        <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <h2 className="font-display text-xl font-bold text-slate-950">
              Design Constraints of a Real Cattle Shelter
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Unlike cleanroom factory warehouses, a working goshala introduces narrow concrete
              feeding alleys, moisture from washdowns, fibrous chopped silage, and curious livestock
              standing directly beside the troughs.
            </p>
            <ul className="space-y-2.5 text-sm text-slate-700">
              <li>
                <strong className="text-slate-950">01. Narrow Rectangular Footprint:</strong> The
                1.56 m × 0.92 m chassis maneuvers down 2.8 m central passages while leaving generous
                clearance on both sides.
              </li>
              <li>
                <strong className="text-slate-950">02. Low Center of Gravity:</strong> Placing the
                24V battery tray and dual geared motors in the steel underframe keeps the vehicle
                stable even when the stainless hopper carries 40 kg of silage.
              </li>
              <li>
                <strong className="text-slate-950">03. Cattle-Safe Ultrasonic Braking:</strong>{' '}
                Forward acoustic transducers detect cows stepping into the aisle and halt propulsion
                immediately without loud alarms.
              </li>
            </ul>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('goshala-3d')}
              className="rounded-lg bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              Launch 3D Simulation
            </button>
            <button
              type="button"
              onClick={() => onNavigate('components')}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-900 hover:bg-slate-50"
            >
              Inspect Hardware Stack
            </button>
          </div>
        </div>
      </div>

      {/* Prototype & Embedded Engineering Split */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
            <img
              src="/src/assets/images/robot_chassis_prototype_1797520559950.jpg"
              alt="Industrial rectangular mobile feeding robot prototype"
              referrerPolicy="no-referrer"
              className="h-60 w-full object-cover"
            />
          </div>
          <h3 className="font-display text-lg font-bold text-slate-950">
            Mechanical Vehicle Architecture
          </h3>
          <p className="text-sm leading-relaxed text-slate-600">
            Built around a welded steel rectangular frame with powder-coated green service panels,
            four high-traction treaded rubber wheels, a corrosion-resistant 304 stainless steel feed
            hopper, and a front helical screw auger that discharges fodder cleanly into raised
            concrete troughs.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
            <img
              src="/src/assets/images/esp32_automation_module_1797520563020.jpg"
              alt="ESP32 embedded controller, motor driver, ultrasonic and IR sensor harness"
              referrerPolicy="no-referrer"
              className="h-60 w-full object-cover"
            />
          </div>
          <h3 className="font-display text-lg font-bold text-slate-950">
            Embedded Control &amp; Telemetry
          </h3>
          <p className="text-sm leading-relaxed text-slate-600">
            Powered by an ESP32 dual-core microcontroller paired with high-current H-bridge drivers,
            downward IR track sensors, and forward ultrasonic rangefinders. The control loop runs
            autonomously onboard while streaming status frames to the central simulation dashboard.
          </p>
        </div>
      </div>
    </div>
  );
};
