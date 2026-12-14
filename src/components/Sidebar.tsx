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
  <div className="group relative flex items-center ml-1 z-50 shrink-0">
    <Info size={12} className="text-[#6B6459] cursor-pointer hover:text-[#1C1917] transition-colors" />
    <div className={`pointer-events-none absolute top-full mt-1.5 w-48 max-w-[calc(100vw-2rem)] opacity-0 transition-opacity group-hover:opacity-100 bg-[#1C1917] text-[#FBF8F1] text-[11px] leading-snug rounded p-2.5 z-[999] shadow-lg font-normal tracking-normal normal-case ${align === 'right' ? 'right-0 text-left' : '-left-2 text-left'}`}>
      {text}
      <div className={`absolute bottom-full border-4 border-transparent border-b-[#1C1917] ${align === 'right' ? 'right-1.5' : 'left-3'}`}></div>
    </div>
  </div>
);

const Section = ({ title, children }: { title: string, children: React.ReactNode }) => (
  <div className="flex flex-col border border-[#DED6C6] rounded-md bg-white relative shrink-0">
    <div className="bg-[#F3EDE0]/55 px-3 py-2 sm:px-3.5 sm:py-2.5 border-b border-[#DED6C6] rounded-t-md">
      <h2 className="font-serif text-base font-semibold text-[#1C1917]">{title}</h2>
    </div>
    <div className="p-3 sm:p-3.5 flex flex-col gap-3 sm:gap-3.5">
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
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between items-center flex-wrap gap-x-2 gap-y-1">
        <label className="text-xs font-medium text-[#6B6459] flex items-center gap-1 shrink-0">
          {label}
          {tooltip && <Tooltip text={tooltip} />}
        </label>
        <div className="flex items-center bg-[#FBF8F1] px-2 py-1 rounded border border-[#DED6C6] focus-within:border-[#1C1917] transition-colors">
          {prefix && <span className="text-xs font-mono font-medium text-[#6B6459] shrink-0">{prefix}</span>}
          <input 
            type="number"
            value={val}
            onChange={handleInput}
            className="w-16 bg-transparent text-xs font-mono tabular-nums font-medium text-[#1C1917] outline-none text-right [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          {suffix && <span className="text-xs font-mono font-medium text-[#6B6459] shrink-0 ml-0.5">{suffix}</span>}
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={displayVal}
        onChange={handleInput}
        className="w-full h-1.5 bg-[#F3EDE0] rounded-lg appearance-none cursor-pointer accent-[#B83B28] touch-pan-y"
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
  <div className="flex flex-col justify-between gap-1 min-w-0">
    <label className="text-[11px] font-medium text-[#6B6459] flex items-center gap-0.5 whitespace-nowrap min-w-0">
      <span className="truncate">{label}</span>
      {tooltip && <Tooltip text={tooltip} align={tooltipAlign} />}
    </label>
    <div className="relative">
      {prefix && (
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5">
          <span className="text-[#6B6459] text-xs font-mono font-medium">{prefix}</span>
        </div>
      )}
      <input
        type="number"
        value={inputs[name] as string}
        onChange={(e) => handleNumberChange(name, e.target.value)}
        className={`block w-full bg-[#FBF8F1] border border-[#DED6C6] rounded px-2.5 py-1.5 text-xs font-mono tabular-nums text-[#1C1917] focus:border-[#1C1917] outline-none transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${prefix ? 'pl-6' : ''} ${suffix ? 'pr-6' : ''}`}
      />
      {suffix && (
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5">
          <span className="text-[#6B6459] text-xs font-mono font-medium">{suffix}</span>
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
  <div className="mb-1 last:mb-0">
    <div className="flex justify-between items-center mb-1">
      <label className="text-xs font-medium text-[#6B6459] flex items-center gap-1 flex-wrap">
        {label}
        {tooltip && <Tooltip text={tooltip} />}
      </label>
    </div>
    <div className="relative">
      <input
        type="date"
        value={inputs[name] as string}
        onChange={(e) => setInputs(prev => ({ ...prev, [name]: e.target.value }))}
        className="block w-full bg-[#FBF8F1] border border-[#DED6C6] rounded px-2.5 py-1.5 text-xs font-mono tabular-nums text-[#1C1917] focus:border-[#1C1917] outline-none transition-colors"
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
      <label className="text-xs font-medium text-[#6B6459] flex items-center gap-1 flex-wrap">
        {label}
        {tooltip && <Tooltip text={tooltip} />}
      </label>
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5">
          <span className="text-[#6B6459] text-xs font-mono font-medium">{currencySymbol}</span>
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
          className="block w-full bg-[#FBF8F1] border border-[#DED6C6] rounded px-2.5 py-1.5 text-xs font-mono tabular-nums text-[#1C1917] focus:border-[#1C1917] outline-none transition-colors pl-6 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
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
        <div className="grid grid-cols-2 gap-2 mt-1 items-end">
          <InputField label="Closing Cost %" name="closingCostPct" inputs={inputs} handleNumberChange={handleNumberChange} tooltip="Taxes, registration, & broker fees." />
          <InputField label="Other Upfront Costs" name="otherUpfrontCosts" prefix={inputs.currencySymbol} inputs={inputs} handleNumberChange={handleNumberChange} tooltip="Fixed costs like interiors or repairs." tooltipAlign="right" />
        </div>
        <div className="p-3 bg-[#F3EDE0]/60 border border-[#DED6C6] rounded mt-1">
          <div className="flex items-center">
            <p className="text-xs text-[#6B6459] font-medium">Total Purchase Price</p>
            <Tooltip text="Base Price (Square Footage x Price per Sq. Ft.) + Closing Costs + Other Upfront Costs" />
          </div>
          <p className="text-base font-mono tabular-nums font-medium text-[#1C1917] mt-1">
            {formatCurrency(results.purchasePrice + (results.purchasePrice * (Number(inputs.closingCostPct) || 0) / 100) + (Number(inputs.otherUpfrontCosts) || 0), inputs.currencySymbol)}
          </p>
        </div>
      </Section>

      <Section title="Financing">
        <div className="space-y-3.5">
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
        <div>
          <InputField label="Tenure (Yrs)" name="loanTenureYears" inputs={inputs} handleNumberChange={handleNumberChange} tooltip="Duration of the loan in years." />
        </div>
        <div className="p-3 bg-[#F3EDE0]/60 border border-[#DED6C6] rounded mt-1">
          <div className="flex items-center">
            <p className="text-xs text-[#6B6459] font-medium">Monthly EMI</p>
            <Tooltip text="Equated Monthly Installment. The fixed amount paid monthly to clear the loan." />
          </div>
          <p className="text-base font-mono tabular-nums font-medium text-[#1C1917] mt-1">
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
        <div className="space-y-1.5 text-xs bg-[#FBF8F1] border border-[#DED6C6] p-2.5 rounded">
           <div className="flex justify-between">
             <span className="text-[#6B6459]">Vacancy Rate</span>
             <span className="font-mono tabular-nums font-medium text-[#1C1917]">{Number(inputs.vacancyRate)||0}%</span>
           </div>
           <div className="flex justify-between pt-1 border-t border-[#DED6C6]/60">
             <span className="text-[#6B6459]">Monthly Expenses</span>
             <span className="font-mono tabular-nums font-medium text-[#1C1917]">{formatCurrency(Number(inputs.monthlyExpensesInitial)||0, inputs.currencySymbol)}</span>
           </div>
        </div>
        <div className="grid grid-cols-2 gap-2 items-end">
          <InputField label="Vacancy %" name="vacancyRate" inputs={inputs} handleNumberChange={handleNumberChange} tooltip="Percentage of time the property might stay unrented." />
          <InputField label="Expenses/Mo" name="monthlyExpensesInitial" prefix={inputs.currencySymbol} inputs={inputs} handleNumberChange={handleNumberChange} tooltip="Maintenance, HOA, and management fees." tooltipAlign="right" />
        </div>
        <div>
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
