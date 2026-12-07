import type {
  AirFlowState,
  ApplianceId,
  BreakerMapState,
  FanDirection,
  FanPower,
  FaultScenarioId,
  TraceComponentId,
} from '../types/roomlab';

/* ============================================================================
 * TRACEBENCH — Low-Voltage DC Circuit Educational Model
 * ============================================================================ */

export interface BuildStepDefinition {
  index: number;
  title: string;
  instruction: string;
  targetLabel: string;
  terminalX: number;
  terminalY: number;
  feedback: string;
}

export const TRACE_BUILD_STEPS: BuildStepDefinition[] = [
  {
    index: 0,
    title: 'Feed Positive Rail to Resistor',
    instruction: 'Click the highlighted Resistor Input terminal to wire the 5 V positive rail.',
    targetLabel: 'Resistor Input (+5 V Rail)',
    terminalX: 270,
    terminalY: 88,
    feedback: 'Positive rail connected to the 220 Ω current-limiting resistor.',
  },
  {
    index: 1,
    title: 'Connect Resistor to LED Anode',
    instruction: 'Click the highlighted LED Anode (+) terminal to route limited current into the diode.',
    targetLabel: 'LED Anode (+)',
    terminalX: 560,
    terminalY: 174,
    feedback: 'Resistor output connected to the LED anode (+).',
  },
  {
    index: 2,
    title: 'Route LED Cathode to Return Bus',
    instruction: 'Click the highlighted Return Junction terminal along the bottom rail.',
    targetLabel: 'Return Bus Junction',
    terminalX: 340,
    terminalY: 332,
    feedback: 'LED cathode (−) routed onto the lower return bus.',
  },
  {
    index: 3,
    title: 'Close Loop to Battery Negative',
    instruction: 'Click the highlighted Battery Negative (−) terminal to complete the closed DC loop.',
    targetLabel: 'Battery Negative (−)',
    terminalX: 110,
    terminalY: 272,
    feedback: 'Closed loop established. Current flows (~13.6 mA) and the LED illuminates.',
  },
];

export interface TraceComponentInfo {
  id: TraceComponentId;
  name: string;
  spec: string;
  role: string;
  flowNote: string;
}

export const TRACE_COMPONENT_INFO: Record<TraceComponentId, TraceComponentInfo> = {
  battery: {
    id: 'battery',
    name: '5 V DC Cell',
    spec: '5.0 V regulated bench source',
    role: 'Maintains electrical potential difference between the positive (+) and negative (−) rails to drive charge around a closed loop.',
    flowNote: 'Conventional current exits the (+) terminal; negatively charged electrons leave the (−) terminal.',
  },
  resistor: {
    id: 'resistor',
    name: 'Current-Limiting Resistor',
    spec: '220 Ω · ±5% axial',
    role: 'Drops excess voltage and limits loop current (I ≈ (5.0 − 2.0) / 220 ≈ 13.6 mA) so the LED stays within safe operating limits.',
    flowNote: 'Non-polarized: restricts current equally regardless of which direction charge enters.',
  },
  led: {
    id: 'led',
    name: 'Indicator LED',
    spec: 'Vf ≈ 2.0 V · Polarized diode',
    role: 'Emits light only when forward-biased (anode connected toward +, cathode toward −) in a closed circuit.',
    flowNote: 'In conventional current notation, current enters the anode triangle and exits the cathode bar.',
  },
  wire: {
    id: 'wire',
    name: 'Copper Jumper Conductors',
    spec: 'Low-resistance return & feed leads',
    role: 'Provides a continuous low-impedance path connecting all components into a single closed loop.',
    flowNote: 'Any break along the feed or return conductor opens the circuit and drops current to 0 mA.',
  },
};

export interface FaultScenarioDefinition {
  id: FaultScenarioId;
  title: string;
  symptom: string;
  prompt: string;
  circuitStatus: 'Open Circuit' | 'Over-Current Short' | 'Reverse-Biased Open';
  measuredCurrentLabel: string;
  explanation: string;
  correction: string;
}

