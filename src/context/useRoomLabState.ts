import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_TRIP_THRESHOLD_A,
  FAULT_SCENARIOS,
  SUPPLY_VOLTAGE_V,
  TRACE_BUILD_STEPS,
  computeBreakerMetrics,
} from '../logic/simulations';
import type {
  AirFlowState,
  ApplianceId,
  BreakerMapState,
  FanDirection,
  FanPower,
  FaultScenarioId,
  FlowConvention,
  ModuleId,
  RoomLabState,
  TraceBenchMode,
  TraceBenchState,
  TraceComponentId,
} from '../types/roomlab';

const STORAGE_KEY = 'roomlab-web-state-v1';

export function createInitialTraceBench(): TraceBenchState {
  return {
    mode: 'build',
    buildStep: 0,
    tracePlaying: true,
    flowConvention: 'conventional',
    selectedComponent: 'battery',
    faultIndex: 0,
    selectedSuspect: null,
    faultSubmitted: false,
    faultCorrected: false,
    completedFaults: [],
    score: 0,
  };
}

export function createInitialBreakerMap(): BreakerMapState {
  return {
    appliances: {
      kettle: false,
      heater: false,
      pc: true,
    },
    tripThresholdAmps: DEFAULT_TRIP_THRESHOLD_A,
    tripped: false,
    tripCount: 0,
    lastTripWatts: null,
  };
}

export function createInitialAirFlow(): AirFlowState {
  return {
    fanDirection: 'right',
    windowOpen: true,
    fanPower: 'medium',
  };
}

export function createInitialRoomLabState(): RoomLabState {
  return {
    activeModule: 'overview',
    traceBench: createInitialTraceBench(),
    breakerMap: createInitialBreakerMap(),
    airFlow: createInitialAirFlow(),
  };
}

function isValidModuleId(value: unknown): value is ModuleId {
  return value === 'overview' || value === 'tracebench' || value === 'breakermap' || value === 'airflow';
}

function sanitizeState(raw: unknown): RoomLabState {
  const fallback = createInitialRoomLabState();
  if (!raw || typeof raw !== 'object') return fallback;

  const candidate = raw as Partial<RoomLabState>;
  const activeModule = isValidModuleId(candidate.activeModule) ? candidate.activeModule : fallback.activeModule;

  const tb = candidate.traceBench;
  const traceBench: TraceBenchState = {
    mode:
      tb && (tb.mode === 'build' || tb.mode === 'trace' || tb.mode === 'fault-hunt')
        ? tb.mode
        : fallback.traceBench.mode,
    buildStep:
      tb && typeof tb.buildStep === 'number' && Number.isFinite(tb.buildStep)
        ? Math.min(TRACE_BUILD_STEPS.length, Math.max(0, Math.floor(tb.buildStep)))
        : fallback.traceBench.buildStep,
    tracePlaying: tb && typeof tb.tracePlaying === 'boolean' ? tb.tracePlaying : fallback.traceBench.tracePlaying,
    flowConvention:
      tb && (tb.flowConvention === 'conventional' || tb.flowConvention === 'electron')
        ? tb.flowConvention
        : fallback.traceBench.flowConvention,
    selectedComponent:
      tb &&
      (tb.selectedComponent === 'battery' ||
        tb.selectedComponent === 'resistor' ||
        tb.selectedComponent === 'led' ||
        tb.selectedComponent === 'wire')
        ? tb.selectedComponent
        : fallback.traceBench.selectedComponent,
    faultIndex:
      tb && typeof tb.faultIndex === 'number' && Number.isFinite(tb.faultIndex)
        ? Math.min(FAULT_SCENARIOS.length - 1, Math.max(0, Math.floor(tb.faultIndex)))
        : fallback.traceBench.faultIndex,
    selectedSuspect:
      tb &&
      (tb.selectedSuspect === 'open-wire' ||
        tb.selectedSuspect === 'miswired-bypass' ||
        tb.selectedSuspect === 'reversed-led')
        ? tb.selectedSuspect
        : null,
    faultSubmitted: tb && typeof tb.faultSubmitted === 'boolean' ? tb.faultSubmitted : false,
    faultCorrected: tb && typeof tb.faultCorrected === 'boolean' ? tb.faultCorrected : false,
    completedFaults:
      tb && Array.isArray(tb.completedFaults)
        ? tb.completedFaults.filter(
            (id): id is FaultScenarioId =>
              id === 'open-wire' || id === 'miswired-bypass' || id === 'reversed-led'
          )
        : [],
    score: tb && typeof tb.score === 'number' && Number.isFinite(tb.score) ? Math.max(0, Math.floor(tb.score)) : 0,
  };

  const bm = candidate.breakerMap;
  const threshold =
    bm && typeof bm.tripThresholdAmps === 'number' && Number.isFinite(bm.tripThresholdAmps)
      ? Math.min(25, Math.max(5, bm.tripThresholdAmps))
      : DEFAULT_TRIP_THRESHOLD_A;

  const breakerMap: BreakerMapState = {
    appliances: {
      kettle: Boolean(bm?.appliances?.kettle),
      heater: Boolean(bm?.appliances?.heater),
      pc: bm?.appliances?.pc !== undefined ? Boolean(bm.appliances.pc) : true,
    },
    tripThresholdAmps: threshold,
    tripped: Boolean(bm?.tripped),
    tripCount:
      bm && typeof bm.tripCount === 'number' && Number.isFinite(bm.tripCount) ? Math.max(0, Math.floor(bm.tripCount)) : 0,
    lastTripWatts:
      bm && typeof bm.lastTripWatts === 'number' && Number.isFinite(bm.lastTripWatts) ? bm.lastTripWatts : null,
  };

  const af = candidate.airFlow;
  const airFlow: AirFlowState = {
    fanDirection:
      af && (af.fanDirection === 'left' || af.fanDirection === 'right' || af.fanDirection === 'up' || af.fanDirection === 'down')
        ? af.fanDirection
        : fallback.airFlow.fanDirection,
    windowOpen: af && typeof af.windowOpen === 'boolean' ? af.windowOpen : fallback.airFlow.windowOpen,
    fanPower:
      af && (af.fanPower === 'off' || af.fanPower === 'low' || af.fanPower === 'medium' || af.fanPower === 'high')
        ? af.fanPower
        : fallback.airFlow.fanPower,
  };

  return { activeModule, traceBench, breakerMap, airFlow };
}

