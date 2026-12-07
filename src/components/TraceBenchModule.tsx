import { AlertTriangle, CheckCircle2, Info, Pause, Play, RotateCcw, StepForward, Wrench } from 'lucide-react';
import {
  FAULT_SCENARIOS,
  TRACE_BUILD_STEPS,
  TRACE_COMPONENT_INFO,
} from '../logic/simulations';
import type {
  FaultScenarioId,
  FlowConvention,
  TraceBenchMode,
  TraceBenchState,
  TraceComponentId,
} from '../types/roomlab';

interface TraceBenchModuleProps {
  state: TraceBenchState;
  onSetMode: (mode: TraceBenchMode) => void;
  onAdvanceBuild: () => void;
  onTogglePlay: () => void;
  onSetFlowConvention: (convention: FlowConvention) => void;
  onSelectComponent: (component: TraceComponentId) => void;
  onSelectFaultSuspect: (suspect: FaultScenarioId) => void;
  onSubmitFaultDiagnosis: () => void;
  onApplyFaultCorrection: () => void;
  onNextFaultScenario: () => void;
  onSelectFaultScenario: (index: number) => void;
  onReset: () => void;
}

const FULL_LOOP_PATH =
  'M 110 148 L 110 88 L 270 88 M 410 88 L 560 88 L 560 174 M 560 246 L 560 332 L 340 332 L 110 332 L 110 272';

const CLOSED_PARTICLE_PATH =
  'M 110 148 L 110 88 L 560 88 L 560 332 L 110 332 L 110 272';

