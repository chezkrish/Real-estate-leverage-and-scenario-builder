import React, { useState, useMemo } from 'react';
import { CurrencySymbol, Inputs } from './types';
import { calculateFinancials, exportToExcel } from './utils';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Download, ExternalLink, RotateCcw, Linkedin, Mail } from 'lucide-react';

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

  const tabs: { id: 'calculator' | 'about' | 'resources'; label: string }[] = [
    { id: 'calculator', label: 'Calculator' },
    { id: 'about', label: 'About' },
    { id: 'resources', label: 'Resources' },
  ];

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-[#FBF8F1] text-[#1C1917] font-sans select-none relative overflow-hidden">
      {/* Header */}
      <header className="border-b border-[#DED6C6] bg-[#FBF8F1]/95 backdrop-blur-sm shrink-0 z-30">
        <div className="w-full px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-8">
          <h1
            onClick={() => setActiveTab('calculator')}
            className="font-serif text-lg sm:text-2xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap truncate min-w-0 cursor-pointer"
          >
            Real Estate Leverage & Scenario Builder
          </h1>

          <nav aria-label="Primary sections" className="hidden md:flex items-center gap-7 shrink-0">
            {tabs.map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-1.5 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B83B28] ${
                    isActive
                      ? 'border-[#B83B28] text-[#1C1917]'
                      : 'border-transparent text-[#6B6459] hover:text-[#1C1917]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#B83B28] hover:bg-[#9D301F] rounded transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B83B28]"
            >
              <Download size={15} aria-hidden="true" />
              <span className="hidden sm:inline">Export to Excel (.xlsx)</span>
              <span className="sm:hidden">Export</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Strip */}
        <nav aria-label="Mobile sections" className="md:hidden border-t border-[#DED6C6] px-3 sm:px-4 flex items-center gap-6 overflow-x-auto no-scrollbar">
          {tabs.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  isActive
                    ? 'border-[#B83B28] text-[#1C1917]'
                    : 'border-transparent text-[#6B6459]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Utility Sub-Bar: Currency & Reset */}
      <div className="border-b border-[#DED6C6] bg-[#F3EDE0]/60 px-3 sm:px-6 py-2 shrink-0 flex items-center justify-between gap-2 w-full">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs text-[#6B6459] hidden sm:inline shrink-0">Currency</span>
          <div className="inline-grid grid-cols-4 sm:flex bg-[#FBF8F1] p-1 rounded border border-[#DED6C6] gap-0.5">
            {(['₹', '$', '€', '£'] as CurrencySymbol[]).map(sym => (
              <button
                key={sym}
                type="button"
                onClick={() => handleCurrencyChange(sym)}
                className={`px-2 sm:px-3 py-1 text-xs font-medium rounded transition-colors flex justify-center items-center whitespace-nowrap cursor-pointer ${
                  inputs.currencySymbol === sym
                    ? 'bg-[#1C1917] text-[#FBF8F1] shadow-xs'
                    : 'text-[#6B6459] hover:text-[#1C1917]'
                }`}
              >
                <span className="sm:hidden font-mono">{sym}</span>
                <span className="hidden sm:inline font-mono">
                  {sym} {sym === '₹' ? 'INR' : sym === '$' ? 'USD' : sym === '€' ? 'EUR' : 'GBP'}
                </span>
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 border border-[#DED6C6] bg-[#FBF8F1] hover:bg-white rounded text-xs font-medium text-[#1C1917] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#B83B28]"
        >
          <RotateCcw size={13} className="text-[#6B6459]" aria-hidden="true" />
          <span className="hidden sm:inline">Reset Defaults</span>
          <span className="sm:hidden">Reset</span>
        </button>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative bg-[#FBF8F1] min-h-0">
        <div className="flex-1 flex flex-col relative min-h-0">
          {activeTab === 'calculator' && (
            <div className="flex-1 flex flex-col md:flex-row relative min-h-0 overflow-y-auto md:overflow-hidden">
              <aside className="w-full md:w-[340px] lg:w-[356px] bg-[#F3EDE0]/35 border-b md:border-b-0 md:border-r border-[#DED6C6] shrink-0 p-3 sm:p-4 flex flex-col gap-3.5 sm:gap-4 h-auto md:h-full md:overflow-y-auto md:overflow-x-hidden">
                <Sidebar inputs={inputs} setInputs={setInputs} results={results} />
              </aside>
              <section className="flex-1 flex flex-col bg-[#FBF8F1] h-auto shrink-0 md:shrink md:h-full md:min-h-0 min-w-0">
                <div className="flex-1 p-3 sm:p-5 lg:p-6 flex flex-col gap-4 sm:gap-5 relative md:overflow-y-auto">
                  <Dashboard inputs={inputs} results={results} />
                </div>
              </section>
            </div>
          )}

          {activeTab === 'resources' && (
            <div className="flex-1 p-4 sm:p-6 lg:p-8 bg-[#FBF8F1] overflow-y-auto">
              <div className="max-w-4xl mx-auto w-full">
                <div className="pb-4 border-b border-[#DED6C6] mb-6">
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] tracking-tight">Related Resources</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <a href="https://www.youtube.com/results?search_query=real+estate+leverage" target="_blank" rel="noopener noreferrer" className="bg-white p-5 rounded-md border border-[#DED6C6] hover:border-[#1C1917] transition-colors group">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-base text-[#1C1917] group-hover:text-[#B83B28] transition-colors">Understanding Real Estate Leverage</h3>
                      <ExternalLink size={16} className="text-[#6B6459] group-hover:text-[#B83B28] shrink-0 ml-2 mt-0.5 transition-colors" />
                    </div>
                    <p className="text-sm text-[#6B6459] leading-relaxed">A comprehensive guide on how leverage works in real estate investing and how to maximize your returns safely.</p>
                  </a>
                  <a href="https://www.youtube.com/results?search_query=calculate+roi+xirr+real+estate" target="_blank" rel="noopener noreferrer" className="bg-white p-5 rounded-md border border-[#DED6C6] hover:border-[#1C1917] transition-colors group">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-base text-[#1C1917] group-hover:text-[#B83B28] transition-colors">How to Calculate ROI and XIRR</h3>
                      <ExternalLink size={16} className="text-[#6B6459] group-hover:text-[#B83B28] shrink-0 ml-2 mt-0.5 transition-colors" />
                    </div>
                    <p className="text-sm text-[#6B6459] leading-relaxed">Learn the math behind Internal Rate of Return (IRR/XIRR) and why it's the best metric for multi-year cash flows.</p>
                  </a>
                  <a href="https://www.youtube.com/results?search_query=analyzing+rental+properties" target="_blank" rel="noopener noreferrer" className="bg-white p-5 rounded-md border border-[#DED6C6] hover:border-[#1C1917] transition-colors group">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-base text-[#1C1917] group-hover:text-[#B83B28] transition-colors">Analyzing Rental Properties</h3>
                      <ExternalLink size={16} className="text-[#6B6459] group-hover:text-[#B83B28] shrink-0 ml-2 mt-0.5 transition-colors" />
                    </div>
                    <p className="text-sm text-[#6B6459] leading-relaxed">Deep dive into estimating vacancy rates, maintenance expenses, and projecting rent growth over time.</p>
                  </a>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'about' && (
            <div className="flex-1 p-4 sm:p-6 lg:p-8 bg-[#FBF8F1] overflow-y-auto">
              <div className="max-w-4xl mx-auto w-full bg-white border border-[#DED6C6] rounded-md p-6 md:p-8">
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] tracking-tight pb-4 border-b border-[#DED6C6] mb-6">About the Tool</h2>
                <div className="space-y-5 text-sm sm:text-base">
                  <p className="text-[#6B6459] leading-relaxed">
                    Real estate leverage is one of the most powerful wealth engines available, yet standard return metrics rarely tell the whole story. When you put 20% down (for instance, 20 Lakhs on a 1 Crore home) and the property appreciates by 10 Lakhs, your profit isn't a simple 10%, it's a 50% return on your actual out-of-pocket capital.
                  </p>
                  <p className="text-[#6B6459] leading-relaxed">
                    However, evaluating real estate gets complex when you factor in fluctuating rental income, compounding rent escalations, HOA fees, and monthly EMI outlays. Some years you cash-flow negative; other years tenant rent pays down your principal and leaves a surplus. In reality, a leveraged property functions like a multi-way SIP. Simple ROI formulas fail here, which is why this tool calculates true XIRR (Extended Internal Rate of Return) to reveal your exact annualized yield. Use this builder to test multiple scenarios, and then export a custom Excel sheet featuring a live "Actuals Tracker" to log real-world monthly cash flows post-purchase.
                  </p>

                  <h3 className="font-serif text-2xl font-semibold text-[#1C1917] pt-4 border-t border-[#DED6C6]">Note & Financial Assumptions</h3>
                  <div className="bg-[#F3EDE0]/60 p-4 rounded border border-[#DED6C6]">
                    <p className="text-[#6B6459] text-sm leading-relaxed">
                      <strong className="text-[#1C1917] font-semibold">Important Note:</strong> This tool provides a directional, nominal projection to help you compare scenarios. It assumes a fixed interest rate across the loan tenure and does not explicitly adjust for inflation or the Time Value of Money (TVM). To track your live, inflation-adjusted performance post-purchase, log your actual monthly rent, unexpected repairs, and floating interest updates into the exported Excel tracker to automatically generate your realized XIRR over time.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Global Footer */}
        <footer className="pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] px-4 text-center text-xs text-[#6B6459] shrink-0 border-t border-[#DED6C6] bg-[#F3EDE0]/50 w-full z-10">
          <p className="font-medium text-[#1C1917]">Crafted with love & AI by Krishna Pethaperumal. Replace 'trust me bro' social media hype with real XIRR math before you sign the deed</p>
          <p className="mt-1 flex items-center justify-center gap-4 flex-wrap text-[11px]">
            <a href="https://linkedin.com/in/chezkrish" target="_blank" rel="noopener noreferrer" className="text-[#1C1917] underline decoration-[#B83B28] underline-offset-4 hover:text-[#B83B28] inline-flex items-center gap-1 transition-colors">
              <Linkedin size={12} /> chezkrish
            </a>
            <a href="mailto:krishna.pethaperumal@gmail.com" className="text-[#1C1917] underline decoration-[#B83B28] underline-offset-4 hover:text-[#B83B28] inline-flex items-center gap-1 transition-colors">
              <Mail size={12} /> krishna.pethaperumal@gmail.com
            </a>
          </p>
        </footer>
      </main>
    </div>
  );
}
