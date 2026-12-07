import { ArrowRight, Cpu, RotateCcw, Wind, Zap } from 'lucide-react';
import {
  computeAirFlowField,
  computeBreakerMetrics,
  FAULT_SCENARIOS,
  SUPPLY_VOLTAGE_V,
  TRACE_BUILD_STEPS,
} from '../logic/simulations';
import type { ModuleId, RoomLabState } from '../types/roomlab';

interface OverviewPageProps {
  state: RoomLabState;
  onOpenModule: (moduleId: ModuleId) => void;
  onResetTraceBench: () => void;
  onResetBreakerMap: () => void;
  onResetAirFlow: () => void;
}

export function OverviewPage({
  state,
  onOpenModule,
  onResetTraceBench,
  onResetBreakerMap,
  onResetAirFlow,
}: OverviewPageProps) {
  const breakerMetrics = computeBreakerMetrics(state.breakerMap);
  const airField = computeAirFlowField(state.airFlow);

  return (
    <div className="space-y-6">
      <section className="lab-panel relative overflow-hidden rounded-xl p-6 sm:p-8">
        <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-center">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 font-mono text-[11px] font-medium text-cyan-300">
              ROOMLAB ENGINEERING WORKSPACE
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-50 sm:text-3xl">
              Understand the systems around you.
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Explore everyday electrical and environmental systems through interactive models. Wire and troubleshoot
              low-voltage DC loops, examine household circuit loads and breaker trips, and inspect how fan orientation
              and ventilation reshape room air circulation.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenModule('tracebench')}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
              >
                Launch TraceBench
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onOpenModule('breakermap')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/90 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-blue-400/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                Inspect BreakerMap
              </button>
              <button
                type="button"
                onClick={() => onOpenModule('airflow')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/90 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-amber-400/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                Explore AirFlow
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800/90 bg-[#070C17] p-4">
            <div className="mb-2 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>SYSTEMS OVERVIEW · 3 MODELS</span>
              <span className="text-cyan-400">ACTIVE</span>
            </div>
            <svg viewBox="0 0 360 150" className="h-36 w-full" role="img" aria-label="Integrated schematic of TraceBench, BreakerMap, and AirFlow">
              {/* Circuit node */}
              <rect x="12" y="18" width="98" height="114" rx="8" fill="#0E1729" stroke="#1E293B" />
              <text x="22" y="36" fill="#94A3B8" fontSize="9" fontFamily="JetBrains Mono, monospace">DC LOOP</text>
              <path d="M30 62 H92 V104 H30 Z" fill="none" stroke="#22D3EE" strokeWidth="2" strokeDasharray="6 4" className="animate-dash-flow" />
              <circle cx="30" cy="83" r="6" fill="#0B1324" stroke="#3B82F6" strokeWidth="2" />
              <circle cx="92" cy="83" r="6" fill="#22D3EE" opacity="0.85" />
              <text x="22" y="122" fill="#CBD5E1" fontSize="9">TraceBench</text>

              {/* Breaker node */}
              <rect x="131" y="18" width="98" height="114" rx="8" fill="#0E1729" stroke="#1E293B" />
              <text x="141" y="36" fill="#94A3B8" fontSize="9" fontFamily="JetBrains Mono, monospace">230 V LOAD</text>
              <rect x="146" y="48" width="22" height="44" rx="3" fill="#13203A" stroke="#3B82F6" strokeWidth="1.5" />
              <path d="M168 58 H212 M168 70 H212 M168 82 H212" stroke="#F59E0B" strokeWidth="2" strokeDasharray="5 3" className="animate-dash-flow" />
              <circle cx="212" cy="58" r="3" fill="#22D3EE" />
              <circle cx="212" cy="70" r="3" fill="#F59E0B" />
              <circle cx="212" cy="82" r="3" fill="#3B82F6" />
              <text x="141" y="122" fill="#CBD5E1" fontSize="9">BreakerMap</text>

              {/* Airflow node */}
              <rect x="250" y="18" width="98" height="114" rx="8" fill="#0E1729" stroke="#1E293B" />
              <text x="260" y="36" fill="#94A3B8" fontSize="9" fontFamily="JetBrains Mono, monospace">ROOM FLOW</text>
              <circle cx="273" cy="72" r="10" fill="#13203A" stroke="#22D3EE" strokeWidth="1.5" />
              <path d="M284 65 C304 55, 322 60, 336 68" fill="none" stroke="#22D3EE" strokeWidth="1.8" strokeDasharray="5 4" className="animate-dash-flow" />
              <path d="M284 78 C306 86, 322 86, 336 80" fill="none" stroke="#3B82F6" strokeWidth="1.8" strokeDasharray="5 4" className="animate-dash-flow" />
              <ellipse cx="318" cy="100" rx="14" ry="7" fill="#F59E0B" opacity="0.28" stroke="#F59E0B" strokeWidth="1" />
              <text x="260" y="122" fill="#CBD5E1" fontSize="9">AirFlow</text>
            </svg>
          </div>
        </div>
      </section>

      <section aria-label="Interactive modules" className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {/* TraceBench Card */}
        <article className="lab-panel flex flex-col justify-between rounded-xl p-5 transition-colors hover:border-cyan-400/35">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
                  <Cpu className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-slate-100">TraceBench</h3>
                  <p className="text-xs text-slate-400">Circuit Troubleshooting Coach</p>
                </div>
              </div>
              <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[11px] text-cyan-300">
                5 V DC
              </span>
            </div>

            <div className="rounded-lg border border-slate-800/90 bg-[#080E1B] p-3">
              <svg viewBox="0 0 240 84" className="h-20 w-full" aria-hidden="true">
                <path d="M36 62 V22 H204 V62 Z" fill="none" stroke="#1E293B" strokeWidth="3" />
                <path d="M36 62 V22 H204 V62 Z" fill="none" stroke="#22D3EE" strokeWidth="2" strokeDasharray="8 6" className="animate-dash-flow" />
                <rect x="26" y="34" width="20" height="16" rx="3" fill="#0F172A" stroke="#3B82F6" strokeWidth="1.5" />
                <rect x="98" y="15" width="44" height="14" rx="3" fill="#0F172A" stroke="#22D3EE" strokeWidth="1.5" />
                <circle cx="204" cy="42" r="9" fill="#0F172A" stroke="#F59E0B" strokeWidth="1.5" />
                <circle cx="204" cy="42" r="4" fill="#F59E0B" />
              </svg>
            </div>

            <p className="text-xs leading-relaxed text-slate-300">
              Wire a 5 V battery, resistor, and LED step by step, trace conventional current vs. electron flow, and
              diagnose three scripted circuit faults.
            </p>

            <dl className="grid grid-cols-2 gap-2 rounded-lg border border-slate-800/80 bg-slate-900/50 p-3 text-xs">
              <div>
                <dt className="text-slate-400">Build Progress</dt>
                <dd className="mt-0.5 font-mono font-medium text-slate-100">
                  {state.traceBench.buildStep}/{TRACE_BUILD_STEPS.length} wires
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Fault Hunt</dt>
                <dd className="mt-0.5 font-mono font-medium text-cyan-300">
                  {state.traceBench.completedFaults.length}/{FAULT_SCENARIOS.length} solved ({state.traceBench.score} pts)
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-5 flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => onOpenModule('tracebench')}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-200 border border-cyan-400/35 transition-colors hover:bg-cyan-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              Open TraceBench
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onResetTraceBench}
              aria-label="Reset TraceBench state"
              title="Reset TraceBench"
              className="rounded-lg border border-slate-700/80 bg-slate-900 p-2 text-slate-400 transition-colors hover:border-slate-600 hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </article>

        {/* BreakerMap Card */}
        <article className="lab-panel flex flex-col justify-between rounded-xl p-5 transition-colors hover:border-blue-400/35">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-300">
                  <Zap className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-slate-100">BreakerMap</h3>
                  <p className="text-xs text-slate-400">Household Load Explorer</p>
                </div>
              </div>
              <span
                className={`rounded border px-2 py-0.5 font-mono text-[11px] ${
                  state.breakerMap.tripped
                    ? 'border-red-500/40 bg-red-500/15 text-red-300'
                    : 'border-blue-500/30 bg-blue-500/10 text-blue-300'
                }`}
              >
                {state.breakerMap.tripped ? 'TRIPPED' : `${SUPPLY_VOLTAGE_V} V`}
              </span>
            </div>

            <div className="rounded-lg border border-slate-800/90 bg-[#080E1B] p-3">
              <svg viewBox="0 0 240 84" className="h-20 w-full" aria-hidden="true">
                <rect x="18" y="14" width="44" height="56" rx="4" fill="#0F172A" stroke="#3B82F6" strokeWidth="1.5" />
                <line x1="62" y1="26" x2="178" y2="26" stroke={state.breakerMap.appliances.kettle ? '#F59E0B' : '#334155'} strokeWidth="2.5" strokeDasharray="6 4" className={state.breakerMap.appliances.kettle && !state.breakerMap.tripped ? 'animate-dash-flow' : ''} />
                <line x1="62" y1="42" x2="178" y2="42" stroke={state.breakerMap.appliances.heater ? '#EF4444' : '#334155'} strokeWidth="2.5" strokeDasharray="6 4" className={state.breakerMap.appliances.heater && !state.breakerMap.tripped ? 'animate-dash-flow' : ''} />
                <line x1="62" y1="58" x2="178" y2="58" stroke={state.breakerMap.appliances.pc ? '#22D3EE' : '#334155'} strokeWidth="2.5" strokeDasharray="6 4" className={state.breakerMap.appliances.pc && !state.breakerMap.tripped ? 'animate-dash-flow' : ''} />
                <rect x="178" y="18" width="42" height="14" rx="3" fill="#0F172A" stroke="#475569" />
                <rect x="178" y="35" width="42" height="14" rx="3" fill="#0F172A" stroke="#475569" />
                <rect x="178" y="52" width="42" height="14" rx="3" fill="#0F172A" stroke="#475569" />
              </svg>
            </div>

            <p className="text-xs leading-relaxed text-slate-300">
              Toggle appliances on a 230 V illustrative branch circuit, compute live current with I = P / V, trigger an
              overload breaker trip, and recover safely.
            </p>

            <dl className="grid grid-cols-2 gap-2 rounded-lg border border-slate-800/80 bg-slate-900/50 p-3 text-xs">
              <div>
                <dt className="text-slate-400">Active Load</dt>
                <dd className="mt-0.5 font-mono font-medium text-slate-100">
                  {breakerMetrics.deliveredWatts} W ({breakerMetrics.deliveredAmps.toFixed(2)} A)
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Trip Threshold</dt>
                <dd className="mt-0.5 font-mono font-medium text-amber-300">
                  {state.breakerMap.tripThresholdAmps} A ({state.breakerMap.tripped ? 'Tripped' : 'Closed'})
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-5 flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => onOpenModule('breakermap')}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-blue-400/35 bg-blue-500/15 px-3 py-2 text-xs font-semibold text-blue-200 transition-colors hover:bg-blue-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              Open BreakerMap
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onResetBreakerMap}
              aria-label="Reset BreakerMap state"
              title="Reset BreakerMap"
              className="rounded-lg border border-slate-700/80 bg-slate-900 p-2 text-slate-400 transition-colors hover:border-slate-600 hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </article>

        {/* AirFlow Card */}
        <article className="lab-panel flex flex-col justify-between rounded-xl p-5 transition-colors hover:border-amber-400/35 md:col-span-2 xl:col-span-1">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-300">
                  <Wind className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-slate-100">AirFlow</h3>
                  <p className="text-xs text-slate-400">Room Circulation Explorer</p>
                </div>
              </div>
              <span className="rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] text-amber-300">
                QUALITATIVE
              </span>
            </div>

            <div className="rounded-lg border border-slate-800/90 bg-[#080E1B] p-3">
              <svg viewBox="0 0 240 84" className="h-20 w-full" aria-hidden="true">
                <rect x="16" y="10" width="208" height="64" rx="4" fill="#0B1324" stroke="#334155" strokeWidth="1.5" />
                <circle cx="54" cy="42" r="12" fill="#0F172A" stroke="#22D3EE" strokeWidth="1.5" />
                <path d="M68 32 C110 20, 155 20, 212 34" fill="none" stroke="#22D3EE" strokeWidth="2" strokeDasharray="6 4" className="animate-dash-flow" />
                <path d="M68 48 C115 58, 160 62, 212 52" fill="none" stroke="#3B82F6" strokeWidth="2" strokeDasharray="6 4" className="animate-dash-flow" />
                <ellipse cx="182" cy="60" rx="22" ry="8" fill="#F59E0B" opacity="0.24" stroke="#F59E0B" strokeWidth="1" />
                <rect x="220" y="24" width="6" height="34" rx="2" fill="#22D3EE" />
              </svg>
            </div>

            <p className="text-xs leading-relaxed text-slate-300">
              Adjust fan orientation, fan speed, and window ventilation in a top-down room layout to observe qualitative
              streamlines and low-circulation pockets.
            </p>

            <dl className="grid grid-cols-2 gap-2 rounded-lg border border-slate-800/80 bg-slate-900/50 p-3 text-xs">
              <div>
                <dt className="text-slate-400">Fan &amp; Window</dt>
                <dd className="mt-0.5 font-mono font-medium text-slate-100 capitalize">
                  {state.airFlow.fanPower} · {state.airFlow.fanDirection} · {state.airFlow.windowOpen ? 'Open' : 'Closed'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Circulation</dt>
                <dd className="mt-0.5 font-mono font-medium text-amber-300">
                  {airField.circulationScore} ({airField.lowCirculationZones.length} pockets)
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-5 flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => onOpenModule('airflow')}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-amber-400/35 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              Open AirFlow
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onResetAirFlow}
              aria-label="Reset AirFlow state"
              title="Reset AirFlow"
              className="rounded-lg border border-slate-700/80 bg-slate-900 p-2 text-slate-400 transition-colors hover:border-slate-600 hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </article>
      </section>
    </div>
  );
}
