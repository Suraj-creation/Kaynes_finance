// Financial Dashboard JavaScript
// Main functionality for Kynes Technology vs Bharat Electronics analysis

// Global data storage
let financialData = {};
let currentTab = 'liquidity';
let selectedYear = 'all';

// Color scheme
const colors = {
    kaynes: '#007BFF',
    bharat: '#28A745',
    industry: '#6C757D',
    positive: '#28A745',
    negative: '#DC3545',
    neutral: '#FFC107'
};

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize listeners first; charts will initialize after data loads
    initializeEventListeners();
    loadFinancialData();
});

// Load financial data
async function loadFinancialData() {
    try {
        const response = await fetch('financial_data.json');
        financialData = await response.json();
        console.log('Financial data loaded successfully');
        // Initialize charts and UI now that data is ready
        initializeCharts();
        animateHealthScore();
        createSparklines();
    } catch (error) {
        console.error('Error loading financial data:', error);
        // Use fallback data
        financialData = getFallbackData();
        // Initialize charts and UI with fallback
        initializeCharts();
        animateHealthScore();
        createSparklines();
    }
}

// Fallback data in case JSON file is not available
function getFallbackData() {
    return {
        "kaynes_technology": {
            "company_info": {
                "name": "Kaynes Technology Ltd",
                "ticker": "KAYNES.NS",
                "sector": "Electronics/Technology",
                "currency": "INR"
            },
            "financials": {
                "years": ["Mar 22", "Mar 23", "Mar 24", "Mar 25"],
                "income_statement": {
                    "sales_turnover": [671.39, 1086.56, 1273.94, 1915.44],
                    "net_profit": [40.99, 94.76, 126.1, 209.91]
                },
                "balance_sheet": {
                    "total_share_capital": [46.16, 58.14, 63.92, 64.08],
                    "networth": [202.41, 958.38, 2428.78, 2642.59],
                    "total_assets": [367.99, 1086.11, 2692.89, 3256.53],
                    "current_liabilities": [235.73, 308.09, 268.53, 623.83]
                }
            },
            "ratios": {
                "liquidity": {
                    "current_ratio": [1.803462, 3.573599, 7.873012, 3.407643],
                    "quick_ratio": [0.884868, 2.269986, 6.112986, 2.420419],
                    "cash_ratio": [0.095363, 1.568081, 6.291997, 2.094465]
                },
                "solvency": {
                    "debt_to_equity": [0.818043, 0.133277, 0.108742, 0.232325]
                },
                "profitability": {
                    "net_profit_margin": [0.061052, 0.087211, 0.098984, 0.109588],
                    "return_on_assets": [1.84712, 1.073206, 0.504885, 0.629646]
                }
            }
        },
        "bharat_electronics": {
            "company_info": {
                "name": "Bharat Electronics Ltd",
                "ticker": "BEL.NS",
                "sector": "Electronics/Technology",
                "currency": "INR"
            },
            "financials": {
                "years": ["Mar 21", "Mar 22", "Mar 23", "Mar 24", "Mar 25"],
                "income_statement": {
                    "sales_turnover": [14063.83, 15313.76, 17646.2, 20169.39, 23658.01],
                    "net_profit": [1856.48, 2247.09, 3005.3, 4020.04, 5292.02]
                },
                "balance_sheet": {
                    "total_share_capital": [243.66, 243.66, 730.98, 730.98, 730.98],
                    "total_assets": [9713.16, 11271.13, 13358.12, 15104.19, 18467.54]
                }
            },
            "ratios": {
                "profitability": {
                    "net_profit_margin": [0.14686, 0.153387, 0.170386, 0.199312, 0.223529],
                    "return_on_assets": [1.32489, 1.320425, 1.355005, 1.335983, 1.281188]
                }
            }
        }
    };
}

// Initialize event listeners
function initializeEventListeners() {
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const tab = this.dataset.tab;
            switchTab(tab);
        });
    });

    // Year filter
    document.getElementById('yearFilter').addEventListener('change', function() {
        selectedYear = this.value;
        updateAllCharts();
    });

    // Export button
    document.getElementById('exportBtn').addEventListener('click', function() {
        exportDashboard();
    });
}

