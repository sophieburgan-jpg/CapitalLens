# CapitalLens – Basel 3.1 Capital Ratio & RWA Impact Calculator

CapitalLens is an educational web app for banking students and junior analysts. It shows how changes in
risk-weighted assets (RWA), including the UK Basel 3.1 output floor, affect a bank's CET1 ratio, its CET1
requirement and its remaining headroom, and explains every result in plain English.

> **Educational tool only.** CapitalLens uses a simplified model of the PRA's Basel 3.1 rules. Its results are not
> financial, investment, regulatory or professional advice.

## Features

- **CET1 ratio and requirement.** Enter CET1 capital, modelled RWA (credit, market and operational risk) and
  standardised RWA, plus Pillar 2A, the UK countercyclical buffer and a systemic buffer. Pillar 1 (4.5%) and the
  capital conservation buffer (2.5%) are fixed.
- **Output floor with the UK phase-in.** 60% (2027), 65% (2028), 70% (2029) and 72.5% (2030), showing whether the
  floor binds and how much RWA it adds.
- **Headroom, scenarios and interpretation.**
  - Headroom in percentage points, surplus CET1 (£bn) and extra RWA capacity (£bn and %).
  - An RWA scenario from −50% to +100%, applied either to all RWA or to modelled RWA only.
  - A traffic-light status, a chart of the requirement layers and headroom, a modelled-vs-floor chart, eight
    numbered calculation steps and a plain-English summary.
- **Learning mode.** A header switch that shows 💡 explanation panels next to every input step and result.
- **Basel 3.1 guide.** What Basel 3.1 changes, the output floor, the capital stack, the formulas worked through for
  an example bank, a searchable glossary, sources and limitations.
- **Shareable links.** "Copy link" on the Results page creates a link that reopens the same inputs.
- **Disclaimer.** Shown each time the site is opened in a new tab or window.

The app has four pages (Home, Calculator, Results, Basel 3.1 guide) and runs entirely in the browser. Inputs and the
Learning mode setting are saved in the browser's `localStorage`; nothing is sent to a server.

## Methodology

All amounts are in £bn. Every value is calculated unrounded; rounding happens only for display.

| Step | Formula |
|---|---|
| 1. Modelled RWA | M = credit + market + operational |
| 2. Scenario | M′ = M × (1 + s); standardised S′ = S × (1 + s) for "All RWA", or S′ = S for "Modelled RWA only" |
| 3. Output floor | F = floor % for the year × S′ |
| 4. Floored RWA | R = max(M′, F) |
| 5. CET1 ratio | CET1 ÷ R |
| 6. CET1 requirement (MDA threshold) | 4.5% + 56.25% × Pillar 2A + 2.5% + CCyB + systemic buffer |
| 7. Headroom | ratio − requirement (pp); CET1 − requirement × R (£bn); CET1 ÷ requirement − R (extra RWA capacity, £bn) |
| 8. Status | below 0pp: Below requirement; 0 to under 2pp: Close to requirement; 2pp or more: Above requirement |

Notes:
- The floor "binds" when F is more than M′ by more than a small tolerance (10⁻⁹). Exactly equal means it is reached
  but adds nothing.
- Floor amounts are calculated as percent × amount ÷ 100, so exact values stay exact. In JavaScript,
  0.7 × 100 = 70.00000000000001.
- Headroom of exactly 0 counts as meeting the requirement ("Close to requirement").
- The requirement is shown to up to 3 decimal places (10.125%), so that displayed headroom matches the displayed
  ratio minus the displayed requirement.

### Reference case

CET1 £10bn; credit RWA £55bn, market £5bn, operational £10bn; standardised RWA £100bn; Pillar 2A 2%; CCyB 2%;
systemic buffer 0%; 2030; no scenario.

| Result | Value |
|---|---|
| Floored RWA | £72.5bn (floor binds, +£2.5bn) |
| CET1 ratio | 13.79% |
| CET1 requirement | 10.125% |
| Headroom | 3.67pp |
| Surplus CET1 | £2.66bn |
| Extra RWA capacity | £26.3bn (+36%) |
| Status | Above requirement |

### Main assumptions and limitations

- Only the CET1 requirement is modelled (no Tier 1, total capital, leverage ratio or MREL).
- Pillar 2A is met with exactly 56.25% CET1.
- The CCyB is a single UK rate. The systemic buffer is one input. The PRA buffer and management buffers are excluded.
- Any output floor adjustment for provisions is assumed to be zero.
- The scenario changes RWA only; CET1 stays fixed.
- The 2pp "Close to requirement" band is a teaching convention, not a regulatory rule.

