export type ModuleId = 'overview' | 'tracebench' | 'breakermap' | 'airflow';

export type TraceBenchMode = 'build' | 'trace' | 'fault-hunt';
export type TraceComponentId = 'battery' | 'resistor' | 'led' | 'wire';
export type FlowConvention = 'conventional' | 'electron';
export type FaultScenarioId = 'open-wire' | 'miswired-bypass' | 'reversed-led';

export interface TraceBenchState {
  mode: TraceBenchMode;
  buildStep: number; // 0..4 (4 = all 4 segments wired)
  tracePlaying: boolean;
  flowConvention: FlowConvention;
  selectedComponent: TraceComponentId;
  faultIndex: number; // 0..2
  selectedSuspect: FaultScenarioId | null;
  faultSubmitted: boolean;
  faultCorrected: boolean;
  completedFaults: FaultScenarioId[];
  score: number;
}

export type ApplianceId = 'kettle' | 'heater' | 'pc';

export interface BreakerMapState {
  appliances: Record<ApplianceId, boolean>;
  tripThresholdAmps: number;
  tripped: boolean;
  tripCount: number;
  lastTripWatts: number | null;
}

export type FanDirection = 'left' | 'right' | 'up' | 'down';
export type FanPower = 'off' | 'low' | 'medium' | 'high';

export interface AirFlowState {
  fanDirection: FanDirection;
  windowOpen: boolean;
  fanPower: FanPower;
}

export interface RoomLabState {
  activeModule: ModuleId;
  traceBench: TraceBenchState;
  breakerMap: BreakerMapState;
  airFlow: AirFlowState;
}