// Tab switching functionality
function switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('tab-active');
        btn.classList.add('tab-inactive');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.remove('tab-inactive');
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('tab-active');

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.add('hidden');
    });
    document.getElementById(tabName).classList.remove('hidden');

    currentTab = tabName;
    
    // Initialize charts for the active tab
    setTimeout(() => {
        initializeTabCharts(tabName);
    }, 100);
}

// Initialize all charts
function initializeCharts() {
    // Initialize liquidity charts (default tab)
    initializeLiquidityCharts();
    initializePeerComparisonCharts();
    createCompetitiveScorecard();
}

// Initialize tab-specific charts
function initializeTabCharts(tabName) {
    switch(tabName) {
        case 'liquidity':
            initializeLiquidityCharts();
            break;
        case 'solvency':
            initializeSolvencyCharts();
            break;
        case 'profitability':
            initializeProfitabilityCharts();
            break;
        case 'efficiency':
            initializeEfficiencyCharts();
            break;
        case 'dupont':
            initializeDupontCharts();
            break;
    }
}

// Liquidity charts
function initializeLiquidityCharts() {
    // Liquidity ratios trend chart
    const liquidityChart = echarts.init(document.getElementById('liquidityChart'));
    const years = financialData.kaynes_technology.financials.years;
    
    liquidityChart.setOption({
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'cross'
            }
        },
        legend: {
            data: ['Current Ratio', 'Quick Ratio', 'Cash Ratio']
        },
        xAxis: {
            type: 'category',
            data: years
        },
        yAxis: {
            type: 'value',
            name: 'Ratio'
        },
        series: [
            {
                name: 'Current Ratio',
                type: 'line',
                data: financialData.kaynes_technology.ratios.liquidity.current_ratio,
                smooth: true,
                itemStyle: { color: colors.kaynes },
                areaStyle: { opacity: 0.1 }
            },
            {
                name: 'Quick Ratio',
                type: 'line',
                data: financialData.kaynes_technology.ratios.liquidity.quick_ratio,
                smooth: true,
                itemStyle: { color: colors.positive },
                areaStyle: { opacity: 0.1 }
            },
            {
                name: 'Cash Ratio',
                type: 'line',
                data: financialData.kaynes_technology.ratios.liquidity.cash_ratio,
                smooth: true,
                itemStyle: { color: colors.neutral },
                areaStyle: { opacity: 0.1 }
            }
        ]
    });

    // Cash analysis chart
    const cashChart = echarts.init(document.getElementById('cashAnalysisChart'));
    cashChart.setOption({
        tooltip: {
            trigger: 'axis'
        },
        legend: {
            data: ['Cash & Bank Balance', 'Current Liabilities']
        },
        xAxis: {
            type: 'category',
            data: years
        },
        yAxis: {
            type: 'value',
            name: '₹ Crores'
        },
        series: [
            {
                name: 'Cash & Bank Balance',
                type: 'bar',
                data: financialData.kaynes_technology.financials.balance_sheet.cash_bank_balance,
                itemStyle: { color: colors.kaynes }
            },
            {
                name: 'Current Liabilities',
                type: 'bar',
                data: financialData.kaynes_technology.financials.balance_sheet.current_liabilities,
                itemStyle: { color: colors.negative }
            }
        ]
    });

    // Liquidity heatmap
    const heatmapChart = echarts.init(document.getElementById('liquidityHeatmap'));
    const heatmapData = [];
    const ratios = ['Current Ratio', 'Quick Ratio', 'Cash Ratio'];
    
    financialData.kaynes_technology.ratios.liquidity.current_ratio.forEach((value, yearIndex) => {
        heatmapData.push([yearIndex, 0, value]);
    });
    financialData.kaynes_technology.ratios.liquidity.quick_ratio.forEach((value, yearIndex) => {
        heatmapData.push([yearIndex, 1, value]);
    });
    financialData.kaynes_technology.ratios.liquidity.cash_ratio.forEach((value, yearIndex) => {
        heatmapData.push([yearIndex, 2, value]);
    });

    heatmapChart.setOption({
        tooltip: {
            position: 'top'
        },
        grid: {
            height: '50%',
            top: '10%'
        },
        xAxis: {
            type: 'category',
            data: years,
            splitArea: {
                show: true
            }
        },
        yAxis: {
            type: 'category',
            data: ratios,
            splitArea: {
                show: true
            }
        },
        visualMap: {
            min: 0,
            max: 8,
            calculable: true,
            orient: 'horizontal',
            left: 'center',
            bottom: '15%',
            inRange: {
                color: ['#e8f4fd', '#007BFF']
            }
        },
        series: [{
            name: 'Liquidity Ratios',
            type: 'heatmap',
            data: heatmapData,
            label: {
                show: true
            },
            emphasis: {
                itemStyle: {
                    shadowBlur: 10,
                    shadowColor: 'rgba(0, 0, 0, 0.5)'
                }
            }
        }]
    });
}

