# Kynes vs Bharat Financial Dashboard — Implementation Task Plan

## Summary
Design, build, and deploy a highly interactive, accessible, and responsive single-page financial dashboard that analyzes Kynes Technology Ltd against Bharat Electronics Ltd across FY 2022–2025, with a 5-year trend view (including a clearly-labeled 2021 baseline/estimate). Use the provided data and calculated ratios to deliver executive KPIs, trend analysis by ratio categories, DuPont, and peer comparison, with drilldowns, exports, and light forecasting.

This repo already contains a working SPA prototype using HTML + TailwindCSS + ECharts with a live URL. This plan refines requirements, maps data to visuals, closes gaps (e.g., 2021 placeholder, accessibility, export options), and outlines a production-ready path.

## Tech Stack Decision
- Primary: HTML5 + TailwindCSS + JavaScript (ES6) + ECharts
  - Rationale: Already integrated; ECharts supports Sankey, Radar, Heatmap, Waterfall, Gauge; great performance and responsiveness.
- Optional alternatives (if requested):
  - Plotly Dash/Streamlit (Python) for server-side analytics or ML overlays.
  - Tableau/Power BI for enterprise governance and sharing.

Assumption: Proceed with the current lightweight web stack to deliver immediately; consider Python/BI variants as follow-ons.

## Data Mapping and Handling
- Source: `financial_data.json` (plus in-app fallback data in `main.js`).
- Entities: `kaynes_technology` and `bharat_electronics` with `company_info`, `financials` (income, balance, cash flow), `ratios`, and `dupont`.
- Known issues to address:
  1) JSON contains `NaN` values, which aren’t valid JSON; fetch/parse may fail and force fallback. Action: replace `NaN` with `null` and handle gracefully in charts (skip/mask with “n/a”).
  2) In code, ROE/3-point DuPont is accessed under `financialData.kaynes_technology.ratios.dupont`; in JSON, `dupont` is a sibling to `ratios` (top-level under the company). Action: reference `financialData.kaynes_technology.dupont`.
  3) 2021 placeholder for Kynes missing. Action: synthesize a 2021 row (copy 2022 or neutral proxy) and label as “Estimated” for 5-year charts.
- Metadata: Tickers KAYNES.NS, BEL.NS; Sector Electronics/Technology; Currency INR; annual data (FY end ~ Mar 31).

## Visual Design and Layout
- SPA: Global header → Executive Summary (hero) → Trend Analysis (tabs: Liquidity, Solvency, Profitability, Efficiency, DuPont) → Peer Comparison → Footer.
- Color scheme:
  - Kynes: #007BFF (primary blue)
  - Bharat: #28A745 (secondary green)
  - Neutrals: grays; red (#DC3545) for declines; gold (#FFC107) for improvements.
- Accessibility:
  - Color-blind friendly palettes; maintain WCAG AA contrast.
  - Alt text/aria-labels on charts and controls; focus outlines and logical tab order.
  - Respect reduced-motion; limit flashing; keyboard operable components.

## Interactivity & Features
- Global controls: Year selector (single or range); search/filter for ratios; export (CSV/PNG/PDF); quick metric lookup.
- Executive Summary (Top hero):
  - 8–10 KPI cards with sparklines; click-to-filter cascades to charts.
  - Composite Health Score gauge (0–100) with YoY delta arrows.
- Trend Tabs (Liquidity/Solvency/Profitability/Efficiency/DuPont):
  - 5-year multiseries line/area (2021–2025) with Kynes 2021 labeled “Estimated”.
  - Sub-viz per tab:
    - Liquidity: dual-axis line (ratios vs absolute cash levels); heatmap across years; simple regression forecast to 2026.
    - Solvency: D/E trend; Times Interest Earned with safe zone; Sankey of debt composition flows (short ↔ long) over years.
    - Profitability: Gross/Operating/Net margins; ROA vs ROE; Waterfall decomposing Net Margin.
    - Efficiency: Inventory/AR/AP/Asset Turnover; Radar per-year spider with year-rotation animation.
    - DuPont: 3-Point (Margin × Turnover × EM) and 5-Point (Tax × Interest × EBIT × Turnover × EM) stacked/waterfall with contribution labels.
  - Interactions: Year slider scrubs/animates; hover tooltips with exact values and % change; cross-filter across charts; animated transitions.
- Peer Comparison:
  - Grouped column comparisons with benchmark line; variance lollipop (Kynes–Bharat); scatter matrix (x: Kynes, y: Bharat, bubble: year, quadrant color coding).
  - Competitive scorecard with A–F grading heuristic and icons.
- Drilldowns: Click any ratio → modal with underlying financials (tables with filters) and pointers to statements.
- Exports: CSV via structured assembly; PNG via ECharts save; PDF via jsPDF + html2canvas for KPI grid/executive summary report.
- Forecasts: Simple linear regression overlays to 2026; lighter styling; legend “Forecast”.
- Narrative layer: Auto-generated text below charts (templated rules to start; upgradable to simple NLP summarization).
- Analytics: Track tab/chart interactions (pluggable; optional).

## Chart Type Mapping (ECharts)
- Line/Area: Trends (revenue, ratios, turnovers).
- Heatmap: Ratio category × years matrix.
- Bar/Column: ROA/ROE; YoY deltas; composition.
- Waterfall: Margin/5-point DuPont decomposition.
- Radar: Efficiency multi-ratio per year.
- Sankey: Debt composition flows across years.
- Lollipop (custom scatter+line): Kynes–Bharat variance per ratio.
- Gauge: Health score.

## Data Contract
- Inputs
  - Years: ordered labels (include 2021 for 5-year charts).
  - Financial statements: numeric arrays aligned by years (null allowed for missing).
  - Ratios: numeric arrays aligned by years; optional industry benchmarks.
- Outputs
  - Interactive charts; tooltips with value, YoY %, benchmark delta.
  - Exports: JSON/CSV dataset; chart PNG; optional PDF summary.
- Error handling
  - Nulls/invalids → skip point; show “n/a”; keep axes stable.
  - Non-parsable JSON → use fallback data; show non-blocking alert banner.

## Performance Targets
- < 2s initial render; lazy-init charts on tab reveal; reuse chart instances.
- Debounced resize; minimal DOM churn; GPU-friendly animations.

## Implementation Phases
1) Baseline hardening (Day 0–0.5)
   - Sanitize `financial_data.json` (`NaN` → `null`).
   - Fix code references to `dupont` (use top-level `dupont`).
   - Add Kynes 2021 synthetic baseline and label “Estimated”.
   - Add aria labels, alt text, focus styles; verify contrast.
