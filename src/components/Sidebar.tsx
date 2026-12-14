import React, { useState, useEffect } from 'react';
import { Inputs, CurrencySymbol } from '../types';
import { formatCurrency } from '../utils';
import { Info } from 'lucide-react';

interface SidebarProps {
  inputs: Inputs;
  setInputs: React.Dispatch<React.SetStateAction<Inputs>>;
  results: any;
}

const Tooltip = ({ text, align = 'left' }: { text: string, align?: 'left' | 'right' }) => (
  <div className="group relative flex items-center ml-1 z-50">
    <Info size={12} className="text-slate-400 cursor-pointer hover:text-slate-600" />
    <div className={`pointer-events-none absolute top-full mt-1 w-48 opacity-0 transition-opacity group-hover:opacity-100 bg-slate-800 text-white text-[10px] rounded p-2 z-[999] shadow-lg font-normal tracking-normal normal-case ${align === 'right' ? '-right-2 md:right-auto md:-left-2 text-right md:text-left' : '-left-2 text-left'}`}>
      {text}
      <div className={`absolute bottom-full border-4 border-transparent border-b-slate-800 ${align === 'right' ? 'right-3 md:right-auto md:left-3' : 'left-3'}`}></div>
    </div>
  </div>
);

const Section = ({ title, children }: { title: string, children: React.ReactNode }) => (
  <div className="flex flex-col border border-slate-100 rounded-xl bg-white shadow-sm relative shrink-0">
    <div className="bg-slate-50 px-3 py-2 border-b border-slate-100 rounded-t-xl">
      <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">{title}</h2>
    </div>
    <div className="p-3 flex flex-col gap-3">
      {children}
    </div>
  </div>
);

const InputSlider = ({ 
  label, 
  name, 
  min, 
  max, 
  step, 
  prefix = "", 
  suffix = "",
  inputs,
  handleNumberChange,
  value,
  onChange,
  tooltip
}: { 
  label: string;
  name?: keyof Inputs;
  min: number;
  max: number;
  step: number;
  prefix?: string;
  suffix?: string;
  inputs?: Inputs;
  handleNumberChange?: (name: string, value: string) => void;
  value?: number;
  onChange?: (value: string) => void;
  tooltip?: string;
}) => {
  const val = value !== undefined ? value : (name && inputs ? inputs[name] : 0);
  const displayVal = val === '' ? '' : Number(val);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (onChange) onChange(e.target.value);
    else if (handleNumberChange && name) handleNumberChange(name, e.target.value);
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between items-center flex-wrap gap-x-2 gap-y-1">
        <label className="text-[10px] font-semibold text-slate-500 flex items-center gap-1 shrink-0">
          {label}
          {tooltip && <Tooltip text={tooltip} />}
        </label>
        <div className="flex items-center bg-slate-100 px-1.5 py-0.5 rounded focus-within:ring-1 focus-within:ring-indigo-400 border border-transparent">
          {prefix && <span className="text-[10px] sm:text-xs font-bold text-slate-500 shrink-0">{prefix}</span>}
          <input 
            type="number"
            value={val}
            onChange={handleInput}
            className="w-16 bg-transparent text-[10px] sm:text-xs font-bold text-slate-700 outline-none text-right [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          {suffix && <span className="text-[10px] sm:text-xs font-bold text-slate-500 shrink-0 ml-0.5">{suffix}</span>}
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={displayVal}
        onChange={handleInput}
        className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 touch-pan-y"
      />
    </div>
  );
};

const InputField = ({ 
  label, 
  name, 
  prefix = "", 
  suffix = "",
  inputs,
  handleNumberChange,
  tooltip,
  tooltipAlign = "left"
}: { 
  label: string;
  name: keyof Inputs;
  prefix?: string;
  suffix?: string;
  inputs: Inputs;
  handleNumberChange: (name: string, value: string) => void;
  tooltip?: string;
  tooltipAlign?: 'left' | 'right';
}) => (
  <div className="flex flex-col gap-1">
    <label className="text-[10px] font-semibold text-slate-500 flex items-center gap-1 flex-wrap">
      {label}
      {tooltip && <Tooltip text={tooltip} align={tooltipAlign} />}
    </label>
    <div className="relative">
      {prefix && (
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2">
          <span className="text-slate-500 text-xs font-medium">{prefix}</span>
        </div>
      )}
      <input
        type="number"
        value={inputs[name] as string}
        onChange={(e) => handleNumberChange(name, e.target.value)}
        className={`block w-full border border-slate-200 rounded px-2 py-1 text-xs focus:ring-1 focus:ring-indigo-400 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${prefix ? 'pl-6' : ''} ${suffix ? 'pr-6' : ''}`}
      />
      {suffix && (
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
          <span className="text-slate-500 text-xs font-medium">{suffix}</span>
        </div>
      )}
    </div>
  </div>
);

