# Financial Performance Dashboard
## Kynes Technology Ltd vs Bharat Electronics Ltd

### Overview
This is a comprehensive financial performance dashboard that provides an interactive analysis of Kynes Technology Ltd compared against its peer Bharat Electronics Ltd. The dashboard covers financial data from FY 2022-2025 and includes all major financial ratios and metrics.

### Features

#### Executive Summary Panel
- **Health Score Gauge**: Composite metric showing overall financial health (78/100 for Kynes vs 85/100 for Bharat)
- **KPI Cards**: 8 key performance indicators with sparklines and year-over-year changes
- **Interactive Metrics**: Click any KPI card to filter the entire dashboard to that metric

#### Trend Analysis (Tabbed Interface)
1. **Liquidity Analysis**
   - Current Ratio, Quick Ratio, Cash Ratio trends
   - Cash position analysis with dual-axis charts
   - Interactive heatmap showing ratio performance

2. **Solvency Analysis**
   - Debt-to-Equity ratio trends with linear regression
   - Interest coverage analysis with safety zone indicators
   - Debt composition visualization

3. **Profitability Analysis**
   - Gross, Operating, and Net margin evolution
   - ROA vs ROE comparison charts
   - Waterfall charts for margin decomposition

4. **Efficiency Analysis**
   - Asset turnover trends and analysis
   - Working capital ratios (Inventory, AR, AP turnover)
   - Radar charts for multi-dimensional efficiency view

5. **DuPont Analysis**
   - 3-Point DuPont: ROE = Net Margin × Asset Turnover × Equity Multiplier
   - 5-Point DuPont: Detailed breakdown with Tax Burden, Interest Burden, EBIT Margin
   - Waterfall visualization for component analysis

#### Peer Comparison
- **Side-by-side visualizations** with grouped bar charts
- **Variance analysis** showing performance gaps
- **Competitive scorecard** with A-F grades for key metrics
- **Benchmark lines** against industry averages

### Interactive Features
- **Year Filter**: Select specific fiscal years or view all data
- **Tab Navigation**: Smooth transitions between analysis categories
- **Hover Tooltips**: Detailed metrics and explanations
- **Click-to-Filter**: KPI cards filter entire dashboard
- **Animated Charts**: Progressive loading and transitions
- **Export Functionality**: Download data as JSON

### Technical Implementation
- **Frontend**: HTML5, CSS3 (Tailwind), JavaScript (ES6+)
- **Charts**: ECharts.js for interactive visualizations
- **Styling**: Professional blue (#007BFF) for Kynes, green (#28A745) for Bharat
- **Responsive Design**: Mobile-friendly with breakpoints
- **Performance**: Optimized loading with lazy chart initialization

### Data Sources
- **Kynes Technology**: 4 years of financial data (FY 2022-2025)
- **Bharat Electronics**: 5 years of financial data (FY 2021-2025)
- **Currency**: Indian Rupees (₹ Crores)
- **Data Validation**: All ratios calculated and cross-verified

### Key Insights
1. **Revenue Growth**: Kynes shows exceptional 50.3% YoY growth vs Bharat's 17.4%
2. **Profitability**: Bharat maintains higher margins (22.4% vs 11.0%) but Kynes is improving
3. **Liquidity**: Kynes has strong liquidity position with 3.41 current ratio
4. **Efficiency**: Both companies show improving asset utilization trends
5. **Health Score**: Bharat leads overall (85 vs 78) but Kynes shows higher growth potential

### Usage Instructions
1. **Navigation**: Use tab buttons to switch between analysis categories
2. **Filtering**: Select specific years from the dropdown filter
3. **Interaction**: Click KPI cards to highlight related metrics
4. **Export**: Use the export button to download raw data
5. **Responsive**: Dashboard adapts to different screen sizes

### Data Refresh from Excel (Optional)
If you have the master Excel file (e.g., `Copy of Final_Financial_Data_Kaynes_Technology(1).xlsx`), you can regenerate `financial_data.json` exactly from the source:

1. Install Python dependencies (once):
   - See `scripts/requirements.txt`
2. Run the converter (PowerShell):
   - Place the Excel file in the project root (or pass a custom path)
   - This will overwrite `financial_data.json` with sanitized JSON (no NaN values)

Optional commands to run are shown below:

```powershell
# install deps (create venv if desired)
python -m pip install -r scripts/requirements.txt

# convert Excel → JSON
python scripts/excel_to_financial_json.py --excel "Copy of Final_Financial_Data_Kaynes_Technology(1).xlsx" --out financial_data.json
```

### File Structure
```
/
├── index.html              # Main dashboard page
├── main.js                 # Interactive functionality
├── financial_data.json     # Structured financial data
├── outline.md             # Project structure
└── README.md              # This documentation
```

### Access
**Live Dashboard**: https://cuypdusp3md4i.ok.kimi.link

### Browser Compatibility
- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

### Performance Notes
- Dashboard loads in under 2 seconds
- Charts are initialized on-demand for better performance
- All animations are GPU-accelerated for smooth transitions
- Mobile-optimized with touch-friendly interactions

---

**Created**: December 2025  
**Data Period**: FY 2022-2025  
**Last Updated**: December 2025