The full list is in [`src/content/limitations.ts`](src/content/limitations.ts) and is shown in the guide.

## Tech stack

React 18, TypeScript (strict), Vite, Tailwind CSS, Recharts and React Router (hash routing), tested with Vitest and
React Testing Library.

```
src/
  domain/      pure calculation logic, no React: calculate, validate, format, steps, interpret, chartData, urlState
  content/     guide content: glossary (with search), sources, limitations
  state/       CalculatorContext (shared inputs, Learning mode, shared-link status) and storage helpers
  components/  Layout, DisclaimerModal, NumberField, ScenarioControl, LayerChart, FloorChart, StepList, LearnPanel, …
  pages/       Home, Calculator, Results (loaded separately, with the chart library), Guide
```

All the finance logic is in `src/domain/` and is unit-tested on its own. Results are always derived from the inputs
and never stored, so the Calculator and Results pages cannot disagree.

## Running locally

You need Node.js 20 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:5173/.

On Windows, if PowerShell says "running scripts is disabled on this system", use `npm.cmd` instead of `npm`, for
example `npm.cmd run dev`.

## Testing

```bash
npm test
```

This runs 79 tests:

- **Calculation:** the reference case and every edge case, including the floor exactly equal to modelled RWA,
  standardised RWA below modelled RWA, zero RWA, headroom exactly zero, both scenario modes and a ratio below the
  minimum.
- **Supporting logic:** validation, formatting and rounding, the numbered steps, the interpretation text, chart data,
  saved inputs, shareable links and glossary search.
- **App behaviour:** the disclaimer, the results, shared links, the calculator, Learning mode and the guide.

`npm run typecheck` runs the TypeScript compiler.

## Deploying to GitHub Pages

1. Create a GitHub repository named `CapitalLens` and push this project to its `main` branch. If you use a different
   name, change `base` in [`vite.config.ts`](vite.config.ts) to match.
2. In the repository, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Every push to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which installs, tests,
   builds and deploys the app. Failing tests stop the deployment.

The site will be at `https://<your-username>.github.io/CapitalLens/`. Hash routing (`#/results`) means pages can be
refreshed and shared without GitHub Pages returning a 404.

## Sources

Checked on 7 December 2026. Rules and buffer rates change, so check the latest versions.

- [PRA Rulebook: CRR Firms: (CRR) Instrument 2026 (PS1/26, Appendix 1)](https://www.bankofengland.co.uk/-/media/boe/files/prudential-regulation/policy-statement/2026/january/ps126app1.pdf) – Prudential Regulation Authority, 20 January 2026 (source of the output floor phase-in)
- [Implementation of Basel 3.1: Final rules (PS1/26)](https://www.bankofengland.co.uk/prudential-regulation/publication/2026/january/implementation-of-the-basel-3-1-final-rules-policy-statement) – Bank of England, January 2026
- [The PRA announces a delay to the implementation of Basel 3.1](https://www.bankofengland.co.uk/news/2025/january/the-pra-announces-a-delay-to-the-implementation-of-basel-3-1) – Bank of England, January 2025
- [PRA publishes second policy statement on Basel 3.1 (PS9/24)](https://www.bankofengland.co.uk/news/2024/september/pra-publishes-second-policy-statement-on-basel-3-1) – Bank of England, September 2024
- [PRA publishes the first of two policy statements on Basel 3.1 (PS17/23)](https://www.bankofengland.co.uk/news/2023/december/pra-publishes-first-of-two-policy-statements-for-basel-3-1-standards-implementation) – Bank of England, December 2023
- [Implementation of the Basel 3.1 standards (CP16/22)](https://www.bankofengland.co.uk/prudential-regulation/publication/2022/november/implementation-of-the-basel-3-1-standards) – Bank of England, November 2022
- [Financial Policy Committee Record, November 2026](https://www.bankofengland.co.uk/financial-policy-committee-record/2026/november-2026) – Bank of England
- [Basel III: Finalising post-crisis reforms](https://www.bis.org/bcbs/publ/d424.htm) – Basel Committee on Banking Supervision, December 2017

The year-by-year output floor percentages (60%, 65%, 70%, 72.5%) follow the PRA Rulebook instrument in PS1/26 Appendix 1.

## Out of scope

Tier 1 and total capital ratios, the leverage ratio, presets for named banks, calculating RWA from individual
exposures, CSV/PDF export, quizzes, user accounts and non-UK rules.
