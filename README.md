<p align="center">
  <img src="docs/readme/project-art.webp" alt="Financial ledger with two dials for company comparison" width="220">
</p>

<h1 align="center">Kaynes Technology Financial Dashboard</h1>

<p align="center"><strong>Put Kaynes Technology’s financial performance in context by comparing it with Bharat Electronics.</strong></p>

A standalone browser dashboard for a historical FY 2022–2025 comparison. It reads a bundled dataset and uses interactive charts to compare liquidity, solvency, profitability, and other operating measures. The source workbook accompanies the code for further inspection.

## Explore the comparison

Open the [dashboard](https://kaynes-finance.vercel.app). For a local copy, run `python -m http.server 8000` from the root and visit `http://localhost:8000`. Serve the directory over HTTP so the `fetch` call in [main.js](main.js) can retrieve the [JSON dataset](financial_data.json).

## Check the inputs

Inspect the [source workbook](Copy%20of%20Final_Financial_Data_Kaynes_Technology%281%29.xlsx) and [implementation plan](KYNES_DASHBOARD_TASK_PLAN.md). The plan distinguishes the supplied reporting periods from an optional baseline estimate. The dashboard is a historical analysis based on checked-in inputs.

## Author

**Repository maintainer** [Suraj Kumar](https://github.com/Suraj-creation).
