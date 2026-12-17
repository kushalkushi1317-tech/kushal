import React from 'react';
import { PageId } from '../simulation/engine';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="font-display text-base font-bold text-slate-900">SMART GOSHALA</div>
          <p className="mt-1 max-w-md text-xs text-slate-600">
            Intelligent Automated Cattle Feeding System — interactive 3D robotics simulation and
            engineering showcase. All sensor telemetry is simulated for demonstration.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600">
          {(
            [
              { id: 'home', label: 'Home' },
              { id: 'about', label: 'About Project' },
              { id: 'goshala-3d', label: '3D Goshala' },
              { id: 'milestones', label: 'System Milestones' },
              { id: 'simulation', label: 'Live Simulation' },
              { id: 'how-it-works', label: 'How It Works' },
              { id: 'components', label: 'Components' },
              { id: 'benefits', label: 'Benefits' },
            ] as const
          ).map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigate(link.id)}
              className="hover:text-emerald-800 transition-colors whitespace-nowrap"
            >
              {link.label}
            </button>
          ))}
        </div>
      </div>
    </footer>
  );
};
