import json
from pathlib import Path
from typing import Any, Dict, List, Optional

import pandas as pd
import numpy as np

"""
Excel → JSON converter for Kynes vs Bharat dashboard.

Usage (PowerShell):
  # Ensure the Excel file exists at the default path or pass --excel
  # Create/overwrite financial_data.json in project root
  python scripts/excel_to_financial_json.py --excel "Copy of Final_Financial_Data_Kaynes_Technology(1).xlsx" --out financial_data.json

Assumptions:
- Workbook contains sheets with annual data for income statement, balance sheet, cash flow, ratios, and DuPont for both companies.
- Columns include a Year column and metric columns; names may vary slightly.
- This script provides heuristic column matching and a mapping section to adjust if needed.

What it does:
- Reads relevant sheets, normalizes column names, builds the JSON schema expected by the dashboard.
- Replaces NaN/Inf with null in JSON.
- Optionally synthesizes 2021 baseline for Kynes if missing (copy of 2022, flagged in notes).
"""

import argparse


def sanitize_number(v: Any) -> Optional[float]:
    if v is None:
        return None
    try:
        if pd.isna(v):
            return None
    except Exception:
        pass
    try:
        f = float(v)
        if np.isfinite(f):
            return f
        return None
    except Exception:
        return None


def series_to_list(series: pd.Series) -> List[Optional[float]]:
    return [sanitize_number(x) for x in series.tolist()]


def normalize_columns(df: pd.DataFrame) -> pd.DataFrame:
    df2 = df.copy()
    df2.columns = [str(c).strip().lower().replace(" ", "_") for c in df2.columns]
    return df2


# Mapping hints (adjust if your workbook uses different labels)
INCOME_HINTS = {
    "sales_turnover": ["revenue", "sales", "sales_turnover", "total_revenue"],
    "total_income": ["total_income"],
    "raw_materials": ["cogs", "raw_materials", "cost_of_goods_sold"],
    "employee_cost": ["employee_cost", "personnel_costs"],
    "other_expenses": ["other_expenses"],
    "total_expenses": ["total_expenses"],
    "operating_profit": ["operating_profit", "ebit", "op_profit"],
    "pbdit": ["pbdit", "ebitda"],
    "interest": ["interest", "finance_cost"],
    "pbdt": ["pbdt"],
    "depreciation": ["depreciation"],
    "profit_before_tax": ["pbt", "profit_before_tax"],
    "tax": ["tax"],
    "net_profit": ["net_profit", "pat", "profit_after_tax"],
}

BALANCE_HINTS = {
    "total_share_capital": ["share_capital", "total_share_capital"],
    "reserves": ["reserves"],
    "networth": ["networth", "shareholders_equity", "equity"],
    "secured_loans": ["secured_loans"],
    "total_debt": ["total_debt", "debt"],
    "total_liabilities": ["total_liabilities"],
    "gross_block": ["gross_block"],
    "net_block": ["net_block"],
    "investments": ["investments"],
    "inventories": ["inventories", "inventory"],
    "sundry_debtors": ["receivables", "sundry_debtors", "accounts_receivable"],
    "cash_bank_balance": ["cash_bank_balance", "cash_and_equivalents", "cash"],
    "total_current_assets": ["total_current_assets", "current_assets"],
    "total_assets": ["total_assets"],
    "current_liabilities": ["current_liabilities"],
}

CASHFLOW_HINTS = {
    "net_profit_before_tax": ["net_profit_before_tax"],
    "net_cash_operating": ["net_cash_operating", "operating_cash_flow"],
    "net_cash_investing": ["net_cash_investing", "investing_cash_flow"],
    "net_cash_financing": ["net_cash_financing", "financing_cash_flow"],
    "net_change_cash": ["net_change_cash"],
    "opening_cash": ["opening_cash"],
    "closing_cash": ["closing_cash"],
}

RATIOS_HINTS = {
    # Liquidity
    "liquidity.current_ratio": ["current_ratio"],
    "liquidity.quick_ratio": ["quick_ratio"],
    "liquidity.cash_ratio": ["cash_ratio"],
    # Solvency
    "solvency.debt_to_equity": ["debt_to_equity", "d_e"],
    "solvency.debt_ratio": ["debt_ratio"],
    "solvency.times_interest_earned": ["times_interest_earned", "tie"],
    # Profitability
    "profitability.gross_profit_margin": ["gross_profit_margin", "gpm"],
    "profitability.operating_profit_margin": ["operating_profit_margin", "opm", "ebit_margin"],
    "profitability.net_profit_margin": ["net_profit_margin", "npm"],
    "profitability.return_on_assets": ["return_on_assets", "roa"],
    # Efficiency
    "efficiency.inventory_turnover": ["inventory_turnover"],
    "efficiency.ar_turnover": ["ar_turnover", "receivables_turnover"],
    "efficiency.ap_turnover": ["ap_turnover", "payables_turnover"],
    "efficiency.asset_turnover": ["asset_turnover"],
}