2) Trend & peer completeness (Day 0.5–1.5)
   - Implement Liquidity heatmap, Solvency Sankey, Profitability Waterfall, Efficiency Radar.
   - Year slider + cross-filtering glue; add static industry average dotted lines.
3) DuPont deep dive (Day 1.5–2)
   - 3- and 5-point charts side-by-side for both companies with contribution labels.
4) Drilldowns & exports (Day 2–2.5)
   - Modal financial tables; CSV export; ECharts PNG; PDF summary via jsPDF.
5) Forecasts & narrative (Day 2.5–3)
   - Linear regression overlays to 2026 with “Forecast” legend; templated insight text.
6) Polish & deploy (Day 3)
   - Accessibility checks; mobile tuning; optional analytics; deploy to GitHub Pages/Netlify.

## Acceptance Criteria
- Executive Summary
  - 8+ KPI cards with sparklines; click-to-filter cascades.
  - Health score gauge animates; YoY delta arrows present.
- Trends (5 tabs)
  - Each tab: primary trend + ≥1 sub-viz as specified.
  - Year slider animates; cross-highlighting across charts.
  - 2021 baseline present and clearly labeled for 5-year views.
- DuPont
  - 3- and 5-point charts correct for both companies; readable contribution labels.
- Peer Comparison
  - Grouped bars + variance lollipop + benchmark line + scorecard.
- Exports
  - CSV data; PNG images from any chart; PDF executive summary.
- Accessibility
  - Keyboard navigation; alt/aria; color contrast AA; reduced motion supported.
- Performance
  - < 2s TTI; responsive resize; smooth animations.

## Quality Gates (current repo)
- Build: PASS (static site)
- Lint/Typecheck: N/A (vanilla JS)
- Tests: N/A now; consider visual regression later

## Deployment Plan
- Option A: GitHub Pages — enable Pages for root; verify relative paths; mobile verification.
- Option B: Netlify/Vercel — drag-and-drop or CI; cache headers; basic analytics.
- Deliverables: Live URL; source code (this repo); screenshots in README; brief user guide PDF.

## Risks & Mitigations
- Data validity (NaN) → sanitize JSON and guard in charts.
- Visual clutter → progressive disclosure via tabs/modals; whitespace; clear legends.
- Forecast overreach → lighter style and clear labeling as forecast.

## Immediate Action Items (next commits)
- Sanitize `financial_data.json` (`NaN`→`null`).
- Fix `dupont` reference path in `main.js`.
- Add accessibility attributes and keyboard handlers.
- Implement chart toolbox exports (PNG) and CSV exporter.
- Add year slider and cross-filtering logic.
- Add Kynes 2021 estimated baseline and label.

## Notes
- Tickers: KAYNES.NS (Kynes), BEL.NS (Bharat Electronics)
- Sector: Electronics/Technology; Currency: INR
- FY end assumed Mar 31; annual aggregation
- Explicitly label assumptions in UI tooltips/legend where applicable.
