import React, { useState, useMemo } from 'react';
import { CurrencySymbol, Inputs } from './types';
import { calculateFinancials, exportToExcel } from './utils';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Download, Building, ExternalLink, RotateCcw, Linkedin, Mail } from 'lucide-react';

const nextMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1);
const DEFAULT_INPUTS: Inputs = {
  currencySymbol: '₹',
  startDate: nextMonth.toISOString().split('T')[0],
  sq_ft: 600,
  price_per_sq_ft_current: 9750,
  loanAmount: 4960000,
  closingCostPct: 10,
  otherUpfrontCosts: 25000,
  interestRateAnnual: 7.3,
  loanTenureYears: 25,
  monthlyRentInitial: 26000,
  rentAppreciationAnnual: 5,
  propertyAppreciation: 5,
  vacancyRate: 5,
  monthlyExpensesInitial: 500,
};

export default function App() {
  const [inputs, setInputs] = useState<Inputs>(DEFAULT_INPUTS);
  const [activeTab, setActiveTab] = useState<'calculator' | 'about' | 'resources'>('calculator');
  const results = useMemo(() => calculateFinancials(inputs), [inputs]);

  const handleExport = () => {
    exportToExcel(inputs, results);
  };

  const handleCurrencyChange = (currencySymbol: CurrencySymbol) => {
    setInputs(prev => ({ ...prev, currencySymbol }));
  };

  const handleReset = () => {
    setInputs(DEFAULT_INPUTS);
  };

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-slate-50 text-slate-900 font-sans select-none relative overflow-hidden">
      {/* Top Currency Bar */}
      <div className="bg-slate-50 border-b border-slate-200 p-2 sm:px-4 md:px-6 shrink-0 flex justify-center md:justify-end items-center w-full">
        <div className="grid grid-cols-4 md:flex bg-slate-200/50 p-1 rounded-md border border-slate-200 w-full md:w-auto gap-1 md:gap-0">
           {(['₹', '$', '€', '£'] as CurrencySymbol[]).map(sym => (
             <button
               key={sym}
               onClick={() => handleCurrencyChange(sym)}
               className={`px-1 sm:px-3 md:px-4 py-1.5 md:py-1 text-xs font-semibold rounded transition-colors flex justify-center items-center ${
                 inputs.currencySymbol === sym
                   ? 'bg-white shadow-sm text-slate-800'
                   : 'text-slate-500 hover:text-slate-700 font-medium'
               }`}
             >
               <span className="sm:hidden">{sym}</span>
               <span className="hidden sm:inline">{sym} {sym === '₹' ? 'INR' : sym === '$' ? 'USD' : sym === '€' ? 'EUR' : 'GBP'}</span>
             </button>
           ))}
        </div>
      </div>

      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 md:px-6 py-3 shrink-0 flex flex-col md:flex-row md:items-center justify-between gap-4 w-full">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-1.5 rounded-lg text-white shrink-0">
             <Building size={20} />
          </div>
          <h1 className="font-bold text-base md:text-lg tracking-tight">Real Estate Leverage & Scenario Builder</h1>
        </div>
        
        <div className="flex items-center gap-2 md:gap-3 w-full md:w-auto justify-start md:justify-end overflow-x-auto no-scrollbar">
          <button
            onClick={handleReset}
            className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold py-2 px-3 md:px-4 rounded-md flex items-center justify-center gap-2 transition-colors shrink-0 flex-1 md:flex-none"
          >
            <RotateCcw size={14} strokeWidth={2.5} />
            <span className="hidden md:inline">Reset Defaults</span>
            <span className="md:hidden">Reset</span>
          </button>
          
          <button
            onClick={handleExport}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 px-3 md:px-4 rounded-md flex items-center justify-center gap-2 transition-colors shrink-0 flex-1 md:flex-none"
          >
            <Download size={14} strokeWidth={2.5} />
            <span className="hidden md:inline">Export to Excel (.xlsx)</span>
            <span className="md:hidden">Export</span>
          </button>
        </div>
      </header>
      
      {/* Tabs */}
      <div className="bg-white border-b border-slate-200 px-4 md:px-6 flex gap-4 md:gap-6 shrink-0 overflow-x-auto no-scrollbar">
        <button 
          onClick={() => setActiveTab('calculator')} 
          className={`py-3 text-sm font-bold border-b-2 transition-colors outline-none ${activeTab === 'calculator' ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Calculator
        </button>
        <button 
          onClick={() => setActiveTab('about')} 
          className={`py-3 text-sm font-bold border-b-2 transition-colors outline-none ${activeTab === 'about' ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          About
        </button>
        <button 
          onClick={() => setActiveTab('resources')} 
          className={`py-3 text-sm font-bold border-b-2 transition-colors outline-none ${activeTab === 'resources' ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Resources
        </button>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative bg-slate-50 min-h-0">
        <div className="flex-1 flex flex-col relative min-h-0">
          {activeTab === 'calculator' && (
            <div className="flex-1 flex flex-col md:flex-row relative min-h-0 overflow-y-auto md:overflow-hidden">
              <aside className="w-full md:w-80 bg-white border-b md:border-b-0 md:border-r border-slate-200 shrink-0 p-4 flex flex-col gap-5 h-auto md:h-full md:overflow-y-auto md:overflow-x-hidden">
                 <Sidebar inputs={inputs} setInputs={setInputs} results={results} />
              </aside>
              <section className="flex-1 flex flex-col bg-slate-50 h-auto shrink-0 md:shrink md:h-full md:min-h-0">
                 <div className="flex-1 p-4 flex flex-col gap-4 relative md:overflow-y-auto">
                   <Dashboard inputs={inputs} results={results} />
                 </div>
               </section>
            </div>
          )}
          
          {activeTab === 'resources' && (
            <div className="flex-1 p-4 md:p-6 bg-slate-50 overflow-y-auto">
              <div className="max-w-4xl mx-auto w-full">
              <h2 className="text-2xl font-bold text-slate-800 mb-6">Related Resources</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <a href="https://www.youtube.com/results?search_query=real+estate+leverage" target="_blank" rel="noopener noreferrer" className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow group">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">Understanding Real Estate Leverage</h3>
                    <ExternalLink size={16} className="text-slate-400 group-hover:text-indigo-600 shrink-0 ml-2 mt-0.5" />
                  </div>
                  <p className="text-sm text-slate-600">A comprehensive guide on how leverage works in real estate investing and how to maximize your returns safely.</p>
                </a>
                <a href="https://www.youtube.com/results?search_query=calculate+roi+xirr+real+estate" target="_blank" rel="noopener noreferrer" className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow group">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">How to Calculate ROI and XIRR</h3>
                    <ExternalLink size={16} className="text-slate-400 group-hover:text-indigo-600 shrink-0 ml-2 mt-0.5" />
                  </div>
                  <p className="text-sm text-slate-600">Learn the math behind Internal Rate of Return (IRR/XIRR) and why it's the best metric for multi-year cash flows.</p>
                </a>
                <a href="https://www.youtube.com/results?search_query=analyzing+rental+properties" target="_blank" rel="noopener noreferrer" className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow group">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">Analyzing Rental Properties</h3>
                    <ExternalLink size={16} className="text-slate-400 group-hover:text-indigo-600 shrink-0 ml-2 mt-0.5" />
                  </div>
                  <p className="text-sm text-slate-600">Deep dive into estimating vacancy rates, maintenance expenses, and projecting rent growth over time.</p>
                </a>
              </div>
              </div>
            </div>
          )}

          {activeTab === 'about' && (
            <div className="flex-1 p-4 md:p-6 bg-slate-50 overflow-y-auto">
              <div className="max-w-4xl mx-auto w-full bg-white border border-slate-200 rounded-xl p-6 md:p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-slate-800 mb-6">About the Tool</h2>
              <div className="prose prose-slate max-w-none space-y-6">
                <p className="text-slate-600 leading-relaxed">
                  Real estate leverage is one of the most powerful wealth engines available, yet standard return metrics rarely tell the whole story. When you put 20% down (for instance, 20 Lakhs on a 1 Crore home) and the property appreciates by 10 Lakhs, your profit isn't a simple 10%, it's a 50% return on your actual out-of-pocket capital.
                </p>
                <p className="text-slate-600 leading-relaxed">
                  However, evaluating real estate gets complex when you factor in fluctuating rental income, compounding rent escalations, HOA fees, and monthly EMI outlays. Some years you cash-flow negative; other years tenant rent pays down your principal and leaves a surplus. In reality, a leveraged property functions like a multi-way SIP. Simple ROI formulas fail here, which is why this tool calculates true XIRR (Extended Internal Rate of Return) to reveal your exact annualized yield. Use this builder to test multiple scenarios, and then export a custom Excel sheet featuring a live "Actuals Tracker" to log real-world monthly cash flows post-purchase.
                </p>
                
                <h3 className="text-lg font-bold text-slate-800 mt-8 mb-4">Note & Financial Assumptions</h3>
                <div className="bg-blue-50/50 p-4 rounded border border-blue-100">
                  <p className="text-slate-600 text-sm leading-relaxed">
                    <strong className="text-slate-800">Important Note:</strong> This tool provides a directional, nominal projection to help you compare scenarios. It assumes a fixed interest rate across the loan tenure and does not explicitly adjust for inflation or the Time Value of Money (TVM). To track your live, inflation-adjusted performance post-purchase, log your actual monthly rent, unexpected repairs, and floating interest updates into the exported Excel tracker to automatically generate your realized XIRR over time.
                  </p>
                </div>
              </div>
            </div>
            </div>
          )}
        </div>

        {/* Global Footer */}
        <div className="pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] px-4 text-center text-xs text-slate-500 shrink-0 border-t border-slate-200 bg-white w-full z-10">
           <p className="font-semibold text-slate-600">Crafted with love & AI by Krishna Pethaperumal. Replace 'trust me bro' social media hype with real XIRR math before you sign the deed</p>
           <p className="mt-1 flex items-center justify-center gap-4 flex-wrap text-[11px]">
             <a href="https://linkedin.com/in/chezkrish" target="_blank" rel="noopener noreferrer" className="hover:text-indigo-600 flex items-center gap-1 transition-colors">
               <Linkedin size={12} /> chezkrish
             </a>
             <a href="mailto:krishna.pethaperumal@gmail.com" className="hover:text-indigo-600 flex items-center gap-1 transition-colors">
               <Mail size={12} /> krishna.pethaperumal@gmail.com
             </a>
           </p>
        </div>
      </main>
    </div>
  );
}