// Solvency charts
function initializeSolvencyCharts() {
    const debtEquityChart = echarts.init(document.getElementById('debtEquityChart'));
    const years = financialData.kaynes_technology.financials.years;
    
    debtEquityChart.setOption({
        tooltip: {
            trigger: 'axis',
            formatter: function(params) {
                return `${params[0].name}<br/>Debt-to-Equity: ${params[0].value.toFixed(3)}`;
            }
        },
        xAxis: {
            type: 'category',
            data: years
        },
        yAxis: {
            type: 'value',
            name: 'Debt-to-Equity Ratio'
        },
        series: [{
            name: 'Debt-to-Equity',
            type: 'line',
            data: financialData.kaynes_technology.ratios.solvency.debt_to_equity,
            smooth: true,
            itemStyle: { color: colors.kaynes },
            areaStyle: { opacity: 0.2 },
            markLine: {
                data: [
                    { type: 'average', name: 'Average' }
                ]
            }
        }]
    });

    const interestCoverageChart = echarts.init(document.getElementById('interestCoverageChart'));
    interestCoverageChart.setOption({
        tooltip: {
            trigger: 'axis'
        },
        xAxis: {
            type: 'category',
            data: years
        },
        yAxis: {
            type: 'value',
            name: 'Times'
        },
        series: [{
            name: 'Times Interest Earned',
            type: 'bar',
            data: financialData.kaynes_technology.ratios.solvency.times_interest_earned,
            itemStyle: { 
                color: function(params) {
                    return params.value > 4 ? colors.positive : colors.negative;
                }
            },
            markLine: {
                data: [
                    { yAxis: 4, name: 'Safe Zone' }
                ]
            }
        }]
    });
}

