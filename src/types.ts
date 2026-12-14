export type CurrencySymbol = '₹' | '$' | '€' | '£';

export interface Inputs {
  currencySymbol: CurrencySymbol;
  startDate: string;
  sq_ft: number | string;
  price_per_sq_ft_current: number | string;
  loanAmount: number | string;
  closingCostPct: number | string;
  otherUpfrontCosts: number | string;
  interestRateAnnual: number | string;
  loanTenureYears: number | string;
  monthlyRentInitial: number | string;
  rentAppreciationAnnual: number | string;
  propertyAppreciation: number | string;
  vacancyRate: number | string;
  monthlyExpensesInitial: number | string;
}

export interface YearData {
  year: number;
  propertyValue: number;
  loanBalance: number;
  equity: number;
  annualRent: number;
  annualExpenses: number;
  annualEMI: number;
  netCashFlow: number;
  cumulativeCashFlow: number;
  cumulativeEquity: number;
}
