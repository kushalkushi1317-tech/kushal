import { useCallback, useRef, useState } from 'react';
import {
  CameraPreset,
  PageId,
  SimulationState,
  createInitialSimulationState,
  pauseFeeding,
  resetSimulation,
  resumeFeeding,
  returnToDock,
  startFeeding,
  stepSimulation,
} from './simulation/engine';
import { HeaderNav } from './components/HeaderNav';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { Goshala3DPage } from './pages/Goshala3DPage';
import { MilestonesPage } from './pages/MilestonesPage';
import { LiveSimulationPage } from './pages/LiveSimulationPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { ComponentsPage } from './pages/ComponentsPage';
import { BenefitsPage } from './pages/BenefitsPage';

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [simState, setSimState] = useState<SimulationState>(() => {
    // Auto-start gently on initial preview load so the robot demonstrates movement
    return startFeeding(createInitialSimulationState());
  });
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('overview');
  const [isNightMode, setIsNightMode] = useState(false);
  const [showLabels, setShowLabels] = useState(false);
  const [showSensors, setShowSensors] = useState(true);

  // Ref for stepping physics every frame while throttling React HUD state sync to ~10 Hz
  const simRef = useRef<SimulationState>(simState);
  simRef.current = simState;
  const uiSyncAccRef = useRef(0);

  const handleStepSim = useCallback((dtSec: number) => {
    const next = stepSimulation(simRef.current, dtSec);
    simRef.current = next;
    uiSyncAccRef.current += dtSec;
    if (uiSyncAccRef.current >= 0.1) {
      uiSyncAccRef.current = 0;
      setSimState(next);
    }
  }, []);

  const handleStartFeeding = useCallback(() => {
    setSimState((prev) => {
      const next = startFeeding(prev);
      simRef.current = next;
      return next;
    });
  }, []);

  const handlePauseFeeding = useCallback(() => {
    setSimState((prev) => {
      const next = pauseFeeding(prev);
      simRef.current = next;
      return next;
    });
  }, []);

  const handleResumeFeeding = useCallback(() => {
    setSimState((prev) => {
      const next = resumeFeeding(prev);
      simRef.current = next;
      return next;
    });
  }, []);

  const handleReturnToDock = useCallback(() => {
    setSimState((prev) => {
      const next = returnToDock(prev);
      simRef.current = next;
      return next;
    });
  }, []);

  const handleResetSimulation = useCallback(() => {
    const next = resetSimulation();
    simRef.current = next;
    setSimState(next);
  }, []);

  const handleNavigate = useCallback((page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div
      className="flex min-h-screen flex-col bg-[#F6F8F7] text-[#111815]"
      data-active-page={activePage}
    >
      <HeaderNav activePage={activePage} onNavigate={handleNavigate} />

      <main className="flex-1">
        {activePage === 'home' && (
          <HomePage
            simState={simState}
            onStepSim={handleStepSim}
            onNavigate={handleNavigate}
            cameraPreset={cameraPreset}
            onCameraPresetChange={setCameraPreset}
            isNightMode={isNightMode}
            onToggleNightMode={() => setIsNightMode((v) => !v)}
            showLabels={showLabels}
            onToggleLabels={() => setShowLabels((v) => !v)}
            showSensors={showSensors}
            onToggleSensors={() => setShowSensors((v) => !v)}
            onStartFeeding={handleStartFeeding}
            onPauseFeeding={handlePauseFeeding}
            onResumeFeeding={handleResumeFeeding}
            onResetSimulation={handleResetSimulation}
            onReturnToDock={handleReturnToDock}
          />
        )}

        {activePage === 'about' && <AboutPage onNavigate={handleNavigate} />}

        {activePage === 'goshala-3d' && (
          <Goshala3DPage
            simState={simState}
            onStepSim={handleStepSim}
            cameraPreset={cameraPreset}
            onCameraPresetChange={setCameraPreset}
            isNightMode={isNightMode}
            onToggleNightMode={() => setIsNightMode((v) => !v)}
            showLabels={showLabels}
            onToggleLabels={() => setShowLabels((v) => !v)}
            showSensors={showSensors}
            onToggleSensors={() => setShowSensors((v) => !v)}
            onStartFeeding={handleStartFeeding}
            onPauseFeeding={handlePauseFeeding}
            onResumeFeeding={handleResumeFeeding}
            onResetSimulation={handleResetSimulation}
            onReturnToDock={handleReturnToDock}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'milestones' && (
          <MilestonesPage
            simState={simState}
            onStepSim={handleStepSim}
            isNightMode={isNightMode}
            onToggleNightMode={() => setIsNightMode((v) => !v)}
            showLabels={showLabels}
            onToggleLabels={() => setShowLabels((v) => !v)}
            showSensors={showSensors}
            onToggleSensors={() => setShowSensors((v) => !v)}
            onStartFeeding={handleStartFeeding}
            onPauseFeeding={handlePauseFeeding}
            onResumeFeeding={handleResumeFeeding}
            onResetSimulation={handleResetSimulation}
            onReturnToDock={handleReturnToDock}
          />
        )}

        {activePage === 'simulation' && (
          <LiveSimulationPage
            simState={simState}
            onStepSim={handleStepSim}
            cameraPreset={cameraPreset}
            onCameraPresetChange={setCameraPreset}
            isNightMode={isNightMode}
            onToggleNightMode={() => setIsNightMode((v) => !v)}
            showLabels={showLabels}
            onToggleLabels={() => setShowLabels((v) => !v)}
            showSensors={showSensors}
            onToggleSensors={() => setShowSensors((v) => !v)}
            onStartFeeding={handleStartFeeding}
            onPauseFeeding={handlePauseFeeding}
            onResumeFeeding={handleResumeFeeding}
            onResetSimulation={handleResetSimulation}
            onReturnToDock={handleReturnToDock}
          />
        )}

        {activePage === 'how-it-works' && (
          <HowItWorksPage
            simState={simState}
            onStepSim={handleStepSim}
            isNightMode={isNightMode}
            onToggleNightMode={() => setIsNightMode((v) => !v)}
            showLabels={showLabels}
            onToggleLabels={() => setShowLabels((v) => !v)}
            showSensors={showSensors}
            onToggleSensors={() => setShowSensors((v) => !v)}
            onStartFeeding={handleStartFeeding}
            onPauseFeeding={handlePauseFeeding}
            onResumeFeeding={handleResumeFeeding}
            onResetSimulation={handleResetSimulation}
            onReturnToDock={handleReturnToDock}
          />
        )}

        {activePage === 'components' && <ComponentsPage />}

        {activePage === 'benefits' && <BenefitsPage onNavigate={handleNavigate} />}
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