// Profitability charts
function initializeProfitabilityCharts() {
    const profitMarginsChart = echarts.init(document.getElementById('profitMarginsChart'));
    const years = financialData.kaynes_technology.financials.years;
    
    profitMarginsChart.setOption({
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'cross'
            }
        },
        legend: {
            data: ['Gross Margin', 'Operating Margin', 'Net Margin']
        },
        xAxis: {
            type: 'category',
            data: years
        },
        yAxis: {
            type: 'value',
            name: 'Margin (%)',
            axisLabel: {
                formatter: '{value}%'
            }
        },
        series: [
            {
                name: 'Gross Margin',
                type: 'line',
                data: financialData.kaynes_technology.ratios.profitability.gross_profit_margin.map(x => x == null ? null : (x * 100).toFixed(1)),
                smooth: true,
                itemStyle: { color: colors.kaynes }
            },
            {
                name: 'Operating Margin',
                type: 'line',
                data: financialData.kaynes_technology.ratios.profitability.operating_profit_margin.map(x => x == null ? null : (x * 100).toFixed(1)),
                smooth: true,
                itemStyle: { color: colors.positive }
            },
            {
                name: 'Net Margin',
                type: 'line',
                data: financialData.kaynes_technology.ratios.profitability.net_profit_margin.map(x => x == null ? null : (x * 100).toFixed(1)),
                smooth: true,
                itemStyle: { color: colors.neutral }
            }
        ]
    });

    const roaRoeChart = echarts.init(document.getElementById('roaRoeChart'));
    roaRoeChart.setOption({
        tooltip: {
            trigger: 'axis'
        },
        legend: {
            data: ['ROA', 'ROE']
        },
        xAxis: {
            type: 'category',
            data: years.slice(1) // ROE data starts from Mar 23
        },
        yAxis: {
            type: 'value',
            name: 'Return (%)',
            axisLabel: {
                formatter: '{value}%'
            }
        },
        series: [
            {
                name: 'ROA',
                type: 'bar',
                data: financialData.kaynes_technology.ratios.profitability.return_on_assets.map(x => x == null ? null : (x * 100).toFixed(1)),
                itemStyle: { color: colors.kaynes }
            },
            {
                name: 'ROE',
                type: 'bar',
                data: financialData.kaynes_technology.dupont['3_point'].roe.map(x => x == null ? null : (x * 100).toFixed(1)),
                itemStyle: { color: colors.positive }
            }
        ]
    });
}

// Efficiency charts
function initializeEfficiencyCharts() {
    const assetTurnoverChart = echarts.init(document.getElementById('assetTurnoverChart'));
    const years = financialData.kaynes_technology.financials.years;
    
    assetTurnoverChart.setOption({
        tooltip: {
            trigger: 'axis'
        },
        xAxis: {
            type: 'category',
            data: years.slice(1) // Asset turnover data starts from Mar 23
        },
        yAxis: {
            type: 'value',
            name: 'Times'
        },
        series: [{
            name: 'Asset Turnover',
            type: 'line',
            data: financialData.kaynes_technology.ratios.efficiency.asset_turnover.slice(1),
            smooth: true,
            itemStyle: { color: colors.kaynes },
            areaStyle: { opacity: 0.1 }
        }]
    });

    const workingCapitalChart = echarts.init(document.getElementById('workingCapitalChart'));
    workingCapitalChart.setOption({
        tooltip: {
            trigger: 'axis'
        },
        legend: {
            data: ['Inventory Turnover', 'AR Turnover', 'AP Turnover']
        },
        xAxis: {
            type: 'category',
            data: years.slice(1)
        },
        yAxis: {
            type: 'value',
            name: 'Times'
        },
        series: [
            {
                name: 'Inventory Turnover',
                type: 'bar',
                data: financialData.kaynes_technology.ratios.efficiency.inventory_turnover.slice(1),
                itemStyle: { color: colors.kaynes }
            },
            {
                name: 'AR Turnover',
                type: 'bar',
                data: financialData.kaynes_technology.ratios.efficiency.ar_turnover.slice(1),
                itemStyle: { color: colors.positive }
            },
            {
                name: 'AP Turnover',
                type: 'bar',
                data: financialData.kaynes_technology.ratios.efficiency.ap_turnover.slice(1),
                itemStyle: { color: colors.neutral }
            }
        ]
    });
}