const InputDate = ({ 
  label, 
  name, 
  inputs,
  setInputs,
  tooltip
}: { 
  label: string;
  name: keyof Inputs;
  inputs: Inputs;
  setInputs: React.Dispatch<React.SetStateAction<Inputs>>;
  tooltip?: string;
}) => (
  <div className="mb-3 last:mb-0">
    <div className="flex justify-between items-center mb-1">
      <label className="text-[10px] font-semibold text-slate-500 flex items-center gap-1 flex-wrap">
        {label}
        {tooltip && <Tooltip text={tooltip} />}
      </label>
    </div>
    <div className="relative">
      <input
        type="date"
        value={inputs[name] as string}
        onChange={(e) => setInputs(prev => ({ ...prev, [name]: e.target.value }))}
        className="block w-full border border-slate-200 rounded px-2 py-1 text-xs focus:ring-1 focus:ring-indigo-400 outline-none"
      />
    </div>
  </div>
);

const DerivedInput = ({
  label,
  value,
  onChange,
  currencySymbol,
  tooltip
}: {
  label: string;
  value: number;
  onChange: (val: string) => void;
  currencySymbol: CurrencySymbol;
  tooltip?: string;
}) => {
  const [localVal, setLocalVal] = useState<string>(value.toString());
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isFocused && Number(localVal) !== value && localVal !== '') {
      setLocalVal(value.toString());
    }
  }, [value, isFocused]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVal = e.target.value;
    setLocalVal(newVal);
    onChange(newVal);
  };

  return (
    <div className="flex flex-col gap-1">
      <label className="text-[10px] font-semibold text-slate-500 flex items-center gap-1 flex-wrap">
        {label}
        {tooltip && <Tooltip text={tooltip} />}
      </label>
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2">
          <span className="text-slate-500 text-xs font-medium">{currencySymbol}</span>
        </div>
        <input
          type="number"
          value={isFocused ? localVal : value}
          onChange={handleChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            setIsFocused(false);
            setLocalVal(value.toString());
          }}
          className="block w-full border border-slate-200 rounded px-2 py-1 text-xs focus:ring-1 focus:ring-indigo-400 outline-none pl-6 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        />
      </div>
    </div>
  );
};

