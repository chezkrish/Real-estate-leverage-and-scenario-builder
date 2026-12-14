import React from 'react';
import { Inputs } from '../types';
import { formatCurrency } from '../utils';
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ComposedChart } from 'recharts';
import { Info } from 'lucide-react';

const Tooltip = ({ text, align = 'left' }: { text: string, align?: 'left' | 'right' }) => (
  <div className="group relative flex items-center ml-1 z-50 shrink-0">
    <Info size={12} className="text-[#6B6459] cursor-pointer hover:text-[#1C1917] transition-colors" />
    <div className={`pointer-events-none absolute top-full mt-1.5 w-48 max-w-[calc(100vw-2rem)] opacity-0 transition-opacity group-hover:opacity-100 bg-[#1C1917] text-[#FBF8F1] text-[11px] leading-snug rounded p-2.5 z-[999] shadow-lg font-normal tracking-normal normal-case ${align === 'right' ? 'right-0 text-left' : '-left-2 text-left'}`}>
      {text}
      <div className={`absolute bottom-full border-4 border-transparent border-b-[#1C1917] ${align === 'right' ? 'right-2' : 'left-3'}`}></div>
    </div>
  </div>
);

export const Dashboard = ({ inputs, results }: { inputs: Inputs, results: any }) => {
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#FBF8F1] p-3.5 border border-[#DED6C6] rounded-md shadow-md z-50 relative">
          <p className="font-serif font-semibold text-[#1C1917] mb-2 text-sm">Year {label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-xs flex justify-between gap-5 mb-1 last:mb-0">
              <span className="text-[#6B6459]">{entry.name}:</span>
              <span className="font-mono tabular-nums font-medium" style={{ color: entry.color === '#D6CEBC' ? '#6B6459' : entry.color }}>
                {formatCurrency(entry.value, inputs.currencySymbol)}
              </span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const KPICell = ({ title, value, sub, tooltipText, tooltipAlign = 'left', tone = 'default' }: any) => {
    const valueColor =
      tone === 'positive'
        ? 'text-[#2C5E43]'
        : tone === 'negative'
          ? 'text-[#B83B28]'
          : 'text-[#1C1917]';

    return (
      <div className={`p-3 sm:p-4 lg:p-5 flex flex-col justify-between min-w-0 ${tone === 'positive' ? 'bg-[#2C5E43]/[0.04]' : 'bg-white'}`}>
        <div className="flex items-center min-w-0">
          <p className="text-[11px] sm:text-xs font-medium text-[#6B6459] truncate">{title}</p>
          {tooltipText && <Tooltip text={tooltipText} align={tooltipAlign} />}
        </div>
        <p className={`mt-1.5 sm:mt-2 font-mono tabular-nums text-base sm:text-xl xl:text-2xl font-medium tracking-tight truncate ${valueColor}`}>
          {value}
        </p>
        {sub && <p className="mt-1 sm:mt-1.5 text-[11px] sm:text-xs text-[#6B6459] truncate">{sub}</p>}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-5 max-w-7xl mx-auto w-full min-w-0">

      {/* Divided 4-Column KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#DED6C6] bg-white divide-y lg:divide-y-0 lg:divide-x divide-[#DED6C6] [&>*:nth-child(even)]:border-l [&>*:nth-child(even)]:border-[#DED6C6] lg:[&>*:nth-child(even)]:border-l-0 rounded-md shrink-0">
        <KPICell
          title="Initial Cash Outlay"
          value={formatCurrency(results.initialCashOutlay, inputs.currencySymbol)}
          sub="Down Pmt + Closing Costs"
          tooltipText="Total cash required upfront to purchase the property."
          tooltipAlign="left"
        />
        <KPICell
          title="Monthly Net Flow (Y1)"
          value={formatCurrency(results.year1NetCashFlow, inputs.currencySymbol)}
          sub="After EMI & Expenses"
          tooltipText="Estimated average monthly profit or loss in the first year."
          tooltipAlign="right"
          tone={results.year1NetCashFlow < 0 ? 'negative' : 'default'}
        />
        <KPICell
          title={`Price/Sq.Ft (Y${inputs.loanTenureYears})`}
          value={formatCurrency(results.finalPricePerSqFt, inputs.currencySymbol)}
          sub="Projected Exit Price"
          tooltipText="Estimated value per sq ft at the end of the loan tenure based on appreciation."
          tooltipAlign="left"
        />
        <KPICell
          title="Projected XIRR"
          value={`${results.projectedXIRR.toFixed(1)}%`}
          sub="Annualized return"
          tooltipText="Extended Internal Rate of Return. Represents the annualized yield of your cash flows over the investment period."
          tone="positive"
          tooltipAlign="right"
        />
      </div>

      {/* Chart Section */}
      <div className="bg-white border border-[#DED6C6] rounded-md p-3.5 sm:p-5 flex flex-col h-[280px] sm:h-[360px] md:h-[420px] shrink-0 w-full">
        <div className="flex items-center justify-between mb-3 sm:mb-4 pb-2.5 sm:pb-3 border-b border-[#DED6C6]/70 shrink-0">
          <div className="flex items-center min-w-0">
            <h3 className="font-serif text-base sm:text-xl font-semibold text-[#1C1917] truncate">Equity Growth vs. Remaining Loan Balance</h3>
            <Tooltip text="Visualizes how the property value appreciates over time compared to the decreasing loan balance. The gap is your equity." align="right" />
          </div>
        </div>
        <div className="flex-1 w-full min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={results.yearlyData} margin={{ top: 5, right: 8, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#DED6C6" />
              <XAxis
                dataKey="year"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6B6459', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                dy={10}
                tickFormatter={(value) => `Y${value}`}
              />
              <YAxis
                yAxisId="left"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6B6459', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                tickFormatter={(value) => {
                  if (inputs.currencySymbol === '₹') {
                    if (value >= 10000000) return `${(value / 10000000).toFixed(1)}Cr`;
                    if (value >= 100000) return `${(value / 100000).toFixed(1)}L`;
                  } else {
                    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
                  }
                  if (value >= 1000) return `${(value / 1000).toFixed(0)}k`;
                  return value;
                }}
              />
              <RechartsTooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ paddingTop: '12px', fontSize: '11px', fontWeight: 500, color: '#6B6459' }} iconType="circle" />
              <Bar yAxisId="left" dataKey="loanBalance" name="Loan Principal" fill="#D6CEBC" radius={[3, 3, 0, 0]} maxBarSize={38} />
              <Line yAxisId="left" type="monotone" dataKey="cumulativeEquity" name="Equity (Value)" stroke="#2C5E43" strokeWidth={2.5} dot={{ r: 3, strokeWidth: 2, fill: '#FBF8F1' }} activeDot={{ r: 5, fill: '#B83B28', stroke: '#FBF8F1' }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Projections Table */}
      <div className="bg-white border border-[#DED6C6] rounded-md overflow-hidden flex flex-col shrink-0 w-full">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse relative min-w-[600px]">
            <thead className="bg-[#F3EDE0]/50 border-b border-[#DED6C6]">
              <tr className="text-xs font-medium text-[#6B6459]">
                <th className="py-3 px-4 whitespace-nowrap">Year</th>
                <th className="py-3 px-4 whitespace-nowrap">Property Value</th>
                <th className="py-3 px-4 whitespace-nowrap">Loan Balance</th>
                <th className="py-3 px-4 whitespace-nowrap">Cumulative Equity</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Annual Cash Flow</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DED6C6]/70 text-xs text-[#1C1917]">
              {results.yearlyData.map((row: any) => (
                <tr key={row.year} className="hover:bg-[#FBF8F1] transition-colors">
                  <td className="py-3 px-4 font-mono tabular-nums font-medium text-[#6B6459] whitespace-nowrap">{row.year}</td>
                  <td className="py-3 px-4 font-mono tabular-nums whitespace-nowrap">{formatCurrency(row.propertyValue, inputs.currencySymbol)}</td>
                  <td className="py-3 px-4 font-mono tabular-nums whitespace-nowrap">{formatCurrency(row.loanBalance, inputs.currencySymbol)}</td>
                  <td className="py-3 px-4 font-mono tabular-nums font-medium text-[#2C5E43] whitespace-nowrap">{formatCurrency(row.equity, inputs.currencySymbol)}</td>
                  <td className={`py-3 px-4 text-right font-mono tabular-nums font-medium whitespace-nowrap ${row.netCashFlow >= 0 ? 'text-[#2C5E43]' : 'text-[#B83B28]'}`}>
                    {row.netCashFlow > 0 ? '+' : ''}{formatCurrency(row.netCashFlow, inputs.currencySymbol)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