// DuPont charts
function initializeDupontCharts() {
    // 3-Point DuPont
    const dupont3Chart = echarts.init(document.getElementById('dupont3Chart'));
    const yearsDupont = financialData.kaynes_technology.financials.years.slice(1);
    
    dupont3Chart.setOption({
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'cross'
            }
        },
        legend: {
            data: ['Net Profit Margin', 'Asset Turnover', 'Equity Multiplier', 'ROE']
        },
        xAxis: {
            type: 'category',
            data: yearsDupont
        },
        yAxis: [
            {
                type: 'value',
                name: 'Ratio',
                position: 'left'
            },
            {
                type: 'value',
                name: 'ROE (%)',
                position: 'right',
                axisLabel: {
                    formatter: '{value}%'
                }
            }
        ],
        series: [
            {
                name: 'Net Profit Margin',
                type: 'line',
                data: financialData.kaynes_technology.dupont['3_point'].net_profit_margin.map(x => x == null ? null : x.toFixed(3)),
                smooth: true,
                itemStyle: { color: colors.kaynes }
            },
            {
                name: 'Asset Turnover',
                type: 'line',
                data: financialData.kaynes_technology.dupont['3_point'].asset_turnover.map(x => x == null ? null : x.toFixed(2)),
                smooth: true,
                itemStyle: { color: colors.positive }
            },
            {
                name: 'Equity Multiplier',
                type: 'line',
                data: financialData.kaynes_technology.dupont['3_point'].equity_multiplier.map(x => x == null ? null : x.toFixed(3)),
                smooth: true,
                itemStyle: { color: colors.neutral }
            },
            {
                name: 'ROE',
                type: 'bar',
                yAxisIndex: 1,
                data: financialData.kaynes_technology.dupont['3_point'].roe.map(x => x == null ? null : (x * 100).toFixed(1)),
                itemStyle: { color: '#FF6B6B' }
            }
        ]
    });

    // 5-Point DuPont components (bar chart for latest year)
    const dupont5Chart = echarts.init(document.getElementById('dupont5Chart'));
    const idxLatest = financialData.kaynes_technology.dupont['5_point'].roe.length - 1;
    const components = [
        { name: 'Tax Burden', value: financialData.kaynes_technology.dupont['5_point'].tax_burden[idxLatest] },
        { name: 'Interest Burden', value: financialData.kaynes_technology.dupont['5_point'].interest_burden[idxLatest] },
        { name: 'EBIT Margin', value: financialData.kaynes_technology.dupont['5_point'].operating_profit_margin[idxLatest] },
        { name: 'Asset Turnover', value: financialData.kaynes_technology.dupont['5_point'].asset_turnover[idxLatest] },
        { name: 'Equity Multiplier', value: financialData.kaynes_technology.dupont['5_point'].equity_multiplier[idxLatest] }
    ];
    dupont5Chart.setOption({
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' },
            valueFormatter: (val) => val == null ? 'n/a' : Number(val).toFixed(3)
        },
        xAxis: { type: 'category', data: components.map(c => c.name) },
        yAxis: { type: 'value', name: 'Ratio' },
        series: [{
            name: '5-Point Components',
            type: 'bar',
            data: components.map(c => c.value == null ? null : c.value),
            itemStyle: {
                color: function(params) {
                    const palette = ['#007BFF', '#28A745', '#FFC107', '#FF6B6B', '#4ECDC4'];
                    return palette[params.dataIndex % palette.length];
                }
            }
        }]
    });
}