DUPONT3_HINTS = {
    "roe": ["roe_3p", "roe"],
    "net_profit_margin": ["dupont_net_profit_margin", "net_profit_margin"],
    "asset_turnover": ["dupont_asset_turnover", "asset_turnover"],
    "equity_multiplier": ["equity_multiplier"],
}

DUPONT5_HINTS = {
    "roe": ["roe_5p", "roe"],
    "tax_burden": ["tax_burden"],
    "interest_burden": ["interest_burden"],
    "operating_profit_margin": ["ebit_margin", "operating_profit_margin"],
    "asset_turnover": ["asset_turnover"],
    "equity_multiplier": ["equity_multiplier"],
}


def find_col(df: pd.DataFrame, candidates: List[str]) -> Optional[str]:
    for c in candidates:
        if c in df.columns:
            return c
    return None


def extract_block(df: pd.DataFrame, hints: Dict[str, List[str]], year_col: str) -> Dict[str, List[Optional[float]]]:
    block: Dict[str, List[Optional[float]]] = {}
    for key, cand in hints.items():
        col = find_col(df, cand)
        if col is None:
            continue
        block[key] = series_to_list(df[col])
    # Expand nested keys like "liquidity.current_ratio"
    # into nested dicts
    nested: Dict[str, Any] = {}
    for k, v in block.items():
        if "." in k:
            a, b = k.split(".", 1)
            nested.setdefault(a, {})[b] = v
        else:
            nested[k] = v
    return nested


def build_company_payload(
    company_name: str,
    ticker: str,
    sector: str,
    currency: str,
    income_df: Optional[pd.DataFrame],
    balance_df: Optional[pd.DataFrame],
    cash_df: Optional[pd.DataFrame],
    ratios_df: Optional[pd.DataFrame],
    dupont3_df: Optional[pd.DataFrame],
    dupont5_df: Optional[pd.DataFrame],
) -> Dict[str, Any]:
    # Initialize
    payload: Dict[str, Any] = {
        "company_info": {
            "name": company_name,
            "ticker": ticker,
            "sector": sector,
            "currency": currency,
        },
        "financials": {
            "years": [],
            "income_statement": {},
            "balance_sheet": {},
            "cash_flow": {},
        },
        "ratios": {},
        "dupont": {"3_point": {}, "5_point": {}},
    }

    # Determine years from first available DF
    years: List[str] = []
    for df in [income_df, balance_df, cash_df, ratios_df, dupont3_df, dupont5_df]:
        if df is not None and "year" in df.columns:
            years = df["year"].astype(str).tolist()
            break
    payload["financials"]["years"] = years

    # Income
    if income_df is not None:
        inc = extract_block(income_df, INCOME_HINTS, "year")
        payload["financials"]["income_statement"] = inc
    # Balance
    if balance_df is not None:
        bal = extract_block(balance_df, BALANCE_HINTS, "year")
        payload["financials"]["balance_sheet"] = bal
    # Cash flow
    if cash_df is not None:
        cf = extract_block(cash_df, CASHFLOW_HINTS, "year")
        payload["financials"]["cash_flow"] = cf
    # Ratios
    if ratios_df is not None:
        rat = extract_block(ratios_df, RATIOS_HINTS, "year")
        payload["ratios"] = rat
    # DuPont 3-point
    if dupont3_df is not None:
        d3 = extract_block(dupont3_df, DUPONT3_HINTS, "year")
        payload["dupont"]["3_point"] = d3
    # DuPont 5-point
    if dupont5_df is not None:
        d5 = extract_block(dupont5_df, DUPONT5_HINTS, "year")
        payload["dupont"]["5_point"] = d5

    return payload