export const FAULT_SCENARIOS: FaultScenarioDefinition[] = [
  {
    id: 'open-wire',
    title: 'Case 01 — Dark Indicator on Bench',
    symptom: 'Battery reads 5.0 V, resistor is intact, yet the LED stays completely unlit and current reads 0.0 mA.',
    prompt: 'Inspect the schematic and choose the root fault:',
    circuitStatus: 'Open Circuit',
    measuredCurrentLabel: '0.0 mA (Loop Broken)',
    explanation:
      'There is a physical gap in the lower return conductor between the LED cathode and the battery negative terminal. Without a continuous closed loop, steady DC current cannot flow.',
    correction: 'Restore the return lead from the Return Junction to Battery (−) so the loop closes cleanly.',
  },
  {
    id: 'miswired-bypass',
    title: 'Case 02 — Excessive LED Stress',
    symptom:
      'A jumper lead is clipped across the top rail and the LED flashes bright amber-red before dropping into fault protection.',
    prompt: 'Inspect the top rail wiring and choose the root fault:',
    circuitStatus: 'Over-Current Short',
    measuredCurrentLabel: '> 140 mA (Unregulated)',
    explanation:
      'An incorrect bypass jumper bridges directly across the 220 Ω resistor terminals. Because current takes the near-zero-resistance bypass path, the LED receives almost the full 5.0 V supply.',
    correction: 'Remove the bypass jumper across the resistor so current must flow through the 220 Ω load.',
  },
  {
    id: 'reversed-led',
    title: 'Case 03 — Complete Wire Loop, Zero Light',
    symptom:
      'All four wire segments are firmly connected with no bypasses, yet loop current stays at 0.0 mA and the LED will not light.',
    prompt: 'Inspect component orientation and choose the root fault:',
    circuitStatus: 'Reverse-Biased Open',
    measuredCurrentLabel: '0.0 mA (Diode Blocking)',
    explanation:
      'The LED is installed with reversed polarity: its cathode (−) faces the positive resistor feed and its anode (+) faces the negative return rail. A diode blocks reverse current at 5 V.',
    correction: 'Flip the LED so the anode (+) faces the resistor feed and the cathode (−) faces the battery negative return.',
  },
];

/* ============================================================================
 * BREAKERMAP — Household Electrical Load Educational Model (230 V Illustrative)
 * ============================================================================ */

export const SUPPLY_VOLTAGE_V = 230;
export const DEFAULT_TRIP_THRESHOLD_A = 15;
export const THRESHOLD_OPTIONS_A = [10, 12, 15, 20] as const;

export interface ApplianceSpec {
  id: ApplianceId;
  name: string;
  watts: number;
  category: string;
  description: string;
}

export const APPLIANCE_SPECS: ApplianceSpec[] = [
  {
    id: 'kettle',
    name: 'Electric Kettle',
    watts: 1500,
    category: 'Heating Element',
    description: 'High-draw resistive heating coil (~6.52 A at 230 V).',
  },
  {
    id: 'heater',
    name: 'Space Heater',
    watts: 2000,
    category: 'Thermal Load',
    description: 'Continuous high-wattage resistive load (~8.70 A at 230 V).',
  },
  {
    id: 'pc',
    name: 'Workstation PC',
    watts: 300,
    category: 'Computing Load',
    description: 'Moderate switching power supply load (~1.30 A at 230 V).',
  },
];

export type ConduitStatus = 'idle' | 'normal' | 'approaching' | 'overload' | 'tripped';

export interface BreakerMetrics {
  activeAppliances: ApplianceSpec[];
  requestedWatts: number;
  requestedAmps: number;
  deliveredWatts: number;
  deliveredAmps: number;
  utilizationRatio: number;
  status: ConduitStatus;
  canResetSafely: boolean;
}

export function computeBreakerMetrics(state: BreakerMapState): BreakerMetrics {
  const activeAppliances = APPLIANCE_SPECS.filter((app) => Boolean(state.appliances[app.id]));
  const requestedWatts = activeAppliances.reduce((sum, app) => sum + app.watts, 0);
  const requestedAmps = requestedWatts / SUPPLY_VOLTAGE_V;

  const deliveredWatts = state.tripped ? 0 : requestedWatts;
  const deliveredAmps = state.tripped ? 0 : requestedAmps;
  const threshold =
    Number.isFinite(state.tripThresholdAmps) && state.tripThresholdAmps > 0
      ? state.tripThresholdAmps
      : DEFAULT_TRIP_THRESHOLD_A;
  const utilizationRatio = requestedAmps / threshold;

  let status: ConduitStatus = 'idle';
  if (state.tripped) {
    status = 'tripped';
  } else if (requestedWatts === 0) {
    status = 'idle';
  } else if (requestedAmps > threshold) {
    status = 'overload';
  } else if (utilizationRatio >= 0.72) {
    status = 'approaching';
  } else {
    status = 'normal';
  }

  return {
    activeAppliances,
    requestedWatts,
    requestedAmps,
    deliveredWatts,
    deliveredAmps,
    utilizationRatio,
    status,
    canResetSafely: requestedAmps <= threshold,
  };
}

/* ============================================================================
 * AIRFLOW — Qualitative Room-Circulation Model (Deterministic Path Rules)
 * ============================================================================ */

export interface LowCirculationZone {
  id: string;
  x: number;
  y: number;
  rx: number;
  ry: number;
  label: string;
  reason: string;
}

