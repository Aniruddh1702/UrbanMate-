'use client';

import React, { useState } from 'react';
import { 
  Calculator, 
  CheckCircle2, 
  TrendingUp, 
  Sparkles, 
  PieChart, 
  Coins, 
  Coffee, 
  ShieldCheck, 
  ArrowRight 
} from 'lucide-react';

interface LivingCostCalculatorProps {
  initialRent?: number;
  onApplyBudget?: (budget: number) => void;
}

export default function LivingCostCalculator({ 
  initialRent = 10500,
  onApplyBudget 
}: LivingCostCalculatorProps) {
  const [rent, setRent] = useState(initialRent);
  const [foodOption, setFoodOption] = useState<'mess_included' | 'tiffin_subscription' | 'cooking'>('tiffin_subscription');
  const [transitOption, setTransitOption] = useState<'walking' | 'bmtc_pass' | 'metro_daily' | 'cabs'>('bmtc_pass');
  const [includeLaundry, setIncludeLaundry] = useState(true);
  const [includeWater, setIncludeWater] = useState(true);
  const [lifestyleTier, setLifestyleTier] = useState<'custom' | 'saver' | 'balanced' | 'executive'>('balanced');

  // Preset setter
  const applyPreset = (tier: 'saver' | 'balanced' | 'executive') => {
    setLifestyleTier(tier);
    if (tier === 'saver') {
      setRent(7500);
      setFoodOption('cooking');
      setTransitOption('bmtc_pass');
      setIncludeLaundry(false);
      setIncludeWater(true);
    } else if (tier === 'balanced') {
      setRent(10500);
      setFoodOption('tiffin_subscription');
      setTransitOption('metro_daily');
      setIncludeLaundry(true);
      setIncludeWater(true);
    } else {
      setRent(17500);
      setFoodOption('mess_included');
      setTransitOption('cabs');
      setIncludeLaundry(true);
      setIncludeWater(true);
    }
  };

  // Cost calculations
  const foodCost = foodOption === 'mess_included' ? 0 : foodOption === 'tiffin_subscription' ? 3200 : 2200;
  const transitCost = transitOption === 'walking' ? 0 : transitOption === 'bmtc_pass' ? 1200 : transitOption === 'metro_daily' ? 1800 : 3800;
  const utilitiesCost = (includeLaundry ? 850 : 0) + (includeWater ? 200 : 0) + 650; // laundry + water cans + electricity buffer
  const totalMonthlyCost = rent + foodCost + transitCost + utilitiesCost;

  // Percentage calculations
  const rentPct = Math.round((rent / totalMonthlyCost) * 100);
  const foodPct = Math.round((foodCost / totalMonthlyCost) * 100);
  const transitPct = Math.round((transitCost / totalMonthlyCost) * 100);
  const utilPct = 100 - rentPct - foodPct - transitPct;

  // Benchmark against Christ University student average (₹13,500)
  const campusAverage = 13500;
  const variance = Math.round(((totalMonthlyCost - campusAverage) / campusAverage) * 100);

  return (
    <div className="bg-white rounded-2xl border border-skyBrand-100 shadow-sm p-5 sm:p-7 space-y-6">
      {/* Header & Preset Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-skyBrand-50 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-skyBrand-500 to-lavenderBrand-500 text-white flex items-center justify-center font-bold shadow-xs">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-heading text-lg font-bold text-navyText">Semester Fiscal Simulator</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-skyBrand-100 text-skyBrand-700">
                Bengaluru Campus Index
              </span>
            </div>
            <p className="text-xs text-navyText-400 font-medium">Model your real monthly outlay across accommodation, mess, and transit</p>
          </div>
        </div>

        {/* 3 Quick Presets */}
        <div className="flex items-center gap-1.5 bg-skyBrand-50/70 p-1 rounded-xl border border-skyBrand-100 self-start sm:self-auto">
          <button
            onClick={() => applyPreset('saver')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
              lifestyleTier === 'saver'
                ? 'bg-skyBrand-500 text-white shadow-xs'
                : 'text-navyText-600 hover:text-navyText hover:bg-white'
            }`}
          >
            🌱 Saver
          </button>
          <button
            onClick={() => applyPreset('balanced')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
              lifestyleTier === 'balanced'
                ? 'bg-skyBrand-500 text-white shadow-xs'
                : 'text-navyText-600 hover:text-navyText hover:bg-white'
            }`}
          >
            ⭐ Balanced
          </button>
          <button
            onClick={() => applyPreset('executive')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
              lifestyleTier === 'executive'
                ? 'bg-skyBrand-500 text-white shadow-xs'
                : 'text-navyText-600 hover:text-navyText hover:bg-white'
            }`}
          >
            👑 Executive
          </button>
        </div>
      </div>

      {/* 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Interactive Controls (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Room Tariff Slider */}
          <div className="p-4 bg-skyBrand-50/40 rounded-xl border border-skyBrand-100/70 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-navyText flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-skyBrand-500" />
                Room Rent & Boarding (Monthly)
              </span>
              <span className="font-heading font-extrabold text-skyBrand-600 text-base">
                ₹{rent.toLocaleString('en-IN')}
              </span>
            </div>
            <input
              type="range"
              min="5000"
              max="25000"
              step="500"
              value={rent}
              onChange={(e) => {
                setRent(Number(e.target.value));
                setLifestyleTier('custom');
              }}
              className="w-full cursor-pointer h-2 bg-skyBrand-100 rounded-lg accent-skyBrand-500"
            />
            <div className="flex justify-between text-[11px] text-navyText-400 font-medium">
              <span>Triple Suite (₹5k-₹8k)</span>
              <span>Double Sharing (₹9k-₹14k)</span>
              <span>Private Studio (₹15k+)</span>
            </div>
          </div>

          {/* Food & Nutrition Plan */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-navyText flex items-center justify-between">
              <span>Campus Nutrition & Mess Plan</span>
              <span className="text-[11px] text-skyBrand-600 font-bold">
                {foodOption === 'mess_included' ? 'Included in Rent' : `+₹${foodCost.toLocaleString('en-IN')}/mo`}
              </span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setFoodOption('mess_included');
                  setLifestyleTier('custom');
                }}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  foodOption === 'mess_included'
                    ? 'border-skyBrand-500 bg-skyBrand-50 text-navyText shadow-xs'
                    : 'border-skyBrand-100 bg-white hover:bg-skyBrand-50/30 text-navyText-600'
                }`}
              >
                <div className="text-xs font-bold">PG Buffet</div>
                <div className="text-[10px] text-navyText-400">Included in Stay</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setFoodOption('tiffin_subscription');
                  setLifestyleTier('custom');
                }}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  foodOption === 'tiffin_subscription'
                    ? 'border-skyBrand-500 bg-skyBrand-50 text-navyText shadow-xs'
                    : 'border-skyBrand-100 bg-white hover:bg-skyBrand-50/30 text-navyText-600'
                }`}
              >
                <div className="text-xs font-bold">Tiffin Pass</div>
                <div className="text-[10px] text-navyText-400">₹3,200/mo Dabba</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setFoodOption('cooking');
                  setLifestyleTier('custom');
                }}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  foodOption === 'cooking'
                    ? 'border-skyBrand-500 bg-skyBrand-50 text-navyText shadow-xs'
                    : 'border-skyBrand-100 bg-white hover:bg-skyBrand-50/30 text-navyText-600'
                }`}
              >
                <div className="text-xs font-bold">Self-Cook</div>
                <div className="text-[10px] text-navyText-400">₹2,200/mo Groceries</div>
              </button>
            </div>
          </div>

          {/* Daily Commute Mode */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-navyText flex items-center justify-between">
              <span>Campus Transit & Movement</span>
              <span className="text-[11px] text-skyBrand-600 font-bold">
                {transitCost === 0 ? 'Free (Walking)' : `+₹${transitCost.toLocaleString('en-IN')}/mo`}
              </span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => {
                  setTransitOption('walking');
                  setLifestyleTier('custom');
                }}
                className={`p-2 rounded-xl border text-center transition-all ${
                  transitOption === 'walking'
                    ? 'border-skyBrand-500 bg-skyBrand-50 text-navyText font-bold shadow-xs'
                    : 'border-skyBrand-100 bg-white text-navyText-600 text-xs'
                }`}
              >
                <div className="text-xs">🚶 Walk/Cycle</div>
                <div className="text-[9px] text-emerald-600 font-bold">₹0/mo</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setTransitOption('bmtc_pass');
                  setLifestyleTier('custom');
                }}
                className={`p-2 rounded-xl border text-center transition-all ${
                  transitOption === 'bmtc_pass'
                    ? 'border-skyBrand-500 bg-skyBrand-50 text-navyText font-bold shadow-xs'
                    : 'border-skyBrand-100 bg-white text-navyText-600 text-xs'
                }`}
              >
                <div className="text-xs">🚌 BMTC Pass</div>
                <div className="text-[9px] text-navyText-400">₹1,200/mo</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setTransitOption('metro_daily');
                  setLifestyleTier('custom');
                }}
                className={`p-2 rounded-xl border text-center transition-all ${
                  transitOption === 'metro_daily'
                    ? 'border-skyBrand-500 bg-skyBrand-50 text-navyText font-bold shadow-xs'
                    : 'border-skyBrand-100 bg-white text-navyText-600 text-xs'
                }`}
              >
                <div className="text-xs">🚇 Metro Card</div>
                <div className="text-[9px] text-navyText-400">₹1,800/mo</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setTransitOption('cabs');
                  setLifestyleTier('custom');
                }}
                className={`p-2 rounded-xl border text-center transition-all ${
                  transitOption === 'cabs'
                    ? 'border-skyBrand-500 bg-skyBrand-50 text-navyText font-bold shadow-xs'
                    : 'border-skyBrand-100 bg-white text-navyText-600 text-xs'
                }`}
              >
                <div className="text-xs">🛺 Auto / Cabs</div>
                <div className="text-[9px] text-navyText-400">₹3,800/mo</div>
              </button>
            </div>
          </div>

          {/* Living Provisions Checkboxes */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <label className="flex items-center gap-2 cursor-pointer bg-skyBrand-50/50 px-3 py-1.5 rounded-lg border border-skyBrand-100 text-xs text-navyText-700 font-medium">
              <input
                type="checkbox"
                checked={includeLaundry}
                onChange={(e) => setIncludeLaundry(e.target.checked)}
                className="w-3.5 h-3.5 accent-skyBrand-500 rounded"
              />
              <span>Valet Laundry Service (+₹850)</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer bg-skyBrand-50/50 px-3 py-1.5 rounded-lg border border-skyBrand-100 text-xs text-navyText-700 font-medium">
              <input
                type="checkbox"
                checked={includeWater}
                onChange={(e) => setIncludeWater(e.target.checked)}
                className="w-3.5 h-3.5 accent-skyBrand-500 rounded"
              />
              <span>Mineral Water Can Supply (+₹200)</span>
            </label>
          </div>
        </div>

        {/* Right Column: Dynamic Outlay Summary & Benchmark (5 cols) */}
        <div className="lg:col-span-5 bg-gradient-to-br from-skyBrand-50/60 via-white to-skyBrand-50/30 p-5 rounded-2xl border border-skyBrand-100 space-y-4">
          <div className="flex items-center justify-between border-b border-skyBrand-100 pb-3">
            <span className="text-xs font-bold text-navyText-500 uppercase tracking-wider">
              Simulated Monthly Outlay
            </span>
            <div className="flex items-center gap-1 text-[11px] font-bold text-skyBrand-600">
              <PieChart className="w-3.5 h-3.5" />
              <span>Full Breakdown</span>
            </div>
          </div>

          {/* Large Total Amount */}
          <div className="space-y-1">
            <div className="flex items-baseline gap-1.5">
              <span className="font-heading text-3xl sm:text-4xl font-extrabold text-navyText tracking-tight">
                ₹{totalMonthlyCost.toLocaleString('en-IN')}
              </span>
              <span className="text-xs text-navyText-400 font-semibold">/ month</span>
            </div>
            <p className="text-[11px] text-navyText-500 font-medium">
              Projected Semester Outlay: <strong className="text-navyText font-bold">₹{(totalMonthlyCost * 6).toLocaleString('en-IN')}</strong> (6 months)
            </p>
          </div>

          {/* Visual Stacked Cost Bar */}
          <div className="space-y-1.5">
            <div className="w-full h-2.5 rounded-full overflow-hidden flex bg-skyBrand-100">
              <div 
                style={{ width: `${rentPct}%` }} 
                className="bg-skyBrand-500 h-full transition-all duration-300" 
                title={`Rent: ${rentPct}%`}
              />
              <div 
                style={{ width: `${foodPct}%` }} 
                className="bg-emerald-500 h-full transition-all duration-300" 
                title={`Mess: ${foodPct}%`}
              />
              <div 
                style={{ width: `${transitPct}%` }} 
                className="bg-amber-500 h-full transition-all duration-300" 
                title={`Transit: ${transitPct}%`}
              />
              <div 
                style={{ width: `${utilPct}%` }} 
                className="bg-lavenderBrand-500 h-full transition-all duration-300" 
                title={`Provisions: ${utilPct}%`}
              />
            </div>

            {/* Micro Legend */}
            <div className="grid grid-cols-2 gap-2 text-[10px] text-navyText-600 font-medium pt-1">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-skyBrand-500" />
                <span>Room Rent: ₹{rent.toLocaleString('en-IN')} ({rentPct}%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Mess: ₹{foodCost.toLocaleString('en-IN')} ({foodPct}%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>Transit: ₹{transitCost.toLocaleString('en-IN')} ({transitPct}%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-lavenderBrand-500" />
                <span>Provisions: ₹{utilitiesCost.toLocaleString('en-IN')} ({utilPct}%)</span>
              </div>
            </div>
          </div>

          {/* Campus Benchmark Insight Card */}
          <div className="p-3 bg-white rounded-xl border border-skyBrand-100/80 text-xs space-y-1 shadow-xs">
            <div className="flex items-center justify-between font-bold">
              <span className="text-navyText flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-skyBrand-500" />
                Campus Peer Gauge:
              </span>
              <span className={variance <= 0 ? 'text-emerald-600 font-extrabold' : 'text-amber-600 font-extrabold'}>
                {variance <= 0 ? `${Math.abs(variance)}% Below Average` : `${variance}% Above Average`}
              </span>
            </div>
            <p className="text-[11px] text-navyText-400 font-medium leading-relaxed">
              Christ University scholars spend an average of ₹13,500/mo in SG Palya & Tavarekere.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
