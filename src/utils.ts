import { Inputs, YearData } from './types';
import * as XLSX from 'xlsx';

export const formatCurrency = (amount: number, currency: string) => {
  const isINR = currency === '₹';
  const locale = isINR ? 'en-IN' : 'en-US';
  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);
  
  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(absAmount);
  
  return `${isNegative ? '-' : ''}${currency}${formatted}`;
};

function calculateXIRR(cashFlows: { amount: number; date: Date }[], guess = 0.1): number {
  const maxIterations = 100;
  const tolerance = 1e-5;
  let rate = guess;

  const minDate = Math.min(...cashFlows.map(cf => cf.date.getTime()));

  for (let i = 0; i < maxIterations; i++) {
    let npv = 0;
    let npvDerivative = 0;

    for (const cf of cashFlows) {
      const t = (cf.date.getTime() - minDate) / (1000 * 3600 * 24 * 365);
      npv += cf.amount / Math.pow(1 + rate, t);
      npvDerivative -= (t * cf.amount) / Math.pow(1 + rate, t + 1);
    }

    const newRate = rate - npv / npvDerivative;
    if (Math.abs(newRate - rate) < tolerance) {
      return newRate;
    }
    rate = newRate;
  }
  return rate; // Return best guess if not converged
}

export const calculateFinancials = (inputs: Inputs) => {
  const sq_ft = Number(inputs.sq_ft) || 0;
  const price_per_sq_ft_current = Number(inputs.price_per_sq_ft_current) || 0;
  const closingCostPct = Number(inputs.closingCostPct) || 0;
  const otherUpfrontCosts = Number(inputs.otherUpfrontCosts) || 0;
  const interestRateAnnual = Number(inputs.interestRateAnnual) || 0;
  const loanTenureYears = Number(inputs.loanTenureYears) || 0;
  const monthlyRentInitial = Number(inputs.monthlyRentInitial) || 0;
  const rentAppreciationAnnual = Number(inputs.rentAppreciationAnnual) || 0;
  const propertyAppreciation = Number(inputs.propertyAppreciation) || 0;
  const vacancyRate = Number(inputs.vacancyRate) || 0;
  const monthlyExpensesInitial = Number(inputs.monthlyExpensesInitial) || 0;

  const basePrice = sq_ft * price_per_sq_ft_current;
  const purchasePrice = basePrice;
  const closingCosts = purchasePrice * (closingCostPct / 100);
  
  const totalPurchasePrice = purchasePrice + closingCosts + otherUpfrontCosts;
  
  const loanPrincipal = Number(inputs.loanAmount) || 0;
  const downPayment = totalPurchasePrice - loanPrincipal;
  const downPaymentPct = totalPurchasePrice > 0 ? (downPayment / totalPurchasePrice) * 100 : 0;
  
  const initialCashOutlay = downPayment;
  const r = (interestRateAnnual / 100) / 12;
  const n = loanTenureYears * 12;
  
  let emi = 0;
  if (r > 0) {
    emi = loanPrincipal * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  } else if (n > 0) {
    emi = loanPrincipal / n;
  }
  
  const yearlyData: YearData[] = [];
  let currentLoanBalance = loanPrincipal;
  let cumulativeCashFlow = 0;
  
  const totalYearsToCalculate = Math.max(1, loanTenureYears);

  for (let year = 1; year <= totalYearsToCalculate; year++) {
    const propertyValue = purchasePrice * Math.pow(1 + (propertyAppreciation / 100), year);
    
    let principalPaidYear = 0;
    for (let month = 1; month <= 12; month++) {
      if (currentLoanBalance > 0) {
        const interestPayment = currentLoanBalance * r;
        let principalPayment = emi - interestPayment;
        if (principalPayment > currentLoanBalance) {
          principalPayment = currentLoanBalance;
        }
        currentLoanBalance -= principalPayment;
        principalPaidYear += principalPayment;
      }
    }
    
    // Ensure loan balance doesn't go slightly below zero due to floating point
    if (currentLoanBalance < 0.01) currentLoanBalance = 0;
    
    const equity = propertyValue - currentLoanBalance;
    
    const monthlyRent = monthlyRentInitial * Math.pow(1 + (rentAppreciationAnnual / 100), year - 1);
    const effectiveMonthlyIncome = monthlyRent * (1 - (vacancyRate / 100));
    
    const annualRent = effectiveMonthlyIncome * 12;
    const annualExpenses = monthlyExpensesInitial * 12;
    const annualEMI = year <= loanTenureYears ? emi * 12 : 0; 
    
    const netCashFlow = annualRent - annualExpenses - annualEMI;
    cumulativeCashFlow += netCashFlow;
    
    yearlyData.push({
      year,
      propertyValue,
      loanBalance: currentLoanBalance,
      equity,
      annualRent,
      annualExpenses,
      annualEMI,
      netCashFlow,
      cumulativeCashFlow,
      cumulativeEquity: equity,
    });
  }
  
  const year1Data = yearlyData[0];
  
  const finalPropertyValue = purchasePrice * Math.pow(1 + (propertyAppreciation / 100), loanTenureYears);
  const finalPricePerSqFt = sq_ft > 0 ? finalPropertyValue / sq_ft : 0;
  
  let totalCumulativeCashFlowAtEnd = 0;
  if(loanTenureYears > 0 && yearlyData.length >= loanTenureYears) {
      totalCumulativeCashFlowAtEnd = yearlyData[loanTenureYears - 1].cumulativeCashFlow;
  }
  
  const totalNetProfit = (finalPropertyValue + totalCumulativeCashFlowAtEnd) - initialCashOutlay;
  const totalROI = initialCashOutlay > 0 ? (totalNetProfit / initialCashOutlay) * 100 : 0;
  
  let projectedXIRR = 0;
  if (inputs.startDate) {
    const startDt = new Date(inputs.startDate);
    if (!isNaN(startDt.getTime())) {
      const cashFlows = [];
      cashFlows.push({ date: startDt, amount: -initialCashOutlay });
      yearlyData.forEach(d => {
        const dt = new Date(startDt.getTime());
        dt.setFullYear(dt.getFullYear() + d.year);
        cashFlows.push({ date: dt, amount: d.netCashFlow });
      });
      if (yearlyData.length > 0) {
        const lastDt = new Date(startDt.getTime());
        lastDt.setFullYear(lastDt.getFullYear() + yearlyData[yearlyData.length - 1].year);
        cashFlows.push({ date: lastDt, amount: yearlyData[yearlyData.length - 1].equity });
      }
      projectedXIRR = calculateXIRR(cashFlows) * 100; // as percentage
    }
  }

  return {
    purchasePrice,
    initialCashOutlay,
    loanPrincipal,
    emi,
    yearlyData,
    finalPropertyValue,
    finalPricePerSqFt,
    totalNetProfit,
    totalROI,
    projectedXIRR,
    totalCumulativeCashFlowAtEnd,
    downPaymentPct,
    year1NetCashFlow: year1Data ? (year1Data.netCashFlow / 12) : 0,
  };
};export const exportToExcel = (inputs: Inputs, results: ReturnType<typeof calculateFinancials>) => {
  const wb = XLSX.utils.book_new();
  
  const summaryData = [
    ["Parameter", "Value"],
    ["Currency", inputs.currencySymbol],
    ["Start Date", inputs.startDate || ''],
    ["Property Size (Sq.Ft)", Number(inputs.sq_ft) || 0],
    ["Current Price/Sq.Ft", formatCurrency(Number(inputs.price_per_sq_ft_current) || 0, inputs.currencySymbol)],
    ["Closing Cost %", `${Number(inputs.closingCostPct) || 0}%`],
    ["Other Upfront Costs", formatCurrency(Number(inputs.otherUpfrontCosts) || 0, inputs.currencySymbol)],
    ["Purchase Price", formatCurrency(results.purchasePrice + (results.purchasePrice * (Number(inputs.closingCostPct) || 0) / 100) + (Number(inputs.otherUpfrontCosts) || 0), inputs.currencySymbol)],
    ["Initial Cash Outlay", formatCurrency(results.initialCashOutlay, inputs.currencySymbol)],
    ["Down Payment %", `${results.downPaymentPct.toFixed(2)}%`],
    ["Interest Rate %", `${Number(inputs.interestRateAnnual) || 0}%`],
    ["Loan Tenure (Years)", Number(inputs.loanTenureYears) || 0],
    ["Monthly EMI", formatCurrency(results.emi, inputs.currencySymbol)],
    ["Rent Escalation %", `${Number(inputs.rentAppreciationAnnual) || 0}%`]
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, wsSummary, "Summary");

  const startDt = new Date(String(inputs.startDate || ''));
  const isValidDate = !isNaN(startDt.getTime());

  const projectionsData: any[][] = [
    ["Year", "Date", "Property Value", "Remaining Loan Balance", "Cumulative Equity", "Annual Cash Flow"]
  ];
  
  results.yearlyData.forEach(d => {
    let rowDate: any = "";
    if (isValidDate) {
      const dt = new Date(startDt.getTime());
      dt.setFullYear(dt.getFullYear() + d.year);
      rowDate = dt; // xlsx supports Date objects
    }
    
    projectionsData.push([
      d.year,
      rowDate,
      formatCurrency(d.propertyValue, inputs.currencySymbol),
      formatCurrency(d.loanBalance, inputs.currencySymbol),
      formatCurrency(d.equity, inputs.currencySymbol),
      formatCurrency(d.netCashFlow, inputs.currencySymbol)
    ]);
  });
  
  const wsProjections = XLSX.utils.aoa_to_sheet(projectionsData);
  // Optional: style dates in column B
  for (let i = 2; i <= projectionsData.length; i++) {
    const cell = wsProjections[`B${i}`];
    if (cell && cell.t === 'd') {
      cell.z = 'dd mmm yyyy';
    }
  }
  XLSX.utils.book_append_sheet(wb, wsProjections, "Projections");

  const endOfLoanData = [
    ["Metric", "Value"],
    ["Final Property Value", formatCurrency(results.finalPropertyValue, inputs.currencySymbol)],
    ["Final Price/Sq.Ft", formatCurrency(results.finalPricePerSqFt, inputs.currencySymbol)],
    ["Cumulative Cash Flow", formatCurrency(results.totalCumulativeCashFlowAtEnd, inputs.currencySymbol)],
    ["Total ROI %", `${results.totalROI.toFixed(2)}%`]
  ];
  const wsEndOfLoan = XLSX.utils.aoa_to_sheet(endOfLoanData);
  XLSX.utils.book_append_sheet(wb, wsEndOfLoan, "End of Loan Metrics");
  
  const cashFlowsData: any[][] = [
    ["Date", "Cash Flow", "Description", "", "Metric", "Value"]
  ];
  
  let initialDate: any = "";
  if (isValidDate) {
    initialDate = new Date(startDt.getTime());
  }
  
  cashFlowsData.push([
    initialDate,
    -results.initialCashOutlay,
    "Initial Investment (Down Payment + Closing Costs)",
    "",
    "XIRR",
    "" // Placeholder for formula
  ]);
  
  results.yearlyData.forEach((d, idx) => {
    let rowDate: any = "";
    if (isValidDate) {
      const dt = new Date(startDt.getTime());
      dt.setFullYear(dt.getFullYear() + d.year);
      rowDate = dt;
    }
    
    cashFlowsData.push([
      rowDate,
      d.netCashFlow,
      `Year ${d.year} Cash Flow`
    ]);
    
    if (idx === results.yearlyData.length - 1) {
      cashFlowsData.push([
        rowDate,
        d.equity, // Terminal value (Equity)
        `Exit Value (Equity)`
      ]);
    }
  });

  const wsCashFlows = XLSX.utils.aoa_to_sheet(cashFlowsData);
  const numRows = cashFlowsData.length;
  
  // Add XIRR formula
  wsCashFlows['F2'] = { t: 'n', f: `XIRR(B2:B${numRows},A2:A${numRows})`, z: '0.00%' };

  // Format dates in column A
  for (let i = 2; i <= numRows; i++) {
    const cell = wsCashFlows[`A${i}`];
    if (cell && cell.t === 'd') {
      cell.z = 'dd mmm yyyy';
    }
  }

  XLSX.utils.book_append_sheet(wb, wsCashFlows, "XIRR Projected");
  
  const ledgerData: any[][] = [
    ["Month/Year", "Target Rent", "Actual Rent Collected", "Target Expenses", "Actual Expenses", "Mortgage Paid", "Variance", "Net Cash Flow"]
  ];
  
  const totalMonths = (Number(inputs.loanTenureYears) || 0) * 12;
  const monthlyExpensesInitial = Number(inputs.monthlyExpensesInitial) || 0;
  const monthlyRentInitial = Number(inputs.monthlyRentInitial) || 0;
  const rentAppreciationAnnual = Number(inputs.rentAppreciationAnnual) || 0;
  const vacancyRate = Number(inputs.vacancyRate) || 0;
  
  for(let i = 0; i < totalMonths; i++) { 
    const yearIdx = Math.floor(i / 12);
    const rentThisYear = monthlyRentInitial * Math.pow(1 + (rentAppreciationAnnual / 100), yearIdx);
    const effectiveRent = rentThisYear * (1 - (vacancyRate / 100));
    
    let monthDate: any = `Month ${i + 1}`;
    if (isValidDate) {
      const dt = new Date(startDt.getTime());
      dt.setMonth(dt.getMonth() + i);
      monthDate = dt;
    }
    
    ledgerData.push([
      monthDate,
      effectiveRent, // Target Rent
      effectiveRent, // Actual Rent
      monthlyExpensesInitial, // Target Expenses
      monthlyExpensesInitial, // Actual Expenses
      results.emi, // Mortgage Paid
      { t: 'n', f: `C${i+2}-B${i+2}-(E${i+2}-D${i+2})` }, // Variance
      { t: 'n', f: `C${i+2}-E${i+2}-F${i+2}` } // Net Cash Flow
    ]);
  }
  
  const wsLedger = XLSX.utils.aoa_to_sheet(ledgerData);
  for (let i = 2; i <= ledgerData.length; i++) {
    const cell = wsLedger[`A${i}`];
    if (cell && cell.t === 'd') {
      cell.z = 'mmm yyyy';
    }
  }
  XLSX.utils.book_append_sheet(wb, wsLedger, "Actuals Tracker");

  const actualCashFlowsData: any[][] = [
    ["Date", "Cash Flow", "Description", "", "Metric", "Value"]
  ];
  
  actualCashFlowsData.push([
    initialDate,
    -results.initialCashOutlay,
    "Initial Investment (Down Payment + Closing Costs)",
    "",
    "XIRR",
    "" // Placeholder for formula
  ]);
  
  results.yearlyData.forEach((d, idx) => {
    let rowDate: any = "";
    if (isValidDate) {
      const dt = new Date(startDt.getTime());
      dt.setFullYear(dt.getFullYear() + d.year);
      rowDate = dt;
    }
    
    const startRow = idx * 12 + 2;
    const endRow = startRow + 11;
    
    actualCashFlowsData.push([
      rowDate,
      { t: 'n', f: `SUM('Actuals Tracker'!H${startRow}:H${endRow})` },
      `Year ${d.year} Actual Cash Flow`
    ]);
    
    if (idx === results.yearlyData.length - 1) {
      actualCashFlowsData.push([
        rowDate,
        d.equity, // Terminal value (Equity)
        `Exit Value (Equity)`
      ]);
    }
  });

  const wsActualCashFlows = XLSX.utils.aoa_to_sheet(actualCashFlowsData);
  const numRowsActual = actualCashFlowsData.length;
  
  // Add XIRR formula
  wsActualCashFlows['F2'] = { t: 'n', f: `XIRR(B2:B${numRowsActual},A2:A${numRowsActual})`, z: '0.00%' };

  // Format dates in column A
  for (let i = 2; i <= numRowsActual; i++) {
    const cell = wsActualCashFlows[`A${i}`];
    if (cell && cell.t === 'd') {
      cell.z = 'dd mmm yyyy';
    }
  }

  XLSX.utils.book_append_sheet(wb, wsActualCashFlows, "XIRR Actual");

  XLSX.writeFile(wb, "Real_Estate_Scenario_Tracker.xlsx");
};