// Peer comparison charts
function initializePeerComparisonCharts() {
    // Revenue comparison
    const revenueChart = echarts.init(document.getElementById('revenueComparisonChart'));
    
    revenueChart.setOption({
        tooltip: {
            trigger: 'axis'
        },
        legend: {
            data: ['Kynes Technology', 'Bharat Electronics']
        },
        xAxis: {
            type: 'category',
            data: ['Mar 22', 'Mar 23', 'Mar 24', 'Mar 25']
        },
        yAxis: {
            type: 'value',
            name: 'Revenue (₹ Cr)'
        },
        series: [
            {
                name: 'Kynes Technology',
                type: 'line',
                data: financialData.kaynes_technology.financials.income_statement.sales_turnover,
                smooth: true,
                itemStyle: { color: colors.kaynes },
                areaStyle: { opacity: 0.1 }
            },
            {
                name: 'Bharat Electronics',
                type: 'line',
                data: financialData.bharat_electronics.financials.income_statement.sales_turnover.slice(1),
                smooth: true,
                itemStyle: { color: colors.bharat },
                areaStyle: { opacity: 0.1 }
            }
        ]
    });

    // Profitability comparison
    const profitabilityChart = echarts.init(document.getElementById('profitabilityComparisonChart'));
    
    profitabilityChart.setOption({
        tooltip: {
            trigger: 'axis'
        },
        legend: {
            data: ['Kynes ROA', 'Bharat ROA', 'Kynes Net Margin', 'Bharat Net Margin']
        },
        xAxis: {
            type: 'category',
            data: ['Mar 22', 'Mar 23', 'Mar 24', 'Mar 25']
        },
        yAxis: {
            type: 'value',
            name: 'Percentage (%)',
            axisLabel: {
                formatter: '{value}%'
            }
        },
        series: [
            {
                name: 'Kynes ROA',
                type: 'bar',
                data: financialData.kaynes_technology.ratios.profitability.return_on_assets.map(x => (x * 100).toFixed(1)),
                itemStyle: { color: colors.kaynes }
            },
            {
                name: 'Bharat ROA',
                type: 'bar',
                data: financialData.bharat_electronics.ratios.profitability.return_on_assets.slice(1).map(x => (x * 100).toFixed(1)),
                itemStyle: { color: colors.bharat }
            },
            {
                name: 'Kynes Net Margin',
                type: 'line',
                data: financialData.kaynes_technology.ratios.profitability.net_profit_margin.map(x => (x * 100).toFixed(1)),
                itemStyle: { color: colors.kaynes }
            },
            {
                name: 'Bharat Net Margin',
                type: 'line',
                data: financialData.bharat_electronics.ratios.profitability.net_profit_margin.slice(1).map(x => (x * 100).toFixed(1)),
                itemStyle: { color: colors.bharat }
            }
        ]
    });

    // Efficiency comparison
    const efficiencyChart = echarts.init(document.getElementById('efficiencyComparisonChart'));
    
    efficiencyChart.setOption({
        tooltip: {
            trigger: 'axis'
        },
        legend: {
            data: ['Kynes Asset Turnover', 'Bharat Asset Turnover']
        },
        xAxis: {
            type: 'category',
            data: ['Mar 22', 'Mar 23', 'Mar 24', 'Mar 25']
        },
        yAxis: {
            type: 'value',
            name: 'Times'
        },
        series: [
            {
                name: 'Kynes Asset Turnover',
                type: 'line',
                data: financialData.kaynes_technology.ratios.efficiency.asset_turnover,
                smooth: true,
                itemStyle: { color: colors.kaynes }
            },
            {
                name: 'Bharat Asset Turnover',
                type: 'line',
                data: financialData.bharat_electronics.ratios.efficiency.asset_turnover.slice(1),
                smooth: true,
                itemStyle: { color: colors.bharat }
            }
        ]
    });
}

// Create competitive scorecard
function createCompetitiveScorecard() {
    const scorecardBody = document.getElementById('scorecardBody');
    
    const metrics = [
        {
            name: 'Revenue Growth (FY25)',
            kaynes: '50.3%',
            bharat: '17.4%',
            winner: 'Kynes'
        },
        {
            name: 'Net Profit Margin (FY25)',
            kaynes: '11.0%',
            bharat: '22.4%',
            winner: 'Bharat'
        },
        {
            name: 'ROA (FY25)',
            kaynes: '6.4%',
            bharat: '28.7%',
            winner: 'Bharat'
        },
        {
            name: 'Current Ratio (FY25)',
            kaynes: '3.41',
            bharat: '2.85',
            winner: 'Kynes'
        },
        {
            name: 'Debt-to-Equity (FY25)',
            kaynes: '0.23',
            bharat: '0.15',
            winner: 'Bharat'
        }
    ];

    metrics.forEach(metric => {
        const row = document.createElement('tr');
        row.className = 'border-b hover:bg-gray-50';
        
        row.innerHTML = `
            <td class="py-3">${metric.name}</td>
            <td class="py-3 text-center font-medium">${metric.kaynes}</td>
            <td class="py-3 text-center font-medium">${metric.bharat}</td>
            <td class="py-3 text-center">
                <span class="px-2 py-1 rounded text-xs font-medium ${
                    metric.winner === 'Kynes' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                }">
                    ${metric.winner}
                </span>
            </td>
        `;
        
        scorecardBody.appendChild(row);
    });
}

