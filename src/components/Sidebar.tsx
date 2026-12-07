import { Activity, Cpu, LayoutGrid, RotateCcw, Wind, Zap } from 'lucide-react';
import { computeAirFlowField, computeBreakerMetrics, FAULT_SCENARIOS, TRACE_BUILD_STEPS } from '../logic/simulations';
import type { ModuleId, RoomLabState } from '../types/roomlab';

interface SidebarProps {
  state: RoomLabState;
  onSelectModule: (moduleId: ModuleId) => void;
  onResetAll: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  state,
  onSelectModule,
  onResetAll,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const breakerMetrics = computeBreakerMetrics(state.breakerMap);
  const airField = computeAirFlowField(state.airFlow);

  const traceSummary =
    state.traceBench.mode === 'build'
      ? `Build ${state.traceBench.buildStep}/${TRACE_BUILD_STEPS.length}`
      : state.traceBench.mode === 'trace'
        ? state.traceBench.tracePlaying
          ? 'Flow Active'
          : 'Flow Paused'
        : `Faults ${state.traceBench.completedFaults.length}/${FAULT_SCENARIOS.length}`;

  const breakerSummary = state.breakerMap.tripped
    ? 'Tripped'
    : `${breakerMetrics.deliveredAmps.toFixed(1)} / ${state.breakerMap.tripThresholdAmps} A`;

  const navItems: Array<{
    id: ModuleId;
    label: string;
    subtitle: string;
    icon: typeof LayoutGrid;
    status: string;
    tone: 'cyan' | 'blue' | 'amber' | 'red';
  }> = [
    {
      id: 'overview',
      label: 'Overview',
      subtitle: 'Control Center',
      icon: LayoutGrid,
      status: '3 Modules',
      tone: 'blue',
    },
    {
      id: 'tracebench',
      label: 'TraceBench',
      subtitle: 'DC Circuits',
      icon: Cpu,
      status: traceSummary,
      tone: 'cyan',
    },
    {
      id: 'breakermap',
      label: 'BreakerMap',
      subtitle: 'Load & Trips',
      icon: Zap,
      status: breakerSummary,
      tone: state.breakerMap.tripped
        ? 'red'
        : breakerMetrics.status === 'approaching'
          ? 'amber'
          : 'cyan',
    },
    {
      id: 'airflow',
      label: 'AirFlow',
      subtitle: 'Circulation',
      icon: Wind,
      status: airField.circulationScore,
      tone: state.airFlow.fanPower === 'off' ? 'amber' : 'cyan',
    },
  ];

  const toneClass: Record<'cyan' | 'blue' | 'amber' | 'red', string> = {
    cyan: 'text-cyan-300 bg-cyan-500/10 border-cyan-500/25',
    blue: 'text-blue-300 bg-blue-500/10 border-blue-500/25',
    amber: 'text-amber-300 bg-amber-500/10 border-amber-500/25',
    red: 'text-red-300 bg-red-500/15 border-red-500/35',
  };

  const handleNav = (id: ModuleId) => {
    onSelectModule(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/70 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        aria-label="RoomLab primary navigation"
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-800/80 bg-[#0A101E]/95 backdrop-blur-md transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3 border-b border-slate-800/80 px-5 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-500/10 shadow-[0_0_20px_rgba(34,211,238,0.12)]">
            <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden="true">
              <rect x="4" y="4" width="24" height="24" rx="5" fill="none" stroke="#22D3EE" strokeWidth="1.8" />
              <path d="M9 19 L14 14 L18 18 L23 11" fill="none" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="23" cy="11" r="2.2" fill="#F59E0B" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-semibold tracking-tight text-slate-100">RoomLab</span>
              <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-cyan-300">
                LAB
              </span>
            </div>
            <p className="text-xs text-slate-400">Learn the Systems Around You</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 px-3 py-4">
          <div className="px-2 pb-1 text-[11px] font-medium tracking-wider text-slate-500 uppercase">
            Workspaces
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = state.activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`group flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                  active
                    ? 'border-cyan-400/40 bg-cyan-500/12 text-slate-50 shadow-[inset_0_1px_0_rgba(34,211,238,0.18)]'
                    : 'border-transparent text-slate-300 hover:border-slate-800 hover:bg-slate-800/50 hover:text-slate-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-md border ${
                      active
                        ? 'border-cyan-400/40 bg-cyan-400/15 text-cyan-300'
                        : 'border-slate-800 bg-slate-900/80 text-slate-400 group-hover:text-slate-200'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="text-sm font-medium leading-tight">{item.label}</div>
                    <div className="text-[11px] text-slate-400">{item.subtitle}</div>
                  </div>
                </div>
                <span
                  className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium ${toneClass[item.tone]}`}
                >
                  {item.status}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-slate-800/80 p-4">
          <div className="rounded-lg border border-slate-800/90 bg-slate-900/70 p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-medium text-slate-300">
                <Activity className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                Runtime Engine
              </span>
              <span className="font-mono text-[11px] text-emerald-400">Local · Ready</span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
              Deterministic client-side educational models. State persists automatically in local storage.
            </p>
          </div>

          <button
            type="button"
            onClick={onResetAll}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset All Workspaces
          </button>
        </div>
      </aside>
    </>
  );
}
