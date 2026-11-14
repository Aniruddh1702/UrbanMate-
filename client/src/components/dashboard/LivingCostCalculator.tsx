'use client';

import React, { useState } from 'react';
import { Calculator, IndianRupee, PieChart, Sparkles, TrendingDown, Check } from 'lucide-react';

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
  const utilitiesCost = (laundryWifi ? 800 : 0) + 700; // laundry + mobile data + electricity
  const totalMonthlyCost = rent + foodCost + transitCost + utilitiesCost;

  return (
    <div className="editorial-card p-6 bg-white space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-sand-200 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-terracotta-50 text-terracotta flex items-center justify-center">
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-serif text-lg font-bold text-ink">Student Monthly Expenditure Simulator</h2>
            <p className="text-[11px] text-ink-500">Real-time Bengaluru student living cost estimation</p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[10px] uppercase font-bold text-ink-400 block tracking-wider">Est. Monthly Total</span>
          <div className="flex items-baseline gap-1">
            <span className="font-serif text-2xl font-bold text-terracotta">
              ₹{totalMonthlyCost.toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-ink-500">/mo</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Rent Slider */}
        <div className="space-y-2 p-3 bg-sand-50 rounded-xl border border-sand-200">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-ink">Room Tariff</span>
            <span className="font-serif font-bold text-ink">₹{rent.toLocaleString('en-IN')}</span>
          </div>
          <input
            type="range"
            min="5000"
            max="25000"
            step="500"
            value={rent}
            onChange={(e) => setRent(Number(e.target.value))}
            className="w-full"
          />
          <div className="flex justify-between text-[10px] text-ink-400">
            <span>Triple (₹5k)</span>
            <span>Single (₹25k)</span>
          </div>
        </div>

        {/* Food Choice */}
        <div className="space-y-2 p-3 bg-sand-50 rounded-xl border border-sand-200">
          <span className="text-xs font-semibold text-ink block">Dining & Tiffin Plan</span>
          <div className="grid grid-cols-3 gap-1">
            {[
              { id: 'mess_included', label: 'Mess In PG', cost: '₹0 extra' },
              { id: 'tiffin_subscription', label: 'Tiffin Plan', cost: '₹3,200' },
              { id: 'cooking', label: 'Self Cook', cost: '₹2,000' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFoodOption(f.id as any)}
                className={`py-1.5 px-1 rounded text-center text-[10px] transition-all border ${
                  foodOption === f.id
                    ? 'bg-ink text-sand-100 border-ink font-semibold'
                    : 'bg-white border-sand-200 text-ink-600'
                }`}
              >
                <div className="truncate">{f.label}</div>
                <div className="text-[9px] opacity-75">{f.cost}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Transit Choice */}
        <div className="space-y-2 p-3 bg-sand-50 rounded-xl border border-sand-200">
          <span className="text-xs font-semibold text-ink block">Commute Mode</span>
          <div className="grid grid-cols-3 gap-1">
            {[
              { id: 'bmtc_pass', label: 'BMTC Pass', cost: '₹1,200' },
              { id: 'metro_daily', label: 'Namma Metro', cost: '₹1,800' },
              { id: 'auto_rickshaw', label: 'Daily Auto', cost: '₹3,500' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTransitOption(t.id as any)}
                className={`py-1.5 px-1 rounded text-center text-[10px] transition-all border ${
                  transitOption === t.id
                    ? 'bg-ink text-sand-100 border-ink font-semibold'
                    : 'bg-white border-sand-200 text-ink-600'
                }`}
              >
                <div className="truncate">{t.label}</div>
                <div className="text-[9px] opacity-75">{t.cost}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Visual Cost Allocation Bar */}
      <div className="pt-2">
        <div className="h-3 w-full bg-sand-200 rounded-full overflow-hidden flex">
          <div
            style={{ width: `${(rent / totalMonthlyCost) * 100}%` }}
            className="bg-ink h-full transition-all duration-300"
            title={`Housing Rent: ₹${rent}`}
          />
          <div
            style={{ width: `${(foodCost / totalMonthlyCost) * 100}%` }}
            className="bg-terracotta h-full transition-all duration-300"
            title={`Food / Tiffin: ₹${foodCost}`}
          />
          <div
            style={{ width: `${(transitCost / totalMonthlyCost) * 100}%` }}
            className="bg-sage h-full transition-all duration-300"
            title={`Transit: ₹${transitCost}`}
          />
          <div
            style={{ width: `${(utilitiesCost / totalMonthlyCost) * 100}%` }}
            className="bg-amber-600 h-full transition-all duration-300"
            title={`Utilities & Laundry: ₹${utilitiesCost}`}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[11px] text-ink-600">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-ink"></span>
            <span>Rent: ₹{rent.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-terracotta"></span>
            <span>Food: ₹{foodCost.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-sage"></span>
            <span>Commute: ₹{transitCost.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-600"></span>
            <span>Sundries: ₹{utilitiesCost.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