export interface AirFlowField {
  streamlines: string[];
  intakePaths: string[];
  lowCirculationZones: LowCirculationZone[];
  fanAngleDeg: number;
  circulationScore: 'Stagnant' | 'Localized' | 'Moderate' | 'Strong Cross-Flow';
  summary: string;
}

const DIRECTION_ANGLES: Record<FanDirection, number> = {
  right: 0,
  down: 90,
  left: 180,
  up: -90,
};

const POWER_LABEL: Record<FanPower, string> = {
  off: 'Off',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export function computeAirFlowField(state: AirFlowState): AirFlowField {
  const fanAngleDeg = DIRECTION_ANGLES[state.fanDirection];
  const { fanDirection, windowOpen, fanPower } = state;

  const intakePaths: string[] = windowOpen
    ? [
        'M 615 160 C 570 160, 540 165, 480 175',
        'M 615 200 C 560 200, 520 205, 450 212',
        'M 615 240 C 565 240, 525 246, 470 258',
      ]
    : [];

  if (fanPower === 'off') {
    if (!windowOpen) {
      return {
        streamlines: [],
        intakePaths,
        lowCirculationZones: [
          {
            id: 'dead-north-east',
            x: 470,
            y: 120,
            rx: 82,
            ry: 46,
            label: 'Stagnant Upper Corner',
            reason: 'Fan off and window closed — minimal ambient mixing.',
          },
          {
            id: 'dead-heat-pocket',
            x: 155,
            y: 305,
            rx: 86,
            ry: 48,
            label: 'Warm Pocket Near Heat Source',
            reason: 'Thermal plume remains trapped near the heat marker.',
          },
          {
            id: 'dead-south-east',
            x: 465,
            y: 305,
            rx: 84,
            ry: 46,
            label: 'Low-Flow Lower Zone',
            reason: 'No active air movement across the far side of the room.',
          },
        ],
        fanAngleDeg,
        circulationScore: 'Stagnant',
        summary: 'Fan is off and window is closed. Air remains largely stagnant with warm buildup around the heat source.',
      };
    }

    return {
      streamlines: [
        'M 580 175 C 500 185, 420 195, 330 210',
        'M 580 225 C 495 235, 420 250, 325 275',
      ],
      intakePaths,
      lowCirculationZones: [
        {
          id: 'dead-west-upper',
          x: 135,
          y: 105,
          rx: 72,
          ry: 42,
          label: 'Sheltered Far Wall',
          reason: 'Passive window breeze weakens before reaching the upper-left wall.',
        },
        {
          id: 'dead-heat-corner',
          x: 145,
          y: 315,
          rx: 78,
          ry: 45,
          label: 'Heat-Source Pocket',
          reason: 'Without fan assistance, warm air lingers near the lower-left heat marker.',
        },
      ],
      fanAngleDeg,
      circulationScore: 'Localized',
      summary:
        'Window is open with fan off. Passive intake refreshes the right side of the room while the far-left corners stay low-flow.',
    };
  }

  let streamlines: string[] = [];
  let lowCirculationZones: LowCirculationZone[] = [];

  if (fanDirection === 'right') {
    streamlines = windowOpen
      ? [
          'M 205 155 C 310 135, 420 135, 565 155',
          'M 208 175 C 320 175, 440 178, 575 198',
          'M 205 195 C 325 225, 445 230, 565 245',
          'M 540 275 C 440 330, 290 340, 175 310',
        ]
      : [
          'M 205 155 C 320 120, 480 115, 545 170 C 570 215, 520 285, 410 315',
          'M 208 175 C 340 172, 460 178, 535 215',
          'M 205 195 C 310 230, 410 275, 290 330 C 210 345, 165 320, 155 270',
        ];

    lowCirculationZones = windowOpen
      ? [
          {
            id: 'low-sw-heat',
            x: 120,
            y: 320,
            rx: 64,
            ry: 38,
            label: 'Behind Fan / Heat Corner',
            reason: 'Forward jet aims east toward the open window, leaving mild wake behind the fan.',
          },
        ]
      : [
          {
            id: 'low-se-closed',
            x: 505,
            y: 320,
            rx: 72,
            ry: 42,
            label: 'Closed-Corner Eddy',
            reason: 'With the window closed, recirculating air slows down in the lower-right corner.',
          },
          {
            id: 'low-sw-behind',
            x: 118,
            y: 315,
            rx: 62,
            ry: 38,
            label: 'Heat-Source Wake',
            reason: 'Air behind the eastward fan mixes less directly with the heat marker.',
          },
        ];
  } else if (fanDirection === 'down') {
    streamlines = windowOpen
      ? [
          'M 155 210 C 145 260, 145 300, 185 335 C 280 360, 420 320, 565 245',
          'M 170 212 C 175 275, 225 320, 355 315 C 455 310, 520 275, 575 215',
          'M 185 210 C 235 255, 340 260, 465 225 C 520 210, 555 190, 575 170',
        ]
      : [
          'M 152 210 C 130 275, 138 330, 210 348 C 310 365, 430 330, 470 250',
          'M 170 212 C 175 280, 235 325, 345 315 C 425 305, 455 240, 420 165',
          'M 188 210 C 240 255, 320 255, 370 190',
        ];

    lowCirculationZones = windowOpen
      ? [
          {
            id: 'low-ne-open',
            x: 500,
            y: 95,
            rx: 68,
            ry: 36,
            label: 'Upper-Right Pocket',
            reason: 'Downward sweep cools the heat source and vents toward the window, bypassing the top-right.',
          },
        ]
      : [
          {
            id: 'low-ne-closed',
            x: 505,
            y: 105,
            rx: 82,
            ry: 46,
            label: 'Stagnant Upper-Right',
            reason: 'Downward flow pushes through the heat zone, leaving the opposite upper corner poorly mixed.',
          },
        ];
  } else if (fanDirection === 'left') {
    streamlines = windowOpen
      ? [
          'M 135 160 C 90 155, 68 125, 95 90 C 160 65, 330 75, 490 120',
          'M 135 175 C 85 178, 66 225, 95 290 C 135 345, 290 345, 470 295',
          'M 575 185 C 470 195, 360 205, 260 190',
        ]
      : [
          'M 135 162 C 82 152, 65 112, 105 82 C 185 62, 305 85, 335 145',
          'M 135 185 C 80 195, 68 265, 118 322 C 185 352, 295 335, 320 265',
        ];

    lowCirculationZones = windowOpen
      ? [
          {
            id: 'low-east-mid',
            x: 420,
            y: 280,
            rx: 68,
            ry: 40,
            label: 'Mixed Return Zone',
            reason: 'Leftward wall deflection creates uneven speed near the mid-right floor.',
          },
        ]
      : [
          {
            id: 'low-east-upper',
            x: 495,
            y: 115,
            rx: 78,
            ry: 46,
            label: 'Isolated East Upper Zone',
            reason: 'Fan blows into the west wall; minimal airflow reaches the closed eastern side.',
          },
          {
            id: 'low-east-lower',
            x: 490,
            y: 300,
            rx: 82,
            ry: 48,
            label: 'Isolated East Lower Zone',
            reason: 'Closed window traps the far-east quadrant outside the tight west-wall loop.',
          },
        ];
  } else {
    streamlines = windowOpen
      ? [
          'M 155 140 C 140 90, 175 64, 285 68 C 410 72, 515 105, 570 155',
          'M 172 138 C 195 85, 275 80, 385 95 C 475 108, 535 145, 575 190',
          'M 570 230 C 480 260, 395 275, 315 260',
        ]
      : [
          'M 152 140 C 132 88, 175 62, 275 68 C 375 74, 435 110, 415 175',
          'M 175 140 C 205 90, 295 82, 345 135 C 375 170, 330 215, 245 205',
        ];

    lowCirculationZones = [
      {
        id: 'low-heat-south',
        x: 155,
        y: 315,
        rx: windowOpen ? 76 : 92,
        ry: windowOpen ? 44 : 52,
        label: 'Heat-Source Dead Zone',
        reason: 'Upward airflow draws away from the lower-left heat marker, leaving thermal buildup below.',
      },
      ...(windowOpen
        ? []
        : [
            {
              id: 'low-se-up-closed',
              x: 490,
              y: 305,
              rx: 80,
              ry: 45,
              label: 'Lower-Right Low Flow',
              reason: 'Closed window keeps circulation concentrated in the upper half of the room.',
            },
          ]),
    ];
  }

  let circulationScore: AirFlowField['circulationScore'] = 'Moderate';
  if (fanPower === 'high' && windowOpen && (fanDirection === 'right' || fanDirection === 'down')) {
    circulationScore = 'Strong Cross-Flow';
  } else if (fanPower === 'low' && !windowOpen) {
    circulationScore = 'Localized';
  } else if (windowOpen && (fanPower === 'medium' || fanPower === 'high')) {
    circulationScore = 'Strong Cross-Flow';
  }

  const summary = `Fan on ${POWER_LABEL[fanPower]} pointing ${fanDirection}; window ${
    windowOpen ? 'open (cross-ventilation active)' : 'closed (internal recirculation only)'
  }. ${
    lowCirculationZones.length === 1
      ? '1 low-circulation pocket highlighted in amber.'
      : `${lowCirculationZones.length} low-circulation pockets highlighted in amber.`
  }`;

  return {
    streamlines,
    intakePaths,
    lowCirculationZones,
    fanAngleDeg,
    circulationScore,
    summary,
  };
}
