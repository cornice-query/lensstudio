# RoomLab — Learn the Systems Around You

**RoomLab** is an interactive engineering-learning web workspace for exploring low-voltage DC circuits, household electrical branch loads, and room air circulation from a single unified interface.

## Features

### Overview — Control Center
- Live status telemetry from all three interactive modules.
- Quick launch and state reset actions for every workspace.
- Original SVG system diagrams and persistent client-side state via `localStorage`.

### Module A — TraceBench (Circuit Troubleshooting Coach)
- **Build Mode:** Guided step-by-step wiring of a 5 V DC battery, 220 Ω resistor, indicator LED, and return conductors with clickable target terminals.
- **Trace Mode:** Play/pause current-flow animation, interactive component role inspector, and toggle between **Conventional Current (+ → −)** and **Electron Flow (− → +)**.
- **Fault Hunt:** Three scripted diagnostic cases (open return wire, resistor bypass short, reversed LED polarity) with visual circuit fault cues, root-cause selection, explanation, repair action, and score tracking.

### Module B — BreakerMap (Household Load Explorer)
- Interactive branch breaker panel wired to **Electric Kettle (1500 W)**, **Space Heater (2000 W)**, and **Workstation PC (300 W)**.
- Live total wattage and estimated current using `I = P / V` with an explicitly labelled **230 V** illustrative supply voltage and configurable trip threshold (**15 A** default; 10 A / 12 A / 15 A / 20 A options).
- Animated breaker trip state when the threshold is exceeded, isolating downstream power until **Reset Breaker** is triggered with load within limits.
- Educational model only — does not provide real electrical safety assessment or home wiring certification.

### Module C — AirFlow (Room Circulation Explorer)
- Top-down room schematic featuring a virtual fan, open/closed window, heat-source marker, animated cyan streamlines, and amber low-circulation pockets.
- Working controls for fan power (**Off / Low / Medium / High**), fan direction (**Up / Right / Down / Left**), window state (**Open / Closed**), and **Reset Room**.
- Qualitative airflow visualization driven by deterministic path rules — not a computational fluid dynamics (CFD) simulation.

## Tech Stack
- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- Lucide Icons

## Installation & Launch

```bash
npm install
npm run dev
```

To create and verify a production build:

```bash
npm run build
npm run preview
```