export const Sidebar: React.FC<SidebarProps> = ({ inputs, setInputs, results }) => {
  const handleNumberChange = (name: string, value: string) => {
    setInputs(prev => ({
      ...prev,
      [name]: value === '' ? '' : Number(value)
    }));
  };

  return (
    <>
      <Section title="Property Specs">
        <InputDate label="Start Date" name="startDate" inputs={inputs} setInputs={setInputs} tooltip="The date your investment begins. Used for projection dates." />
        <InputSlider 
           label="Square Footage" 
           name="sq_ft" 
           min={100} max={10000} step={100} 
           suffix=" sq ft"
           inputs={inputs}
           handleNumberChange={handleNumberChange}
           tooltip="Total area of the property. Affects base purchase price."
        />
        <InputSlider 
           label="Price per Sq. Ft." 
           name="price_per_sq_ft_current" 
           min={1000} max={25000} step={100}
           prefix={inputs.currencySymbol} 
           inputs={inputs}
           handleNumberChange={handleNumberChange}
           tooltip="Current market price per square foot."
        />
        <div className="grid grid-cols-2 gap-2 mt-2">
          <InputField label="Closing Cost %" name="closingCostPct" inputs={inputs} handleNumberChange={handleNumberChange} tooltip="Taxes, registration, & broker fees." />
          <InputField label="Other Upfront Costs" name="otherUpfrontCosts" prefix={inputs.currencySymbol} inputs={inputs} handleNumberChange={handleNumberChange} tooltip="Fixed costs like interiors or repairs." tooltipAlign="right" />
        </div>
        <div className="p-2 bg-indigo-50 border border-indigo-100 rounded mt-2">
          <div className="flex items-center">
            <p className="text-[10px] text-indigo-400 font-bold uppercase">Total Purchase Price</p>
            <Tooltip text="Base Price (Square Footage x Price per Sq. Ft.) + Closing Costs + Other Upfront Costs" />
          </div>
          <p className="text-sm font-bold text-indigo-900 mt-0.5">
            {formatCurrency(results.purchasePrice + (results.purchasePrice * (Number(inputs.closingCostPct) || 0) / 100) + (Number(inputs.otherUpfrontCosts) || 0), inputs.currencySymbol)}
          </p>
        </div>
      </Section>

      <Section title="Financing">
        <div className="space-y-4 mb-4">
          <DerivedInput
            label="Loan Amount"
            value={Number(inputs.loanAmount) || 0}
            onChange={(valStr) => {
              if (valStr === '') {
                setInputs(prev => ({ ...prev, loanAmount: '' }));
              } else {
                setInputs(prev => ({ ...prev, loanAmount: Number(valStr) }));
              }
            }}
            currencySymbol={inputs.currencySymbol}
            tooltip="The principal amount borrowed from the bank. It is usually about 80%-90% of the market value."
          />
          
          <DerivedInput
            label="Down Payment"
            value={Math.round(results.purchasePrice + (results.purchasePrice * (Number(inputs.closingCostPct) || 0) / 100) + (Number(inputs.otherUpfrontCosts) || 0) - (Number(inputs.loanAmount) || 0))}
            onChange={(valStr) => {
              const totalPP = results.purchasePrice + (results.purchasePrice * (Number(inputs.closingCostPct) || 0) / 100) + (Number(inputs.otherUpfrontCosts) || 0);
              if (valStr === '') {
                setInputs(prev => ({ ...prev, loanAmount: totalPP }));
              } else {
                const val = Number(valStr);
                setInputs(prev => ({ ...prev, loanAmount: totalPP - val }));
              }
            }}
            currencySymbol={inputs.currencySymbol}
            tooltip="Cash paid upfront. Initial Cash Outlay includes this + closing costs."
          />
          
          <InputSlider
             label="Down Payment %"
             value={Math.round(results.downPaymentPct * 100) / 100}
             onChange={(valStr) => {
                const pct = Number(valStr);
                const totalPP = results.purchasePrice + (results.purchasePrice * (Number(inputs.closingCostPct) || 0) / 100) + (Number(inputs.otherUpfrontCosts) || 0);
                const loanAmt = totalPP * (1 - pct / 100);
                setInputs(prev => ({ ...prev, loanAmount: loanAmt }));
             }}
             min={0} max={100} step={1}
             suffix="%"
             tooltip="Percentage of Total Purchase Price paid as down payment."
          />
        </div>
        
        <InputSlider 
           label="Interest Rate" 
           name="interestRateAnnual" 
           min={0} max={20} step={0.1} 
           suffix="%"
           inputs={inputs}
           handleNumberChange={handleNumberChange}
           tooltip="Annual interest rate charged on the loan."
        />
        <div className="mt-2">
          <InputField label="Tenure (Yrs)" name="loanTenureYears" inputs={inputs} handleNumberChange={handleNumberChange} tooltip="Duration of the loan in years." />
        </div>
        <div className="p-2 bg-indigo-50 border border-indigo-100 rounded mt-2">
          <div className="flex items-center">
            <p className="text-[10px] text-indigo-400 font-bold uppercase">Monthly EMI</p>
            <Tooltip text="Equated Monthly Installment. The fixed amount paid monthly to clear the loan." />
          </div>
          <p className="text-sm font-bold text-indigo-900 mt-0.5">
            {formatCurrency(results.emi, inputs.currencySymbol)}
          </p>
        </div>
      </Section>

      <Section title="Operations">
        <InputSlider 
           label="Initial Monthly Rent" 
           name="monthlyRentInitial" 
           min={5000} max={200000} step={1000}
           prefix={inputs.currencySymbol} 
           inputs={inputs}
           handleNumberChange={handleNumberChange}
           tooltip="Expected rental income in Year 1. Preferably post tax rent."
        />
        <InputSlider 
           label="Rent Increase %" 
           name="rentAppreciationAnnual" 
           min={0} max={15} step={0.5} 
           suffix="%"
           inputs={inputs}
           handleNumberChange={handleNumberChange}
           tooltip="Expected annual growth in rental income."
        />
        <div className="space-y-1.5 text-xs bg-slate-50 p-2 rounded">
           <div className="flex justify-between">
             <span className="text-slate-500">Vacancy Rate</span>
             <span className="font-semibold text-slate-700">{Number(inputs.vacancyRate)||0}%</span>
           </div>
           <div className="flex justify-between mt-1">
             <span className="text-slate-500">Monthly Expenses</span>
             <span className="font-semibold text-slate-700">{formatCurrency(Number(inputs.monthlyExpensesInitial)||0, inputs.currencySymbol)}</span>
           </div>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <InputField label="Vacancy %" name="vacancyRate" inputs={inputs} handleNumberChange={handleNumberChange} tooltip="Percentage of time the property might stay unrented." />
          <InputField label="Expenses/Mo" name="monthlyExpensesInitial" prefix={inputs.currencySymbol} inputs={inputs} handleNumberChange={handleNumberChange} tooltip="Maintenance, HOA, and management fees." tooltipAlign="right" />
        </div>
        <div className="mt-2">
           <InputSlider
              label="Property Apprec. %"
              name="propertyAppreciation"
              min={0} max={15} step={0.5}
              suffix="%"
             inputs={inputs}
             handleNumberChange={handleNumberChange}
             tooltip="Expected annual growth in property value."
          />
        </div>
      </Section>
    </>
  );
}
