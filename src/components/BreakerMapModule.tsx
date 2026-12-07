import { AlertTriangle, CheckCircle2, Power, RotateCcw, ShieldAlert } from 'lucide-react';
import {
  APPLIANCE_SPECS,
  SUPPLY_VOLTAGE_V,
  THRESHOLD_OPTIONS_A,
  computeBreakerMetrics,
} from '../logic/simulations';
import type { ApplianceId, BreakerMapState } from '../types/roomlab';

interface BreakerMapModuleProps {
  state: BreakerMapState;
  onToggleAppliance: (id: ApplianceId) => void;
  onSetThreshold: (amps: number) => void;
  onResetTrip: () => void;
  onResetModule: () => void;
}

export function BreakerMapModule({
  state,
  onToggleAppliance,
  onSetThreshold,
  onResetTrip,
  onResetModule,
}: BreakerMapModuleProps) {
  const metrics = computeBreakerMetrics(state);
  const ratioPct = Math.min(100, Math.round(metrics.utilizationRatio * 100));

  const conduitStroke = (isOn: boolean) => {
    if (state.tripped) return isOn ? '#7F1D1D' : '#1E293B';
    if (!isOn) return '#1E293B';
    if (metrics.status === 'overload') return '#EF4444';
    if (metrics.status === 'approaching') return '#F59E0B';
    return '#22D3EE';
  };

  const statusColorClass =
    state.tripped || metrics.status === 'overload'
      ? 'border-red-500/45 bg-red-500/15 text-red-300'
      : metrics.status === 'approaching'
        ? 'border-amber-500/45 bg-amber-500/15 text-amber-300'
        : metrics.status === 'normal'
          ? 'border-cyan-500/40 bg-cyan-500/12 text-cyan-300'
          : 'border-slate-700 bg-slate-900 text-slate-300';

  const statusText = state.tripped
    ? 'BREAKER TRIPPED · POWER CUT'
    : metrics.status === 'approaching'
      ? 'APPROACHING THRESHOLD'
      : metrics.status === 'normal'
        ? 'NORMAL LOAD'
        : 'IDLE · 0 W';

  return (
    <div className="space-y-5">
      {/* Top Metric Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="lab-panel rounded-xl p-4">
          <div className="text-[11px] font-medium tracking-wider text-slate-400 uppercase">Total Active Power</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold text-slate-50">{metrics.deliveredWatts}</span>
            <span className="font-mono text-xs text-slate-400">W</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            {state.tripped
              ? `Requested switch load: ${metrics.requestedWatts} W (isolated)`
              : `${metrics.activeAppliances.length} of 3 appliances energized`}
          </p>
        </div>

        <div className="lab-panel rounded-xl p-4">
          <div className="text-[11px] font-medium tracking-wider text-slate-400 uppercase">
            Estimated Current (I = P / V)
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span
              className={`font-mono text-2xl font-semibold ${
                state.tripped
                  ? 'text-red-300'
                  : metrics.status === 'approaching'
                    ? 'text-amber-300'
                    : 'text-cyan-300'
              }`}
            >
              {metrics.deliveredAmps.toFixed(2)}
            </span>
            <span className="font-mono text-xs text-slate-400">A</span>
          </div>
          <p className="mt-1 font-mono text-[11px] text-slate-400">
            {state.tripped
              ? `On reset: ${(metrics.requestedWatts / SUPPLY_VOLTAGE_V).toFixed(2)} A`
              : `${metrics.deliveredWatts} W / ${SUPPLY_VOLTAGE_V} V`}
          </p>
        </div>

        <div className="lab-panel rounded-xl p-4">
          <div className="text-[11px] font-medium tracking-wider text-slate-400 uppercase">
            Model Supply &amp; Trip Limit
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold text-slate-50">{SUPPLY_VOLTAGE_V} V</span>
            <span className="font-mono text-xs text-amber-300">/ {state.tripThresholdAmps} A max</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Explicitly assumed educational parameters</p>
        </div>

        <div className="lab-panel flex flex-col justify-between rounded-xl p-4">
          <div className="text-[11px] font-medium tracking-wider text-slate-400 uppercase">Branch Status</div>
          <div className="mt-1">
            <span className={`inline-flex rounded-md border px-2.5 py-1 font-mono text-xs font-medium ${statusColorClass}`}>
              {statusText}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Trips recorded: {state.tripCount}</p>
        </div>
      </div>

      {/* Overload Banner when Tripped */}
      {state.tripped && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-500/45 bg-red-500/12 p-4"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-400" aria-hidden="true" />
            <div className="space-y-1">
              <div className="text-sm font-semibold text-red-200">
                Illustrative Breaker Tripped — Downstream Load Interrupted
              </div>
              <p className="text-xs leading-relaxed text-red-100/85">
                Combined requested draw ({metrics.requestedWatts} W = {metrics.requestedAmps.toFixed(2)} A at{' '}
                {SUPPLY_VOLTAGE_V} V){' '}
                {metrics.canResetSafely
                  ? `is now within the ${state.tripThresholdAmps} A threshold. Click Reset Breaker to restore supply.`
                  : `exceeds the ${state.tripThresholdAmps} A illustrative limit. Turn off at least one appliance before resetting.`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onResetTrip}
            className="inline-flex items-center gap-2 rounded-lg border border-red-300/40 bg-red-500/25 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-500/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Breaker
          </button>
        </div>
      )}

      {/* Main Split: SVG Panel + Conduits (Left) and Switches (Right) */}
      <div className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
        <section className="lab-panel rounded-xl p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">Breaker Panel &amp; Conduit Map</h3>
              <p className="text-xs text-slate-400">
                Conduits shift from cyan (normal) to amber (≥72% threshold) and interrupt if the breaker trips.
              </p>
            </div>
            <button
              type="button"
              onClick={onResetModule}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Module
            </button>
          </div>

          <div className="rounded-xl border border-slate-800/90 bg-[#070C17] p-2 sm:p-4">
            <svg
              viewBox="0 0 660 390"
              className="h-auto w-full select-none"
              role="img"
              aria-label="Breaker panel connected via conduits to Kettle, Heater, and PC"
            >
              {/* Breaker Box */}
              <rect
                x="28"
                y="40"
                width="172"
                height="310"
                rx="12"
                fill="#0D1628"
                stroke={state.tripped ? '#EF4444' : '#334155'}
                strokeWidth="2.2"
              />
              <text x="114" y="68" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="JetBrains Mono, monospace">
                MAIN BRANCH
              </text>
              <text x="114" y="86" textAnchor="middle" fill="#E2E8F0" fontSize="13" fontWeight="700">
                {SUPPLY_VOLTAGE_V} V · {state.tripThresholdAmps} A
              </text>

              {/* Breaker Switch Housing */}
              <rect x="64" y="114" width="100" height="126" rx="8" fill="#080F1D" stroke="#1E293B" strokeWidth="1.5" />
              <text x="114" y="136" textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="JetBrains Mono, monospace">
                BREAKER LEVER
              </text>

              {/* Pivot & Animated Lever */}
              <g
                transform={state.tripped ? 'rotate(28 114 182)' : 'rotate(-16 114 182)'}
                style={{ transition: 'transform 220ms ease-out' }}
              >
                <rect
                  x="84"
                  y="168"
                  width="60"
                  height="28"
                  rx="6"
                  fill={state.tripped ? '#7F1D1D' : '#0E7490'}
                  stroke={state.tripped ? '#EF4444' : '#22D3EE'}
                  strokeWidth="2"
                />
                <text x="114" y="186" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  {state.tripped ? 'TRIP' : 'ON'}
                </text>
              </g>

              <text
                x="114"
                y="228"
                textAnchor="middle"
                fill={state.tripped ? '#FCA5A5' : '#22D3EE'}
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
              >
                {state.tripped ? 'OPEN CIRCUIT' : `${metrics.deliveredAmps.toFixed(2)} A FLOW`}
              </text>

              {/* Utilization bar inside panel */}
              <rect x="48" y="266" width="132" height="58" rx="8" fill="#080F1D" stroke="#1E293B" />
              <text x="114" y="286" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono, monospace">
                LOAD: {ratioPct}%
              </text>
              <rect x="60" y="298" width="108" height="10" rx="5" fill="#1E293B" />
              <rect
                x="60"
                y="298"
                width={Math.round((108 * ratioPct) / 100)}
                height="10"
                rx="5"
                fill={
                  state.tripped || metrics.status === 'overload'
                    ? '#EF4444'
                    : metrics.status === 'approaching'
                      ? '#F59E0B'
                      : '#22D3EE'
                }
              />

              {/* Three Conduits & Appliance Nodes */}
              {APPLIANCE_SPECS.map((app, index) => {
                const yPos = index === 0 ? 94 : index === 1 ? 195 : 296;
                const isOn = state.appliances[app.id];
                const flowing = isOn && !state.tripped;
                const stroke = conduitStroke(isOn);
                const pathD = `M 200 182 C 265 182, 295 ${yPos}, 395 ${yPos}`;
                const appAmps = (app.watts / SUPPLY_VOLTAGE_V).toFixed(2);

                return (
                  <g key={app.id}>
                    <path d={pathD} fill="none" stroke={stroke} strokeWidth="5" strokeLinecap="round" />
                    {flowing && (
                      <path
                        d={pathD}
                        fill="none"
                        stroke="#E0F2FE"
                        strokeWidth="2.5"
                        strokeDasharray="6 18"
                        strokeLinecap="round"
                        className="animate-dash-flow"
                      />
                    )}
                    <circle cx="200" cy="182" r="5" fill="#3B82F6" />
                    <circle cx="395" cy={yPos} r="5" fill={stroke} />

                    <g
                      className="cursor-pointer"
                      role="button"
                      tabIndex={0}
                      aria-label={`Toggle ${app.name} (${isOn ? 'on' : 'off'})`}
                      onClick={() => onToggleAppliance(app.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onToggleAppliance(app.id);
                        }
                      }}
                    >
                      <rect
                        x="395"
                        y={yPos - 36}
                        width="235"
                        height="72"
                        rx="10"
                        fill="#0E1729"
                        stroke={flowing ? stroke : isOn && state.tripped ? '#EF4444' : '#334155'}
                        strokeWidth={isOn ? '2.2' : '1.6'}
                      />
                      <text x="415" y={yPos - 8} fill="#F1F5F9" fontSize="14" fontWeight="600">
                        {app.name}
                      </text>
                      <text x="415" y={yPos + 14} fill="#94A3B8" fontSize="11.5" fontFamily="JetBrains Mono, monospace">
                        {app.watts} W · {appAmps} A
                      </text>
                      <rect
                        x="562"
                        y={yPos - 14}
                        width="52"
                        height="26"
                        rx="6"
                        fill={isOn ? 'rgba(34,211,238,0.16)' : '#1E293B'}
                        stroke={isOn ? '#22D3EE' : '#475569'}
                      />
                      <text
                        x="588"
                        y={yPos + 3}
                        textAnchor="middle"
                        fill={isOn ? '#A5F3FC' : '#94A3B8'}
                        fontSize="11"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {isOn ? 'ON' : 'OFF'}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        <aside className="lab-panel flex flex-col justify-between rounded-xl p-5">
          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">Appliance Switches</h3>
              <p className="mt-1 text-xs text-slate-400">
                Toggle loads on the branch circuit. Turning on Kettle (1500 W) and Heater (2000 W) draws 15.22 A and
                trips the 15 A breaker.
              </p>
            </div>

            <div className="space-y-2.5">
              {APPLIANCE_SPECS.map((app) => {
                const isOn = state.appliances[app.id];
                return (
                  <div
                    key={app.id}
                    className={`flex items-center justify-between gap-3 rounded-lg border p-3.5 transition-colors ${
                      isOn ? 'border-cyan-500/35 bg-cyan-500/8' : 'border-slate-800 bg-slate-900/60'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-100">{app.name}</span>
                        <span className="font-mono text-xs text-cyan-300">{app.watts} W</span>
                      </div>
                      <p className="text-[11px] text-slate-400">{app.description}</p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={isOn}
                      onClick={() => onToggleAppliance(app.id)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                        isOn
                          ? 'border-cyan-400/50 bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                          : 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      <Power className="h-3.5 w-3.5" aria-hidden="true" />
                      {isOn ? 'ON' : 'OFF'}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2 border-t border-slate-800/80 pt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-300">Illustrative Trip Threshold</span>
                <span className="font-mono text-amber-300">{state.tripThresholdAmps} A</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {THRESHOLD_OPTIONS_A.map((amps) => {
                  const active = state.tripThresholdAmps === amps;
                  return (
                    <button
                      key={amps}
                      type="button"
                      onClick={() => onSetThreshold(amps)}
                      className={`rounded-lg border py-1.5 font-mono text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                        active
                          ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                          : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      {amps} A
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 rounded-lg border border-slate-800 bg-[#080E1B] p-3.5 text-xs">
              <div className="flex items-center justify-between font-medium text-slate-200">
                <span>Load Capacity Summary</span>
                <span className="font-mono text-cyan-300">{ratioPct}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full transition-all duration-300 ${
                    state.tripped || metrics.status === 'overload'
                      ? 'bg-red-500'
                      : metrics.status === 'approaching'
                        ? 'bg-amber-400'
                        : 'bg-cyan-400'
                  }`}
                  style={{ width: `${ratioPct}%` }}
                />
              </div>
              <div className="flex items-center gap-1.5 pt-1 text-[11px] text-slate-400">
                {state.tripped ? (
                  <>
                    <AlertTriangle className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
                    <span>Breaker open. Reduce load and press Reset Breaker.</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <span>Assumes steady 230 V resistive-equivalent load (I = P / V).</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <p className="mt-5 border-t border-slate-800/80 pt-3 text-[11px] leading-relaxed text-slate-500">
            Educational load model only (230 V assumed supply, {state.tripThresholdAmps} A illustrative threshold). Not a
            real electrical safety assessment or home-wiring guide.
          </p>
        </aside>
      </div>
    </div>
  );
}