export function TraceBenchModule({
  state,
  onSetMode,
  onAdvanceBuild,
  onTogglePlay,
  onSetFlowConvention,
  onSelectComponent,
  onSelectFaultSuspect,
  onSubmitFaultDiagnosis,
  onApplyFaultCorrection,
  onNextFaultScenario,
  onSelectFaultScenario,
  onReset,
}: TraceBenchModuleProps) {
  const activeBuildStep = TRACE_BUILD_STEPS[state.buildStep] ?? null;
  const buildComplete = state.buildStep >= TRACE_BUILD_STEPS.length;
  const activeScenario = FAULT_SCENARIOS[state.faultIndex] ?? FAULT_SCENARIOS[0];
  const selectedInfo = TRACE_COMPONENT_INFO[state.selectedComponent];

  const isFaultFixed = state.mode === 'fault-hunt' && state.faultCorrected;
  const showOpenWireBreak = state.mode === 'fault-hunt' && activeScenario.id === 'open-wire' && !isFaultFixed;
  const showBypassFault = state.mode === 'fault-hunt' && activeScenario.id === 'miswired-bypass' && !isFaultFixed;
  const showReversedLed = state.mode === 'fault-hunt' && activeScenario.id === 'reversed-led' && !isFaultFixed;

  const circuitClosedAndFlowing =
    (state.mode === 'build' && buildComplete) ||
    (state.mode === 'trace' && state.tracePlaying) ||
    (state.mode === 'fault-hunt' && isFaultFixed);

  const circuitStatusLabel =
    state.mode === 'build'
      ? buildComplete
        ? 'Closed · 13.6 mA'
        : `Open · Step ${state.buildStep}/${TRACE_BUILD_STEPS.length}`
      : state.mode === 'trace'
        ? state.tracePlaying
          ? 'Closed · Tracing Flow'
          : 'Closed · Paused'
        : isFaultFixed
          ? 'Repaired · Closed 13.6 mA'
          : activeScenario.circuitStatus;

  const statusBadgeClass =
    state.mode === 'fault-hunt' && !isFaultFixed
      ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
      : circuitClosedAndFlowing || (state.mode === 'trace' && !state.tracePlaying)
        ? 'border-cyan-500/40 bg-cyan-500/12 text-cyan-300'
        : 'border-slate-700 bg-slate-900 text-slate-300';

  const seg1Wired = state.mode !== 'build' || state.buildStep >= 1;
  const seg2Wired = state.mode !== 'build' || state.buildStep >= 2;
  const seg3Wired = state.mode !== 'build' || state.buildStep >= 3;
  const seg4Wired = state.mode !== 'build' || state.buildStep >= 4;

  const particleReverse = state.mode === 'trace' && state.flowConvention === 'electron';

  return (
    <div className="space-y-5">
      <div className="lab-panel flex flex-wrap items-center justify-between gap-3 rounded-xl p-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="TraceBench modes">
          {(
            [
              { id: 'build', label: 'Build Mode' },
              { id: 'trace', label: 'Trace Mode' },
              { id: 'fault-hunt', label: 'Fault Hunt' },
            ] as const
          ).map((tab) => {
            const active = state.mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSetMode(tab.id)}
                className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                  active
                    ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                    : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className={`rounded-md border px-2.5 py-1 font-mono text-xs font-medium ${statusBadgeClass}`}>
            {circuitStatusLabel}
          </span>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Bench
          </button>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.45fr_1fr]">
        <section className="lab-panel flex flex-col justify-between rounded-xl p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">5 V DC Bench Schematic</h3>
              <p className="text-xs text-slate-400">
                {state.mode === 'build'
                  ? 'Click the pulsing target terminal on the schematic to complete each connection.'
                  : state.mode === 'trace'
                    ? 'Click any component or conductor on the schematic to inspect its role.'
                    : 'Inspect visual cues (gaps, jumper shorts, or diode polarity) to identify the fault.'}
              </p>
            </div>
            {state.mode === 'trace' && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onTogglePlay}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/35 bg-cyan-500/12 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                >
                  {state.tracePlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      Play
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onSetFlowConvention(state.flowConvention === 'conventional' ? 'electron' : 'conventional')
                  }
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-[11px] text-slate-200 hover:border-blue-400/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                >
                  {state.flowConvention === 'conventional' ? 'Conventional (+ → −)' : 'Electron (− → +)'}
                </button>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-800/90 bg-[#070C17] p-2 sm:p-4">
            <svg
              viewBox="0 0 680 420"
              className="h-auto w-full select-none"
              role="img"
              aria-label="Interactive low-voltage DC circuit schematic"
            >
              <defs>
                <pattern id="bench-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(148,163,184,0.06)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect x="0" y="0" width="680" height="420" rx="10" fill="url(#bench-grid)" />

              <path
                d={FULL_LOOP_PATH}
                fill="none"
                stroke="#1E293B"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {seg1Wired && (
                <path
                  d="M 110 148 L 110 88 L 270 88"
                  fill="none"
                  stroke={state.mode === 'trace' && state.selectedComponent === 'wire' ? '#60A5FA' : '#22D3EE'}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {seg2Wired && (
                <path
                  d="M 410 88 L 560 88 L 560 174"
                  fill="none"
                  stroke={
                    showBypassFault
                      ? '#EF4444'
                      : state.mode === 'trace' && state.selectedComponent === 'wire'
                        ? '#60A5FA'
                        : '#22D3EE'
                  }
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {seg3Wired && (
                <path
                  d={showOpenWireBreak ? 'M 560 246 L 560 332 L 432 332' : 'M 560 246 L 560 332 L 340 332'}
                  fill="none"
                  stroke={state.mode === 'trace' && state.selectedComponent === 'wire' ? '#60A5FA' : '#22D3EE'}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {seg4Wired && (
                <path
                  d={showOpenWireBreak ? 'M 366 332 L 110 332 L 110 272' : 'M 340 332 L 110 332 L 110 272'}
                  fill="none"
                  stroke={state.mode === 'trace' && state.selectedComponent === 'wire' ? '#60A5FA' : '#22D3EE'}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {showOpenWireBreak && (
                <g>
                  <line x1="366" y1="332" x2="386" y2="318" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
                  <circle cx="386" cy="318" r="3.5" fill="#F59E0B" />
                  <circle cx="432" cy="332" r="3.5" fill="#F59E0B" />
                  <text x="399" y="362" textAnchor="middle" fill="#FBBF24" fontSize="11" fontFamily="JetBrains Mono, monospace">
                    OPEN GAP (0 mA)
                  </text>
                </g>
              )}

              {showBypassFault && (
                <g>
                  <path
                    d="M 250 88 L 250 42 L 430 42 L 430 88"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="4"
                    strokeDasharray="7 5"
                    className="animate-dash-flow"
                  />
                  <circle cx="250" cy="88" r="4.5" fill="#EF4444" />
                  <circle cx="430" cy="88" r="4.5" fill="#EF4444" />
                  <rect x="276" y="16" width="128" height="20" rx="4" fill="#450A0A" stroke="#EF4444" strokeWidth="1" />
                  <text x="340" y="30" textAnchor="middle" fill="#FCA5A5" fontSize="10" fontFamily="JetBrains Mono, monospace">
                    BYPASS SHORT (! OVERCURRENT)
                  </text>
                </g>
              )}

              {circuitClosedAndFlowing && (
                <path
                  d={CLOSED_PARTICLE_PATH}
                  fill="none"
                  stroke={particleReverse ? '#60A5FA' : '#A5F3FC'}
                  strokeWidth="3"
                  strokeDasharray="6 26"
                  strokeLinecap="round"
                  className={particleReverse ? 'animate-dash-flow-reverse' : 'animate-dash-flow'}
                />
              )}

              {state.mode === 'trace' && (
                <g fill={state.flowConvention === 'conventional' ? '#22D3EE' : '#60A5FA'}>
                  {state.flowConvention === 'conventional' ? (
                    <>
                      <polygon points="195,82 207,88 195,94" />
                      <polygon points="485,82 497,88 485,94" />
                      <polygon points="554,292 560,304 566,292" />
                      <polygon points="245,326 233,332 245,338" />
                    </>
                  ) : (
                    <>
                      <polygon points="207,82 195,88 207,94" />
                      <polygon points="497,82 485,88 497,94" />
                      <polygon points="554,304 560,292 566,304" />
                      <polygon points="233,326 245,332 233,338" />
                    </>
                  )}
                </g>
              )}

              <path
                d="M 110 332 L 560 332"
                fill="none"
                stroke="transparent"
                strokeWidth="22"
                className={state.mode === 'trace' ? 'cursor-pointer' : ''}
                onClick={() => state.mode === 'trace' && onSelectComponent('wire')}
              />
              <text x="340" y="390" textAnchor="middle" fill="#64748B" fontSize="11" fontFamily="JetBrains Mono, monospace">
                {state.mode === 'trace'
                  ? state.flowConvention === 'conventional'
                    ? 'Conventional Current: + Terminal → Resistor → LED → − Terminal'
                    : 'Electron Flow: − Terminal → Return Lead → LED → Resistor → + Terminal'
                  : 'Return Conductor Bus'}
              </text>

              {/* BATTERY */}
              <g
                className={state.mode === 'trace' ? 'cursor-pointer' : ''}
                onClick={() => state.mode === 'trace' && onSelectComponent('battery')}
              >
                <rect
                  x="68"
                  y="148"
                  width="84"
                  height="124"
                  rx="10"
                  fill="#0E1729"
                  stroke={state.mode === 'trace' && state.selectedComponent === 'battery' ? '#22D3EE' : '#334155'}
                  strokeWidth={state.mode === 'trace' && state.selectedComponent === 'battery' ? '2.5' : '1.8'}
                />
                <line x1="88" y1="194" x2="132" y2="194" stroke="#22D3EE" strokeWidth="3.5" strokeLinecap="round" />
                <line x1="98" y1="210" x2="122" y2="210" stroke="#64748B" strokeWidth="3.5" strokeLinecap="round" />
                <line x1="88" y1="226" x2="132" y2="226" stroke="#22D3EE" strokeWidth="3.5" strokeLinecap="round" />
                <line x1="98" y1="242" x2="122" y2="242" stroke="#64748B" strokeWidth="3.5" strokeLinecap="round" />
                <text x="110" y="172" textAnchor="middle" fill="#22D3EE" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  + 5.0 V
                </text>
                <text x="110" y="263" textAnchor="middle" fill="#94A3B8" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  − GND
                </text>
                <circle cx="110" cy="148" r="5" fill="#22D3EE" />
                <circle cx="110" cy="272" r="5" fill={seg4Wired ? '#22D3EE' : '#475569'} />
              </g>

              {/* RESISTOR */}
              <g
                className={state.mode === 'trace' ? 'cursor-pointer' : ''}
                onClick={() => state.mode === 'trace' && onSelectComponent('resistor')}
              >
                <rect
                  x="270"
                  y="62"
                  width="140"
                  height="52"
                  rx="8"
                  fill="#0E1729"
                  stroke={
                    showBypassFault
                      ? '#F59E0B'
                      : state.mode === 'trace' && state.selectedComponent === 'resistor'
                        ? '#22D3EE'
                        : '#334155'
                  }
                  strokeWidth={state.mode === 'trace' && state.selectedComponent === 'resistor' ? '2.5' : '1.8'}
                />
                <path
                  d="M 276 88 L 292 88 L 302 74 L 316 102 L 330 74 L 344 102 L 358 74 L 372 102 L 382 88 L 404 88"
                  fill="none"
                  stroke={showBypassFault ? '#64748B' : '#3B82F6'}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <text x="340" y="132" textAnchor="middle" fill="#CBD5E1" fontSize="12" fontFamily="JetBrains Mono, monospace">
                  220 Ω Resistor
                </text>
                <circle cx="270" cy="88" r="5" fill={seg1Wired ? '#22D3EE' : '#475569'} />
                <circle cx="410" cy="88" r="5" fill={seg2Wired ? '#22D3EE' : '#475569'} />
              </g>

              {/* LED */}
              <g
                className={state.mode === 'trace' ? 'cursor-pointer' : ''}
                onClick={() => state.mode === 'trace' && onSelectComponent('led')}
              >
                {circuitClosedAndFlowing && (
                  <circle cx="560" cy="210" r="46" fill="#22D3EE" opacity="0.14" className="animate-pulse-ring" />
                )}
                {showBypassFault && (
                  <circle cx="560" cy="210" r="44" fill="#EF4444" opacity="0.22" className="animate-pulse-ring" />
                )}
                <rect
                  x="516"
                  y="174"
                  width="88"
                  height="72"
                  rx="10"
                  fill="#0E1729"
                  stroke={
                    showReversedLed
                      ? '#F59E0B'
                      : showBypassFault
                        ? '#EF4444'
                        : state.mode === 'trace' && state.selectedComponent === 'led'
                          ? '#22D3EE'
                          : '#334155'
                  }
                  strokeWidth={state.mode === 'trace' && state.selectedComponent === 'led' ? '2.5' : '1.8'}
                />
                {showReversedLed ? (
                  <g>
                    <polygon points="560,192 544,222 576,222" fill="#F59E0B" opacity="0.35" stroke="#F59E0B" strokeWidth="2.2" />
                    <line x1="542" y1="190" x2="578" y2="190" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
                    <text x="615" y="192" fill="#FBBF24" fontSize="10" fontFamily="JetBrains Mono, monospace">− K</text>
                    <text x="615" y="232" fill="#FBBF24" fontSize="10" fontFamily="JetBrains Mono, monospace">+ A</text>
                  </g>
                ) : (
                  <g>
                    <polygon
                      points="544,194 576,194 560,224"
                      fill={circuitClosedAndFlowing ? '#22D3EE' : showBypassFault ? '#EF4444' : '#1E293B'}
                      stroke={circuitClosedAndFlowing ? '#A5F3FC' : showBypassFault ? '#FCA5A5' : '#64748B'}
                      strokeWidth="2.2"
                    />
                    <line
                      x1="542"
                      y1="226"
                      x2="578"
                      y2="226"
                      stroke={circuitClosedAndFlowing ? '#22D3EE' : '#94A3B8'}
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    <text x="615" y="192" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono, monospace">+ A</text>
                    <text x="615" y="232" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono, monospace">− K</text>
                  </g>
                )}
                <text x="560" y="266" textAnchor="middle" fill="#CBD5E1" fontSize="12" fontFamily="JetBrains Mono, monospace">
                  {showReversedLed ? 'LED (Reversed)' : circuitClosedAndFlowing ? 'LED (Lit)' : 'LED (Off)'}
                </text>
                <circle cx="560" cy="174" r="5" fill={seg2Wired ? '#22D3EE' : '#475569'} />
                <circle cx="560" cy="246" r="5" fill={seg3Wired ? '#22D3EE' : '#475569'} />
              </g>

              <circle cx="340" cy="332" r="5" fill={seg3Wired ? '#22D3EE' : '#475569'} />

              {state.mode === 'build' && activeBuildStep && (
                <g
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Connect ${activeBuildStep.targetLabel}`}
                  onClick={onAdvanceBuild}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onAdvanceBuild();
                    }
                  }}
                >
                  <circle
                    cx={activeBuildStep.terminalX}
                    cy={activeBuildStep.terminalY}
                    r="20"
                    fill="#F59E0B"
                    opacity="0.22"
                    className="animate-pulse-ring"
                  />
                  <circle
                    cx={activeBuildStep.terminalX}
                    cy={activeBuildStep.terminalY}
                    r="11"
                    fill="#080D18"
                    stroke="#F59E0B"
                    strokeWidth="2.5"
                  />
                  <circle cx={activeBuildStep.terminalX} cy={activeBuildStep.terminalY} r="4.5" fill="#FBBF24" />
                </g>
              )}
            </svg>
          </div>
        </section>

        <aside className="lab-panel flex flex-col justify-between rounded-xl p-5">
          {state.mode === 'build' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-100">Guided Circuit Assembly</h3>
                <span className="font-mono text-xs text-cyan-300">
                  {state.buildStep} / {TRACE_BUILD_STEPS.length}
                </span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-cyan-400 transition-all duration-300"
                  style={{ width: `${(state.buildStep / TRACE_BUILD_STEPS.length) * 100}%` }}
                />
              </div>

              {activeBuildStep ? (
                <div className="space-y-2 rounded-lg border border-amber-500/35 bg-amber-500/10 p-4">
                  <div className="font-mono text-[11px] font-semibold text-amber-300">
                    NEXT CONNECTION · STEP {activeBuildStep.index + 1}
                  </div>
                  <div className="text-sm font-semibold text-slate-100">{activeBuildStep.title}</div>
                  <p className="text-xs leading-relaxed text-slate-300">{activeBuildStep.instruction}</p>
                </div>
              ) : (
                <div className="space-y-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Circuit Closed &amp; Energized
                  </div>
                  <p className="text-xs leading-relaxed text-slate-200">
                    All four conductors are wired cleanly. Current flows at ~13.6 mA through the 220 Ω resistor and the
                    LED emits steady light. Switch to Trace Mode or Fault Hunt to continue.
                  </p>
                </div>
              )}

              <ol className="space-y-2">
                {TRACE_BUILD_STEPS.map((step) => {
                  const done = state.buildStep > step.index;
                  const current = state.buildStep === step.index;
                  return (
                    <li
                      key={step.index}
                      className={`rounded-lg border px-3 py-2.5 text-xs ${
                        done
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                          : current
                            ? 'border-amber-400/40 bg-amber-500/10 text-slate-100'
                            : 'border-slate-800 bg-slate-900/50 text-slate-400'
                      }`}
                    >
                      <div className="flex items-center justify-between font-medium">
                        <span>
                          {step.index + 1}. {step.title}
                        </span>
                        <span className="font-mono text-[10px]">
                          {done ? 'DONE' : current ? 'ACTIVE' : 'PENDING'}
                        </span>
                      </div>
                      {done && <p className="mt-1 text-[11px] text-emerald-300/90">{step.feedback}</p>}
                    </li>
                  );
                })}
              </ol>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  disabled={buildComplete}
                  onClick={onAdvanceBuild}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-cyan-400 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                >
                  <StepForward className="h-3.5 w-3.5" aria-hidden="true" />
                  {buildComplete ? 'Loop Completed' : 'Connect Next Step'}
                </button>
                <button
                  type="button"
                  onClick={onReset}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                >
                  Reset
                </button>
              </div>
            </div>
          )}

          {state.mode === 'trace' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-100">Component &amp; Current Inspector</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Select a component below or on the schematic to inspect its electrical role.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(['battery', 'resistor', 'led', 'wire'] as const).map((compId) => {
                  const active = state.selectedComponent === compId;
                  return (
                    <button
                      key={compId}
                      type="button"
                      onClick={() => onSelectComponent(compId)}
                      className={`rounded-lg border px-3 py-2 text-left text-xs font-medium capitalize transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                        active
                          ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                          : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {compId === 'led' ? 'LED Diode' : compId}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5 rounded-lg border border-slate-800 bg-[#080E1B] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-100">{selectedInfo.name}</span>
                  <span className="font-mono text-[11px] text-cyan-300">{selectedInfo.spec}</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-300">{selectedInfo.role}</p>
                <div className="rounded border border-blue-500/25 bg-blue-500/10 p-2.5 text-[11px] leading-relaxed text-blue-200">
                  {selectedInfo.flowNote}
                </div>
              </div>

              <div className="space-y-1.5 rounded-lg border border-slate-800/90 bg-slate-900/50 p-3.5 text-xs text-slate-300">
                <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                  <Info className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                  Conventional Current vs. Electron Flow
                </div>
                <p className="text-[11px] leading-relaxed text-slate-400">
                  Engineering schematics trace <strong className="text-slate-200">conventional current</strong> from (+)
                  to (−), while physical electrons drift in the opposite direction from (−) to (+). Use the toggle
                  above the bench to compare both views.
                </p>
              </div>
            </div>
          )}

          {state.mode === 'fault-hunt' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-100">Fault Hunt Diagnostics</h3>
                  <p className="text-xs text-slate-400">
                    Solved {state.completedFaults.length}/{FAULT_SCENARIOS.length} · Score {state.score} pts
                  </p>
                </div>
                <div className="flex gap-1">
                  {FAULT_SCENARIOS.map((sc, idx) => {
                    const solved = state.completedFaults.includes(sc.id);
                    const active = state.faultIndex === idx;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => onSelectFaultScenario(idx)}
                        className={`h-7 w-7 rounded border font-mono text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                          active
                            ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                            : solved
                              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                              : 'border-slate-700 bg-slate-900 text-slate-400'
                        }`}
                        aria-label={`Select fault case ${idx + 1}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 rounded-lg border border-slate-800 bg-[#080E1B] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-100">{activeScenario.title}</span>
                  <span className="font-mono text-[11px] text-amber-300">{activeScenario.measuredCurrentLabel}</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-300">{activeScenario.symptom}</p>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-300">{activeScenario.prompt}</div>
                {(
                  [
                    { id: 'open-wire', label: 'Open or disconnected return wire' },
                    { id: 'miswired-bypass', label: 'Incorrect component connection (resistor bypassed)' },
                    { id: 'reversed-led', label: 'Reversed LED polarity (cathode/anode swapped)' },
                  ] as const
                ).map((option) => {
                  const selected = state.selectedSuspect === option.id;
                  const isRightAnswer = option.id === activeScenario.id;
                  let style = 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700';
                  if (state.faultSubmitted) {
                    if (isRightAnswer) {
                      style = 'border-emerald-500/45 bg-emerald-500/15 text-emerald-200';
                    } else if (selected) {
                      style = 'border-red-500/45 bg-red-500/15 text-red-200';
                    }
                  } else if (selected) {
                    style = 'border-cyan-400/55 bg-cyan-500/15 text-cyan-100';
                  }

                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={state.faultSubmitted}
                      onClick={() => onSelectFaultSuspect(option.id)}
                      className={`w-full rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${style}`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>

              {!state.faultSubmitted ? (
                <button
                  type="button"
                  disabled={!state.selectedSuspect}
                  onClick={onSubmitFaultDiagnosis}
                  className="w-full rounded-lg bg-cyan-400 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                >
                  Verify Diagnosis
                </button>
              ) : (
                <div className="space-y-3">
                  <div
                    className={`space-y-1.5 rounded-lg border p-3.5 text-xs ${
                      state.selectedSuspect === activeScenario.id
                        ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                        : 'border-amber-500/35 bg-amber-500/10 text-amber-200'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-semibold">
                      {state.selectedSuspect === activeScenario.id ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                          Correct Diagnosis (+100 pts)
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="h-4 w-4 text-amber-400" aria-hidden="true" />
                          Review the Circuit Behavior
                        </>
                      )}
                    </div>
                    <p className="leading-relaxed text-slate-200">{activeScenario.explanation}</p>
                    <p className="pt-1 font-medium text-cyan-200">
                      Correction: {activeScenario.correction}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {!state.faultCorrected && (
                      <button
                        type="button"
                        onClick={onApplyFaultCorrection}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                      >
                        <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                        Apply Repair
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onNextFaultScenario}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-500 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                    >
                      Next Challenge
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <p className="mt-5 border-t border-slate-800/80 pt-3 text-[11px] text-slate-500">
            Educational low-voltage DC bench model with scripted troubleshooting cases. Separate from household mains circuits.
          </p>
        </aside>
      </div>
    </div>
  );
}