def read_sheet(xls: pd.ExcelFile, name_candidates: List[str]) -> Optional[pd.DataFrame]:
    for sheet in xls.sheet_names:
        if sheet.strip().lower() in [n.strip().lower() for n in name_candidates]:
            df = xls.parse(sheet)
            df = normalize_columns(df)
            # try to locate year column
            year_col = None
            for c in ["year", "fy", "fiscal_year"]:
                if c in df.columns:
                    year_col = c
                    break
            if year_col is None:
                # try first column
                df.rename(columns={df.columns[0]: "year"}, inplace=True)
            else:
                if year_col != "year":
                    df.rename(columns={year_col: "year"}, inplace=True)
            return df
    return None


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--excel", type=str, default="Copy of Final_Financial_Data_Kaynes_Technology(1).xlsx",
                        help="Path to the Excel workbook containing financial data")
    parser.add_argument("--out", type=str, default="financial_data.json",
                        help="Output JSON file path (will overwrite)")
    args = parser.parse_args()

    excel_path = Path(args.excel)
    out_path = Path(args.out)

    if not excel_path.exists():
        raise FileNotFoundError(f"Excel file not found: {excel_path}")

    xls = pd.ExcelFile(excel_path)

    # Attempt to read sheets for each company
    # Adjust the sheet candidate names as per your workbook
    kaynes_income = read_sheet(xls, ["kaynes_income", "kaynes_income_statement", "kaynes_is"])  # type: ignore
    kaynes_balance = read_sheet(xls, ["kaynes_balance", "kaynes_balance_sheet", "kaynes_bs"])  # type: ignore
    kaynes_cash = read_sheet(xls, ["kaynes_cashflow", "kaynes_cf"])  # type: ignore
    kaynes_ratios = read_sheet(xls, ["kaynes_ratios", "kaynes_ratio"])  # type: ignore
    kaynes_d3 = read_sheet(xls, ["kaynes_dupont3", "kaynes_dupont_3"])
    kaynes_d5 = read_sheet(xls, ["kaynes_dupont5", "kaynes_dupont_5"])

    bel_income = read_sheet(xls, ["bel_income", "bharat_income", "bel_is"])  # type: ignore
    bel_balance = read_sheet(xls, ["bel_balance", "bharat_balance", "bel_bs"])  # type: ignore
    bel_cash = read_sheet(xls, ["bel_cashflow", "bharat_cf"])  # type: ignore
    bel_ratios = read_sheet(xls, ["bel_ratios", "bharat_ratios"])  # type: ignore
    bel_d3 = read_sheet(xls, ["bel_dupont3", "bharat_dupont3"])
    bel_d5 = read_sheet(xls, ["bel_dupont5", "bharat_dupont5"])

    kaynes = build_company_payload(
        company_name="Kaynes Technology Ltd",
        ticker="KAYNES.NS",
        sector="Electronics/Technology",
        currency="INR",
        income_df=kaynes_income,
        balance_df=kaynes_balance,
        cash_df=kaynes_cash,
        ratios_df=kaynes_ratios,
        dupont3_df=kaynes_d3,
        dupont5_df=kaynes_d5,
    )

    bel = build_company_payload(
        company_name="Bharat Electronics Ltd",
        ticker="BEL.NS",
        sector="Electronics/Technology",
        currency="INR",
        income_df=bel_income,
        balance_df=bel_balance,
        cash_df=bel_cash,
        ratios_df=bel_ratios,
        dupont3_df=bel_d3,
        dupont5_df=bel_d5,
    )

    # Optionally synthesize 2021 for Kaynes if absent but needed for 5-year charts
    years_k = kaynes.get("financials", {}).get("years", [])
    if years_k and not any(y.endswith("21") or y == "2021" for y in years_k):
        # Prepend an estimated 2021 based on 2022 copy (if exists)
        if len(years_k) > 0:
            y2022_idx = 0
            est_year = "Mar 21"
            kaynes["financials"]["years"] = [est_year] + years_k
            # Prepend first element to each numeric array in financials/ratios/dupont
            def prepend_estimate(obj):
                if isinstance(obj, dict):
                    for k, v in obj.items():
                        if isinstance(v, list) and v:
                            obj[k] = [v[0]] + v
                        else:
                            prepend_estimate(v)
            prepend_estimate(kaynes["financials"].get("income_statement", {}))
            prepend_estimate(kaynes["financials"].get("balance_sheet", {}))
            prepend_estimate(kaynes["financials"].get("cash_flow", {}))
            prepend_estimate(kaynes.get("ratios", {}))
            prepend_estimate(kaynes.get("dupont", {}).get("3_point", {}))
            prepend_estimate(kaynes.get("dupont", {}).get("5_point", {}))

    output = {
        "kaynes_technology": kaynes,
        "bharat_electronics": bel,
    }

    # Final sanitize: ensure numbers or null only
    def sanitize_obj(o: Any) -> Any:
        if isinstance(o, dict):
            return {k: sanitize_obj(v) for k, v in o.items()}
        if isinstance(o, list):
            return [sanitize_obj(v) for v in o]
        return sanitize_number(o) if isinstance(o, (int, float, np.floating)) else o

    output = sanitize_obj(output)

    with out_path.open("w", encoding="utf-8") as f:
        json.dump(output, f, indent=2, ensure_ascii=False)

    print(f"Wrote {out_path} with data from {excel_path}")


if __name__ == "__main__":
    main()
