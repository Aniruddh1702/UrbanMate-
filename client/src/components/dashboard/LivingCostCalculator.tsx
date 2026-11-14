'use client';

import React, { useState } from 'react';
import { Calculator, Sparkles } from 'lucide-react';

interface LivingCostCalculatorProps {
  initialRent?: number;
}

export default function LivingCostCalculator({ initialRent = 9500 }: LivingCostCalculatorProps) {
  const [rent, setRent] = useState(initialRent);
  const [foodOption, setFoodOption] = useState<'mess_included' | 'tiffin_subscription' | 'cooking'>('tiffin_subscription');
  const [transitOption, setTransitOption] = useState<'bmtc_pass' | 'metro_daily' | 'auto_rickshaw'>('bmtc_pass');
  const [laundryWifi, setLaundryWifi] = useState(true);

  // Dynamic cost calculations
  const foodCost = foodOption === 'mess_included' ? 0 : foodOption === 'tiffin_subscription' ? 3200 : 2000;
  const transitCost = transitOption === 'bmtc_pass' ? 1200 : transitOption === 'metro_daily' ? 1800 : 3500;
  const utilitiesCost = (laundryWifi ? 800 : 0) + 700;
  const totalMonthlyCost = rent + foodCost + transitCost + utilitiesCost;

  return (
    <div className="serko-surface p-6 sm:p-8 bg-white space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-skyBrand-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-skyBrand-50 text-skyBrand-500 flex items-center justify-center font-bold">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-heading text-xl font-extrabold text-navyText">Student Living Cost Simulator</h2>
            <p className="text-xs text-navyText-500 font-medium">Real-time expenditure calculator for living in Bengaluru</p>
          </div>
        </div>

        <div className="text-left sm:text-right bg-skyBrand-50/60 sm:bg-transparent p-3 sm:p-0 rounded-2xl border border-skyBrand-100 sm:border-0">
          <span className="text-[10px] uppercase font-bold text-navyText-400 block tracking-wider">Est. Monthly Total</span>
          <div className="flex items-baseline gap-1">
            <span className="font-heading text-3xl font-extrabold text-skyBrand-600">
              ₹{totalMonthlyCost.toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-navyText-500 font-medium">/mo</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Rent Slider */}
        <div className="space-y-2 p-4 bg-skyBrand-50/50 rounded-2xl border border-skyBrand-100">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-navyText">Room Tariff</span>
            <span className="font-heading font-extrabold text-skyBrand-600">₹{rent.toLocaleString('en-IN')}</span>
          </div>
          <input
            type="range"
            min="5000"
            max="25000"
            step="500"
            value={rent}
            onChange={(e) => setRent(Number(e.target.value))}
            className="w-full cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-navyText-400 font-semibold">
            <span>Triple (₹5k)</span>
            <span>Single (₹25k)</span>
          </div>
        </div>

        {/* Food Choice */}
        <div className="space-y-2 p-4 bg-skyBrand-50/50 rounded-2xl border border-skyBrand-100">
          <span className="text-xs font-bold text-navyText block">Food & Tiffin Plan</span>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'mess_included', label: 'In-PG Mess', cost: '₹0' },
              { id: 'tiffin_subscription', label: 'Tiffin Sub', cost: '₹3,200' },
              { id: 'cooking', label: 'Self Cook', cost: '₹2,000' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFoodOption(f.id as any)}
                className={`py-2 px-1 rounded-xl text-center text-[10px] font-bold transition-all border ${
                  foodOption === f.id
                    ? 'bg-skyBrand-500 text-white border-skyBrand-500 shadow-sm'
                    : 'bg-white border-skyBrand-100 text-navyText-600 hover:border-skyBrand-300'
                }`}
              >
                <div className="truncate">{f.label}</div>
                <div className="text-[9px] opacity-80">{f.cost}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Transit Choice */}
        <div className="space-y-2 p-4 bg-skyBrand-50/50 rounded-2xl border border-skyBrand-100">
          <span className="text-xs font-bold text-navyText block">Commute Option</span>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'bmtc_pass', label: 'BMTC Pass', cost: '₹1,200' },
              { id: 'metro_daily', label: 'Namma Metro', cost: '₹1,800' },
              { id: 'auto_rickshaw', label: 'Daily Auto', cost: '₹3,500' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTransitOption(t.id as any)}
                className={`py-2 px-1 rounded-xl text-center text-[10px] font-bold transition-all border ${
                  transitOption === t.id
                    ? 'bg-skyBrand-500 text-white border-skyBrand-500 shadow-sm'
                    : 'bg-white border-skyBrand-100 text-navyText-600 hover:border-skyBrand-300'
                }`}
              >
                <div className="truncate">{t.label}</div>
                <div className="text-[9px] opacity-80">{fCost(t.cost)}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Visual Cost Allocation Bar */}
      <div className="pt-2">
        <div className="h-3 w-full bg-skyBrand-100 rounded-full overflow-hidden flex">
          <div
            style={{ width: `${(rent / totalMonthlyCost) * 100}%` }}
            className="bg-skyBrand-500 h-full transition-all duration-300"
          />
          <div
            style={{ width: `${(foodCost / totalMonthlyCost) * 100}%` }}
            className="bg-lavenderBrand-500 h-full transition-all duration-300"
          />
          <div
            style={{ width: `${(transitCost / totalMonthlyCost) * 100}%` }}
            className="bg-emerald-500 h-full transition-all duration-300"
          />
          <div
            style={{ width: `${(utilitiesCost / totalMonthlyCost) * 100}%` }}
            className="bg-amber-400 h-full transition-all duration-300"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[11px] text-navyText-600 font-semibold">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-skyBrand-500"></span>
            <span>Rent: ₹{rent.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-lavenderBrand-500"></span>
            <span>Dining: ₹{foodCost.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span>Transit: ₹{transitCost.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
            <span>Sundries: ₹{utilitiesCost.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function fCost(cost: string) {
  return cost;
}
