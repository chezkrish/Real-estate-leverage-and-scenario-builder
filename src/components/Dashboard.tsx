import React from 'react';
import { Inputs } from '../types';
import { formatCurrency } from '../utils';
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ComposedChart } from 'recharts';
import { Info } from 'lucide-react';

const Tooltip = ({ text, align = 'left' }: { text: string, align?: 'left' | 'right' }) => (
  <div className="group relative flex items-center ml-1 z-50">
    <Info size={12} className="text-slate-400 cursor-pointer hover:text-slate-600" />
    <div className={`pointer-events-none absolute top-full mt-1 w-48 opacity-0 transition-opacity group-hover:opacity-100 bg-slate-800 text-white text-[10px] rounded p-2 z-[999] shadow-lg font-normal tracking-normal normal-case ${align === 'right' ? 'right-0 text-right' : '-left-2 text-left'}`}>
      {text}
      <div className={`absolute bottom-full border-4 border-transparent border-b-slate-800 ${align === 'right' ? 'right-2' : 'left-3'}`}></div>
    </div>
  </div>
);

export const Dashboard = ({ inputs, results }: { inputs: Inputs, results: any }) => {
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 border border-slate-200 rounded-lg shadow-lg z-50 relative">
          <p className="font-semibold text-slate-800 mb-2 text-xs">Year {label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-xs flex justify-between gap-4 mb-1" style={{ color: entry.color }}>
              <span>{entry.name}:</span>
              <span className="font-medium">{formatCurrency(entry.value, inputs.currencySymbol)}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const KPICard = ({ title, value, sub, tooltipText, tooltipAlign = 'left', highlight = false }: any) => (
    <div className={`p-3 rounded-xl border shadow-sm flex flex-col justify-between ${highlight ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200'}`}>
      <div className="flex items-center mb-1">
        <p className={`text-[10px] font-bold uppercase tracking-tight ${highlight ? 'text-emerald-700' : 'text-slate-500'}`}>{title}</p>
        {tooltipText && <Tooltip text={tooltipText} align={tooltipAlign} />}
      </div>
      <p className={`text-xl font-bold ${highlight ? 'text-emerald-600' : 'text-slate-900'}`}>{value}</p>
      {sub && <p className={`text-[10px] mt-0.5 ${highlight ? 'text-emerald-500' : 'text-slate-400'}`}>{sub}</p>}
    </div>
  );

  return (
    <div className="flex flex-col gap-4 max-w-7xl mx-auto w-full">
      
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
        <KPICard 
          title="Initial Cash Outlay" 
          value={formatCurrency(results.initialCashOutlay, inputs.currencySymbol)} 
          sub="Down Pmt + Closing Costs"
          tooltipText="Total cash required upfront to purchase the property."
          tooltipAlign="left"
        />
        <KPICard 
          title="Monthly Net Flow (Y1)" 
          value={formatCurrency(results.year1NetCashFlow, inputs.currencySymbol)} 
          sub="After EMI & Expenses"
          tooltipText="Estimated average monthly profit or loss in the first year."
          tooltipAlign="left"
        />
        <KPICard 
          title={`Price/Sq.Ft (Y${inputs.loanTenureYears})`} 
          value={formatCurrency(results.finalPricePerSqFt, inputs.currencySymbol)} 
          sub="Projected Exit Price"
          tooltipText="Estimated value per sq ft at the end of the loan tenure based on appreciation."
          tooltipAlign="right"
        />
        <KPICard 
          title="Projected XIRR" 
          value={`${results.projectedXIRR.toFixed(1)}%`} 
          sub={`Annualized return`}
          tooltipText="Extended Internal Rate of Return. Represents the annualized yield of your cash flows over the investment period."
          highlight={true}
          tooltipAlign="right"
        />
      </div>

      {/* Chart Section */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col h-[350px] md:h-[450px] shrink-0 w-full">
        <div className="flex items-center justify-between mb-4 shrink-0">
          <div className="flex items-center">
            <h3 className="text-sm font-bold text-slate-800">Equity Growth vs. Remaining Loan Balance</h3>
            <Tooltip text="Visualizes how the property value appreciates over time compared to the decreasing loan balance. The gap is your equity." />
          </div>
        </div>
        <div className="flex-1 w-full min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={results.yearlyData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis 
                dataKey="year" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 10 }} 
                dy={10}
                tickFormatter={(value) => `Y${value}`}
              />
              <YAxis 
                yAxisId="left"
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 10 }}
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
              <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '10px', fontWeight: 'bold' }} iconType="circle" />
              <Bar yAxisId="left" dataKey="loanBalance" name="Loan Principal" fill="#cbd5e1" radius={[4, 4, 0, 0]} maxBarSize={40} />
              <Line yAxisId="left" type="monotone" dataKey="cumulativeEquity" name="Equity (Value)" stroke="#6366f1" strokeWidth={3} dot={{ r: 3, strokeWidth: 2 }} activeDot={{ r: 5 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Projections Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col shrink-0 w-full">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse relative min-w-[600px]">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr className="text-[10px] font-bold text-slate-500 uppercase">
                <th className="py-3 px-4 whitespace-nowrap">Year</th>
                <th className="py-3 px-4 whitespace-nowrap">Property Value</th>
                <th className="py-3 px-4 whitespace-nowrap">Loan Balance</th>
                <th className="py-3 px-4 whitespace-nowrap">Cumulative Equity</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Annual Cash Flow</th>
              </tr>
            </thead>
            <tbody className="text-xs text-slate-700">
              {results.yearlyData.map((row: any, index: number) => (
                <tr key={row.year} className={`border-b border-slate-100 hover:bg-slate-50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}`}>
                  <td className="py-2.5 px-4 font-semibold whitespace-nowrap">{row.year}</td>
                  <td className="py-2.5 px-4 whitespace-nowrap">{formatCurrency(row.propertyValue, inputs.currencySymbol)}</td>
                  <td className="py-2.5 px-4 whitespace-nowrap">{formatCurrency(row.loanBalance, inputs.currencySymbol)}</td>
                  <td className="py-2.5 px-4 font-medium text-emerald-600 whitespace-nowrap">{formatCurrency(row.equity, inputs.currencySymbol)}</td>
                  <td className={`py-2.5 px-4 text-right font-medium whitespace-nowrap ${row.netCashFlow >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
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