function loadPersistedState(): RoomLabState {
  if (typeof window === 'undefined') return createInitialRoomLabState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialRoomLabState();
    return sanitizeState(JSON.parse(raw));
  } catch {
    return createInitialRoomLabState();
  }
}

export function useRoomLabState() {
  const [state, setState] = useState<RoomLabState>(loadPersistedState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota or private-mode errors safely.
    }
  }, [state]);

  const setActiveModule = useCallback((moduleId: ModuleId) => {
    setState((prev) => ({ ...prev, activeModule: moduleId }));
  }, []);

  const setTraceMode = useCallback((mode: TraceBenchMode) => {
    setState((prev) => ({
      ...prev,
      traceBench: { ...prev.traceBench, mode },
    }));
  }, []);

  const advanceBuildStep = useCallback(() => {
    setState((prev) => ({
      ...prev,
      traceBench: {
        ...prev.traceBench,
        buildStep: Math.min(TRACE_BUILD_STEPS.length, prev.traceBench.buildStep + 1),
      },
    }));
  }, []);

  const toggleTracePlaying = useCallback(() => {
    setState((prev) => ({
      ...prev,
      traceBench: { ...prev.traceBench, tracePlaying: !prev.traceBench.tracePlaying },
    }));
  }, []);

  const setFlowConvention = useCallback((flowConvention: FlowConvention) => {
    setState((prev) => ({
      ...prev,
      traceBench: { ...prev.traceBench, flowConvention },
    }));
  }, []);

  const selectTraceComponent = useCallback((selectedComponent: TraceComponentId) => {
    setState((prev) => ({
      ...prev,
      traceBench: { ...prev.traceBench, selectedComponent },
    }));
  }, []);

  const selectFaultSuspect = useCallback((suspect: FaultScenarioId) => {
    setState((prev) => ({
      ...prev,
      traceBench: {
        ...prev.traceBench,
        selectedSuspect: suspect,
      },
    }));
  }, []);

  const submitFaultDiagnosis = useCallback(() => {
    setState((prev) => {
      const tb = prev.traceBench;
      const scenario = FAULT_SCENARIOS[tb.faultIndex];
      if (!scenario || !tb.selectedSuspect || tb.faultSubmitted) return prev;
      const isCorrect = tb.selectedSuspect === scenario.id;
      const alreadyDone = tb.completedFaults.includes(scenario.id);
      const completedFaults = isCorrect && !alreadyDone ? [...tb.completedFaults, scenario.id] : tb.completedFaults;
      const score = isCorrect && !alreadyDone ? tb.score + 100 : tb.score;

      return {
        ...prev,
        traceBench: {
          ...tb,
          faultSubmitted: true,
          faultCorrected: isCorrect,
          completedFaults,
          score,
        },
      };
    });
  }, []);

  const applyFaultCorrection = useCallback(() => {
    setState((prev) => {
      const tb = prev.traceBench;
      const scenario = FAULT_SCENARIOS[tb.faultIndex];
      if (!scenario) return prev;
      const alreadyDone = tb.completedFaults.includes(scenario.id);
      return {
        ...prev,
        traceBench: {
          ...tb,
          faultSubmitted: true,
          faultCorrected: true,
          selectedSuspect: scenario.id,
          completedFaults: alreadyDone ? tb.completedFaults : [...tb.completedFaults, scenario.id],
        },
      };
    });
  }, []);

  const nextFaultScenario = useCallback(() => {
    setState((prev) => ({
      ...prev,
      traceBench: {
        ...prev.traceBench,
        faultIndex: (prev.traceBench.faultIndex + 1) % FAULT_SCENARIOS.length,
        selectedSuspect: null,
        faultSubmitted: false,
        faultCorrected: false,
      },
    }));
  }, []);

  const selectFaultScenario = useCallback((index: number) => {
    const safeIndex = Math.min(FAULT_SCENARIOS.length - 1, Math.max(0, index));
    setState((prev) => ({
      ...prev,
      traceBench: {
        ...prev.traceBench,
        faultIndex: safeIndex,
        selectedSuspect: null,
        faultSubmitted: false,
        faultCorrected: false,
      },
    }));
  }, []);

  const resetTraceBench = useCallback(() => {
    setState((prev) => ({
      ...prev,
      traceBench: createInitialTraceBench(),
    }));
  }, []);

  const toggleAppliance = useCallback((applianceId: ApplianceId) => {
    setState((prev) => {
      const nextAppliances = {
        ...prev.breakerMap.appliances,
        [applianceId]: !prev.breakerMap.appliances[applianceId],
      };
      const candidate: BreakerMapState = {
        ...prev.breakerMap,
        appliances: nextAppliances,
      };
      const metrics = computeBreakerMetrics(candidate);
      const shouldTripNow = !prev.breakerMap.tripped && metrics.requestedAmps > prev.breakerMap.tripThresholdAmps;

      return {
        ...prev,
        breakerMap: {
          ...candidate,
          tripped: prev.breakerMap.tripped || shouldTripNow,
          tripCount: shouldTripNow ? prev.breakerMap.tripCount + 1 : prev.breakerMap.tripCount,
          lastTripWatts: shouldTripNow ? metrics.requestedWatts : prev.breakerMap.lastTripWatts,
        },
      };
    });
  }, []);

  const setTripThreshold = useCallback((amps: number) => {
    const safeAmps = Math.min(25, Math.max(5, amps));
    setState((prev) => {
      const candidate: BreakerMapState = {
        ...prev.breakerMap,
        tripThresholdAmps: safeAmps,
      };
      const metrics = computeBreakerMetrics(candidate);
      const shouldTripNow = !prev.breakerMap.tripped && metrics.requestedAmps > safeAmps;

      return {
        ...prev,
        breakerMap: {
          ...candidate,
          tripped: prev.breakerMap.tripped || shouldTripNow,
          tripCount: shouldTripNow ? prev.breakerMap.tripCount + 1 : prev.breakerMap.tripCount,
          lastTripWatts: shouldTripNow ? metrics.requestedWatts : prev.breakerMap.lastTripWatts,
        },
      };
    });
  }, []);

  const resetBreakerTrip = useCallback(() => {
    setState((prev) => {
      const candidate: BreakerMapState = {
        ...prev.breakerMap,
        tripped: false,
      };
      const metrics = computeBreakerMetrics(candidate);
      const stillOverloaded = metrics.requestedWatts / SUPPLY_VOLTAGE_V > prev.breakerMap.tripThresholdAmps;
      return {
        ...prev,
        breakerMap: {
          ...candidate,
          tripped: stillOverloaded,
          tripCount: stillOverloaded ? prev.breakerMap.tripCount + 1 : prev.breakerMap.tripCount,
          lastTripWatts: stillOverloaded ? metrics.requestedWatts : null,
        },
      };
    });
  }, []);

  const resetBreakerMap = useCallback(() => {
    setState((prev) => ({
      ...prev,
      breakerMap: createInitialBreakerMap(),
    }));
  }, []);

  const setFanDirection = useCallback((fanDirection: FanDirection) => {
    setState((prev) => ({
      ...prev,
      airFlow: { ...prev.airFlow, fanDirection },
    }));
  }, []);

  const toggleWindowOpen = useCallback(() => {
    setState((prev) => ({
      ...prev,
      airFlow: { ...prev.airFlow, windowOpen: !prev.airFlow.windowOpen },
    }));
  }, []);

  const setFanPower = useCallback((fanPower: FanPower) => {
    setState((prev) => ({
      ...prev,
      airFlow: { ...prev.airFlow, fanPower },
    }));
  }, []);

  const resetAirFlow = useCallback(() => {
    setState((prev) => ({
      ...prev,
      airFlow: createInitialAirFlow(),
    }));
  }, []);

  const resetAllModules = useCallback(() => {
    setState((prev) => ({
      activeModule: prev.activeModule,
      traceBench: createInitialTraceBench(),
      breakerMap: createInitialBreakerMap(),
      airFlow: createInitialAirFlow(),
    }));
  }, []);

  return {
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
  };
}