// Animate health score
function animateHealthScore() {
    const circle = document.getElementById('healthScoreCircle');
    const scoreValue = document.getElementById('healthScoreValue');
    
    const score = 78;
    const circumference = 2 * Math.PI * 56;
    const offset = circumference - (score / 100) * circumference;
    
    setTimeout(() => {
        circle.style.strokeDasharray = `${circumference} ${circumference}`;
        circle.style.strokeDashoffset = offset;
    }, 500);
    
    // Animate the score counter
    let currentScore = 0;
    const increment = score / 50;
    const timer = setInterval(() => {
        currentScore += increment;
        if (currentScore >= score) {
            currentScore = score;
            clearInterval(timer);
        }
        scoreValue.textContent = Math.round(currentScore);
    }, 30);
}

// Create sparklines
function createSparklines() {
    const sparklineData = {
        revenue: [671.39, 1086.56, 1273.94, 1915.44],
        profit: [40.99, 94.76, 126.1, 209.91],
        roe: [14.8, 7.4, 8.7, 8.7],
        liquidity: [1.80, 3.57, 7.87, 3.41],
        assets: [367.99, 1086.11, 2692.89, 3256.53],
        cashflow: [14.73, -52.29, -103.21, 65.05],
        solvency: [0.82, 0.13, 0.11, 0.23],
        margin: [18.2, 7.5, 16.2, 19.5]
    };

    Object.keys(sparklineData).forEach(key => {
        const canvas = document.getElementById(`${key}Sparkline`);
        if (canvas) {
            drawSparkline(canvas, sparklineData[key]);
        }
    });
}

// Draw sparkline on canvas
function drawSparkline(canvas, data) {
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Find min and max values
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min;
    
    // Scale data points
    const points = data.map((value, index) => ({
        x: (index / (data.length - 1)) * width,
        y: height - ((value - min) / range) * height
    }));
    
    // Draw line
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    points.forEach(point => {
        ctx.lineTo(point.x, point.y);
    });
    ctx.strokeStyle = '#007BFF';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Fill area under curve
    ctx.lineTo(points[points.length - 1].x, height);
    ctx.lineTo(points[0].x, height);
    ctx.closePath();
    ctx.fillStyle = 'rgba(0, 123, 255, 0.1)';
    ctx.fill();
}

// Highlight metric function
function highlightMetric(metric) {
    // Remove previous highlights
    document.querySelectorAll('.metric-card').forEach(card => {
        card.classList.remove('ring-4', 'ring-blue-300');
    });
    
    // Add highlight to clicked card
    event.currentTarget.classList.add('ring-4', 'ring-blue-300');
    
    // Switch to relevant tab
    let targetTab = 'liquidity';
    switch(metric) {
        case 'revenue':
        case 'profit':
        case 'margin':
            targetTab = 'profitability';
            break;
        case 'roe':
            targetTab = 'dupont';
            break;
        case 'liquidity':
            targetTab = 'liquidity';
            break;
        case 'solvency':
            targetTab = 'solvency';
            break;
        case 'assets':
        case 'cashflow':
            targetTab = 'efficiency';
            break;
    }
    
    switchTab(targetTab);
}

// Update all charts based on year filter
function updateAllCharts() {
    // This would filter data based on selected year
    // For now, we'll just reinitialize the current tab
    if (currentTab) {
        initializeTabCharts(currentTab);
    }
}

// Export dashboard functionality
function exportDashboard() {
    // Create a simple export functionality
    const exportData = {
        kynes_technology: financialData.kaynes_technology,
        bharat_electronics: financialData.bharat_electronics,
        export_date: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = 'financial_dashboard_export.json';
    link.click();
}

// Resize charts on window resize
window.addEventListener('resize', function() {
    // Resize all ECharts instances
    setTimeout(() => {
        if (currentTab) {
            initializeTabCharts(currentTab);
        }
        initializePeerComparisonCharts();
    }, 100);
});