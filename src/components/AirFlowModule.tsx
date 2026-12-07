import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw, Wind } from 'lucide-react';
import { computeAirFlowField } from '../logic/simulations';
import type { AirFlowState, FanDirection, FanPower } from '../types/roomlab';

interface AirFlowModuleProps {
  state: AirFlowState;
  onSetDirection: (direction: FanDirection) => void;
  onToggleWindow: () => void;
  onSetPower: (power: FanPower) => void;
  onReset: () => void;
}

export function AirFlowModule({
  state,
  onSetDirection,
  onToggleWindow,
  onSetPower,
  onReset,
}: AirFlowModuleProps) {
  const field = computeAirFlowField(state);

  const fanSpinClass =
    state.fanPower === 'high'
      ? 'animate-fan-high'
      : state.fanPower === 'medium'
        ? 'animate-fan-medium'
        : state.fanPower === 'low'
          ? 'animate-fan-low'
          : '';

  const directionButtons: Array<{ id: FanDirection; label: string; icon: typeof ArrowRight }> = [
    { id: 'left', label: 'Left', icon: ArrowLeft },
    { id: 'right', label: 'Right', icon: ArrowRight },
    { id: 'up', label: 'Up', icon: ArrowUp },
    { id: 'down', label: 'Down', icon: ArrowDown },
  ];

  const powerButtons: Array<{ id: FanPower; label: string }> = [
    { id: 'off', label: 'Off' },
    { id: 'low', label: 'Low' },
    { id: 'medium', label: 'Med' },
    { id: 'high', label: 'High' },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        {/* Left: Top-Down Room Canvas */}
        <section className="lab-panel rounded-xl p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">Top-Down Room Circulation Explorer</h3>
              <p className="text-xs text-slate-400">
                Qualitative visualization of directional fan flow, window intake, and low-circulation pockets.
              </p>
            </div>
            <span className="rounded-md border border-cyan-500/35 bg-cyan-500/12 px-2.5 py-1 font-mono text-xs font-medium text-cyan-300">
              {field.circulationScore}
            </span>
          </div>

          <div className="rounded-xl border border-slate-800/90 bg-[#070C17] p-2 sm:p-4">
            <svg
              viewBox="0 0 640 420"
              className="h-auto w-full select-none"
              role="img"
              aria-label="Top-down room diagram with fan, window, heat source, cyan airflow paths, and amber low-circulation zones"
            >
              {/* Room Floor & Walls */}
              <rect x="40" y="40" width="560" height="340" rx="8" fill="#0B1324" stroke="#334155" strokeWidth="4" />
              <text x="58" y="64" fill="#64748B" fontSize="10" fontFamily="JetBrains Mono, monospace">
                ROOM BOUNDARY · TOP-DOWN VIEW
              </text>

              {/* Amber Low-Circulation Zones */}
              {field.lowCirculationZones.map((zone) => (
                <g key={zone.id}>
                  <ellipse
                    cx={zone.x}
                    cy={zone.y}
                    rx={zone.rx}
                    ry={zone.ry}
                    fill="#F59E0B"
                    fillOpacity="0.16"
                    stroke="#F59E0B"
                    strokeOpacity="0.65"
                    strokeWidth="1.6"
                    strokeDasharray="5 4"
                    className="animate-pulse-ring"
                  />
                  <text
                    x={zone.x}
                    y={zone.y + 4}
                    textAnchor="middle"
                    fill="#FCD34D"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    LOW FLOW
                  </text>
                </g>
              ))}

              {/* Window Intake Paths */}
              {field.intakePaths.map((d, idx) => (
                <path
                  key={`intake-${idx}`}
                  d={d}
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth="2.5"
                  strokeOpacity="0.7"
                  strokeDasharray="6 10"
                  strokeLinecap="round"
                  className="animate-dash-flow"
                />
              ))}

              {/* Main Cyan Airflow Streamlines */}
              {field.streamlines.map((d, idx) => (
                <g key={`stream-${idx}`}>
                  <path d={d} fill="none" stroke="#164E63" strokeWidth="4" strokeOpacity="0.55" strokeLinecap="round" />
                  <path
                    d={d}
                    fill="none"
                    stroke="#22D3EE"
                    strokeWidth={state.fanPower === 'high' ? '3.5' : '2.6'}
                    strokeDasharray="9 14"
                    strokeLinecap="round"
                    className="animate-dash-flow"
                  />
                </g>
              ))}

              {/* Heat-Source Marker (West-South corner) */}
              <g>
                <circle cx="125" cy="315" r="34" fill="#F59E0B" fillOpacity="0.12" className="animate-pulse-ring" />
                <rect x="92" y="294" width="66" height="42" rx="8" fill="#1C1917" stroke="#F59E0B" strokeWidth="1.8" />
                <path
                  d="M 108 310 Q 112 303 108 298 M 125 310 Q 129 303 125 298 M 142 310 Q 146 303 142 298"
                  fill="none"
                  stroke="#FBBF24"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <text x="125" y="328" textAnchor="middle" fill="#FDE68A" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                  HEAT SOURCE
                </text>
              </g>

              {/* Window on East Wall (x=598, y=130..270) */}
              <g
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Toggle window (${state.windowOpen ? 'currently open' : 'currently closed'})`}
                onClick={onToggleWindow}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onToggleWindow();
                  }
                }}
              >
                <rect x="592" y="130" width="12" height="140" rx="3" fill="#080D18" stroke="#334155" strokeWidth="1.5" />
                {state.windowOpen ? (
                  <>
                    <line x1="600" y1="130" x2="622" y2="168" stroke="#22D3EE" strokeWidth="4" strokeLinecap="round" />
                    <line x1="600" y1="270" x2="622" y2="232" stroke="#22D3EE" strokeWidth="4" strokeLinecap="round" />
                    <text
                      x="582"
                      y="204"
                      textAnchor="end"
                      fill="#67E8F9"
                      fontSize="10.5"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      WINDOW OPEN
                    </text>
                  </>
                ) : (
                  <>
                    <rect x="595" y="134" width="6" height="132" rx="2" fill="#64748B" />
                    <text
                      x="582"
                      y="204"
                      textAnchor="end"
                      fill="#94A3B8"
                      fontSize="10.5"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      WINDOW CLOSED
                    </text>
                  </>
                )}
              </g>

              {/* Virtual Fan at (170, 175) */}
              <g transform="translate(170, 175)">
                <circle cx="0" cy="0" r="32" fill="#0E1729" stroke={state.fanPower === 'off' ? '#475569' : '#22D3EE'} strokeWidth="2.2" />
                {/* Rotating Blades */}
                <g className={fanSpinClass}>
                  <ellipse cx="0" cy="-13" rx="5" ry="11" fill="#3B82F6" fillOpacity="0.85" />
                  <ellipse cx="0" cy="13" rx="5" ry="11" fill="#3B82F6" fillOpacity="0.85" />
                  <ellipse cx="-13" cy="0" rx="11" ry="5" fill="#22D3EE" fillOpacity="0.85" />
                  <ellipse cx="13" cy="0" rx="11" ry="5" fill="#22D3EE" fillOpacity="0.85" />
                  <circle cx="0" cy="0" r="5" fill="#E2E8F0" />
                </g>

                {/* Direction Vector Nozzle */}
                <g transform={`rotate(${field.fanAngleDeg})`}>
                  <polygon points="35,-8 49,0 35,8" fill={state.fanPower === 'off' ? '#64748B' : '#22D3EE'} />
                </g>
              </g>
              <text x="170" y="224" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontFamily="JetBrains Mono, monospace">
                FAN ({state.fanPower.toUpperCase()} · {state.fanDirection.toUpperCase()})
              </text>
            </svg>
          </div>

          {/* Circulation Legend */}
          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-300">
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-5 rounded-full bg-cyan-400" />
              Active Fan Streamlines
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-5 rounded-full bg-blue-500" />
              Window Intake Flow
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full border border-amber-400 bg-amber-500/35" />
              Low-Circulation Pocket
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded border border-amber-400 bg-stone-900" />
              Heat-Source Marker
            </span>
          </div>
        </section>

        {/* Right: Controls & Qualitative Readout */}
        <aside className="lab-panel flex flex-col justify-between rounded-xl p-5">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wind className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-slate-100">Circulation Controls</h3>
              </div>
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>

            {/* Fan Direction */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-300">Fan Direction</div>
              <div className="grid grid-cols-4 gap-2">
                {directionButtons.map((btn) => {
                  const Icon = btn.icon;
                  const active = state.fanDirection === btn.id;
                  return (
                    <button
                      key={btn.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onSetDirection(btn.id)}
                      className={`flex flex-col items-center justify-center gap-1 rounded-lg border py-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                        active
                          ? 'border-cyan-400/55 bg-cyan-500/18 text-cyan-200'
                          : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {btn.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fan Power */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-300">Fan Power</div>
              <div className="grid grid-cols-4 gap-2">
                {powerButtons.map((btn) => {
                  const active = state.fanPower === btn.id;
                  return (
                    <button
                      key={btn.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onSetPower(btn.id)}
                      className={`rounded-lg border py-2 font-mono text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                        active
                          ? 'border-blue-400/55 bg-blue-500/20 text-blue-200'
                          : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      {btn.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Window State */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-300">Window Ventilation</div>
              <button
                type="button"
                role="switch"
                aria-checked={state.windowOpen}
                onClick={onToggleWindow}
                className={`flex w-full items-center justify-between rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                  state.windowOpen
                    ? 'border-cyan-400/45 bg-cyan-500/15 text-cyan-200'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600'
                }`}
              >
                <span>East Wall Window</span>
                <span className="font-mono">{state.windowOpen ? 'OPEN' : 'CLOSED'}</span>
              </button>
            </div>

            {/* Status & Low-Circulation Summary */}
            <div className="space-y-3 rounded-lg border border-slate-800 bg-[#080E1B] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-100">Qualitative Readout</span>
                <span className="font-mono text-[11px] text-amber-300">
                  {field.lowCirculationZones.length} low-flow{' '}
                  {field.lowCirculationZones.length === 1 ? 'zone' : 'zones'}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-300">{field.summary}</p>
              <ul className="space-y-1.5 border-t border-slate-800/80 pt-2.5">
                {field.lowCirculationZones.map((zone) => (
                  <li key={zone.id} className="text-[11px] text-amber-200/90">
                    <strong className="text-amber-300">{zone.label}:</strong> {zone.reason}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-5 border-t border-slate-800/80 pt-3 text-[11px] leading-relaxed text-slate-500">
            Qualitative airflow visualization driven by deterministic path rules. Not a scientifically validated fluid
            dynamics (CFD) or thermal cooling simulation.
          </p>
        </aside>
      </div>
    </div>
  );
}
