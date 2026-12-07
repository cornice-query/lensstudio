import { useState } from 'react';
import { Menu, RotateCcw, X } from 'lucide-react';
import { AirFlowModule } from './components/AirFlowModule';
import { BreakerMapModule } from './components/BreakerMapModule';
import { OverviewPage } from './components/OverviewPage';
import { Sidebar } from './components/Sidebar';
import { TraceBenchModule } from './components/TraceBenchModule';
import { useRoomLabState } from './context/useRoomLabState';
import type { ModuleId } from './types/roomlab';

const PAGE_META: Record<ModuleId, { title: string; subtitle: string }> = {
  overview: {
    title: 'Control Center',
    subtitle: 'Select an interactive systems workspace or reset module state.',
  },
  tracebench: {
    title: 'TraceBench',
    subtitle: 'Low-voltage 5 V DC circuit assembly, current tracing, and scripted fault diagnostics.',
  },
  breakermap: {
    title: 'BreakerMap',
    subtitle: 'Household 230 V illustrative load explorer, I = P / V metering, and overload trip recovery.',
  },
  airflow: {
    title: 'AirFlow',
    subtitle: 'Qualitative room-circulation visualizer with directional fan and window ventilation controls.',
  },
};

export function App() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const {
    state,
    setActiveModule,
    setTraceMode,
    advanceBuildStep,
    toggleTracePlaying,
    setFlowConvention,
    selectTraceComponent,
    selectFaultSuspect,
    submitFaultDiagnosis,
    applyFaultCorrection,
    nextFaultScenario,
    selectFaultScenario,
    resetTraceBench,
    toggleAppliance,
    setTripThreshold,
    resetBreakerTrip,
    resetBreakerMap,
    setFanDirection,
    toggleWindowOpen,
    setFanPower,
    resetAirFlow,
    resetAllModules,
  } = useRoomLabState();

  const meta = PAGE_META[state.activeModule];

  const handleResetCurrent = () => {
    if (state.activeModule === 'tracebench') resetTraceBench();
    else if (state.activeModule === 'breakermap') resetBreakerMap();
    else if (state.activeModule === 'airflow') resetAirFlow();
    else resetAllModules();
  };

  return (
    <div className="lab-grid-bg min-h-screen bg-[#080D18] text-slate-100 lg:flex">
      <Sidebar
        state={state}
        onSelectModule={setActiveModule}
        onResetAll={resetAllModules}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-800/80 bg-[#080D18]/90 px-4 py-3.5 backdrop-blur-md sm:px-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 lg:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-slate-50">{meta.title}</h1>
              <p className="hidden text-xs text-slate-400 sm:block">{meta.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {state.activeModule !== 'overview' && (
              <button
                type="button"
                onClick={() => setActiveModule('overview')}
                className="rounded-lg border border-slate-700/90 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                Overview
              </button>
            )}
            <button
              type="button"
              onClick={handleResetCurrent}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/90 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">
                {state.activeModule === 'overview' ? 'Reset All' : 'Reset View'}
              </span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-7">
          {state.activeModule === 'overview' && (
            <OverviewPage
              state={state}
              onOpenModule={setActiveModule}
              onResetTraceBench={resetTraceBench}
              onResetBreakerMap={resetBreakerMap}
              onResetAirFlow={resetAirFlow}
            />
          )}

          {state.activeModule === 'tracebench' && (
            <TraceBenchModule
              state={state.traceBench}
              onSetMode={setTraceMode}
              onAdvanceBuild={advanceBuildStep}
              onTogglePlay={toggleTracePlaying}
              onSetFlowConvention={setFlowConvention}
              onSelectComponent={selectTraceComponent}
              onSelectFaultSuspect={selectFaultSuspect}
              onSubmitFaultDiagnosis={submitFaultDiagnosis}
              onApplyFaultCorrection={applyFaultCorrection}
              onNextFaultScenario={nextFaultScenario}
              onSelectFaultScenario={selectFaultScenario}
              onReset={resetTraceBench}
            />
          )}

          {state.activeModule === 'breakermap' && (
            <BreakerMapModule
              state={state.breakerMap}
              onToggleAppliance={toggleAppliance}
              onSetThreshold={setTripThreshold}
              onResetTrip={resetBreakerTrip}
              onResetModule={resetBreakerMap}
            />
          )}

          {state.activeModule === 'airflow' && (
            <AirFlowModule
              state={state.airFlow}
              onSetDirection={setFanDirection}
              onToggleWindow={toggleWindowOpen}
              onSetPower={setFanPower}
              onReset={resetAirFlow}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
