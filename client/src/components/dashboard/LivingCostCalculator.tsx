'use client';

import React, { useState } from 'react';
import { Calculator, CheckCircle2, TrendingUp } from 'lucide-react';

interface LivingCostCalculatorProps {
  initialRent?: number;
}

export default function LivingCostCalculator({ initialRent = 9500 }: LivingCostCalculatorProps) {
  const [rent, setRent] = useState(initialRent);
  const [foodOption, setFoodOption] = useState<'mess_included' | 'tiffin_subscription' | 'cooking'>('tiffin_subscription');
  const [transitOption, setTransitOption] = useState<'bmtc_pass' | 'metro_daily' | 'auto_rickshaw'>('bmtc_pass');
  const [laundryWifi, setLaundryWifi] = useState(true);

  // Cost calculations
  const foodCost = foodOption === 'mess_included' ? 0 : foodOption === 'tiffin_subscription' ? 3200 : 2000;
  const transitCost = transitOption === 'bmtc_pass' ? 1200 : transitOption === 'metro_daily' ? 1800 : 3500;
  const utilitiesCost = (laundryWifi ? 800 : 0) + 700; // laundry + wifi + electricity
  const totalMonthlyCost = rent + foodCost + transitCost + utilitiesCost;

  return (
    <div className="bg-white rounded-2xl border border-skyBrand-100 shadow-sm p-5 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-skyBrand-50 pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-skyBrand-50 text-skyBrand-500 flex items-center justify-center font-bold">
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-heading text-lg font-bold text-navyText">Student Monthly Budget Simulator</h2>
            <p className="text-xs text-navyText-400 font-medium">Estimate real-time living costs in Bengaluru</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100 text-[11px] font-bold w-fit">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
          <span>Christ Univ Student Index</span>
        </div>
      </div>

      {/* 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Interactive Controls (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Room Tariff Slider */}
          <div className="p-3.5 bg-skyBrand-50/50 rounded-xl border border-skyBrand-100/70 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-navyText">Room Rent (Monthly)</span>
              <span className="font-heading font-extrabold text-skyBrand-600 text-sm">
                ₹{rent.toLocaleString('en-IN')}
              </span>
            </div>
            <input
              type="range"
              min="5000"
              max="25000"
              step="500"
              value={rent}
              onChange={(e) => setRent(Number(e.target.value))}
              className="w-full cursor-pointer h-1.5 bg-skyBrand-100 rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-navyText-400 font-medium">
              <span>Triple Sharing (₹5k)</span>
              <span>Double (₹10k)</span>
              <span>Single Room (₹25k)</span>
            </div>
          </div>

          {/* Food Plan */}
          <div className="p-3.5 bg-skyBrand-50/50 rounded-xl border border-skyBrand-100/70 space-y-2">
            <span className="text-xs font-bold text-navyText block">Dining & Meal Plan</span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'mess_included', label: 'In-PG Mess', sub: '₹0 / Included' },
                { id: 'tiffin_subscription', label: 'Tiffin Plan', sub: '₹3,200 /mo' },
                { id: 'cooking', label: 'Self Cook', sub: '₹2,000 /mo' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFoodOption(f.id as any)}
                  className={`py-2 px-1.5 rounded-xl text-center text-xs font-bold transition-all border ${
                    foodOption === f.id
                      ? 'bg-skyBrand-500 text-white border-skyBrand-500 shadow-xs'
                      : 'bg-white border-skyBrand-100 text-navyText-600 hover:border-skyBrand-300'
                  }`}
                >
                  <div className="truncate text-[11px]">{f.label}</div>
                  <div className="text-[10px] opacity-80 font-normal">{f.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Commute Mode */}
          <div className="p-3.5 bg-skyBrand-50/50 rounded-xl border border-skyBrand-100/70 space-y-2">
            <span className="text-xs font-bold text-navyText block">Daily Commute Mode</span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'bmtc_pass', label: 'BMTC Bus Pass', sub: '₹1,200 /mo' },
                { id: 'metro_daily', label: 'Namma Metro', sub: '₹1,800 /mo' },
                { id: 'auto_rickshaw', label: 'Shared Auto', sub: '₹3,500 /mo' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTransitOption(t.id as any)}
                  className={`py-2 px-1.5 rounded-xl text-center text-xs font-bold transition-all border ${
                    transitOption === t.id
                      ? 'bg-skyBrand-500 text-white border-skyBrand-500 shadow-xs'
                      : 'bg-white border-skyBrand-100 text-navyText-600 hover:border-skyBrand-300'
                  }`}
                >
                  <div className="truncate text-[11px]">{t.label}</div>
                  <div className="text-[10px] opacity-80 font-normal">{t.sub}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Live Breakdown & Total Summary (5 cols) */}
        <div className="lg:col-span-5 bg-gradient-to-br from-skyBrand-50/70 via-white to-lavenderBrand-50/40 p-4 sm:p-5 rounded-2xl border border-skyBrand-100 space-y-4">
          <span className="text-[10px] uppercase font-bold text-skyBrand-700 tracking-wider block">
            Estimated Monthly Outlay
          </span>

          {/* Itemized List */}
          <div className="space-y-2 text-xs divide-y divide-skyBrand-50">
            <div className="flex justify-between py-1 text-navyText-600">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-skyBrand-500"></span> Room Rent:
              </span>
              <span className="font-bold text-navyText font-mono">₹{rent.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between py-1 text-navyText-600">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-lavenderBrand-500"></span> Dining & Tiffins:
              </span>
              <span className="font-bold text-navyText font-mono">₹{foodCost.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between py-1 text-navyText-600">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Public Commute:
              </span>
              <span className="font-bold text-navyText font-mono">₹{transitCost.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between py-1 text-navyText-600">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400"></span> Utilities & Laundry:
              </span>
              <span className="font-bold text-navyText font-mono">₹{utilitiesCost.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Visual Stacked Cost Bar */}
          <div className="h-2.5 w-full bg-skyBrand-100 rounded-full overflow-hidden flex">
            <div style={{ width: `${(rent / totalMonthlyCost) * 100}%` }} className="bg-skyBrand-500 h-full transition-all" />
            <div style={{ width: `${(foodCost / totalMonthlyCost) * 100}%` }} className="bg-lavenderBrand-500 h-full transition-all" />
            <div style={{ width: `${(transitCost / totalMonthlyCost) * 100}%` }} className="bg-emerald-500 h-full transition-all" />
            <div style={{ width: `${(utilitiesCost / totalMonthlyCost) * 100}%` }} className="bg-amber-400 h-full transition-all" />
          </div>

          {/* Prominent Total Card */}
          <div className="pt-3 border-t border-skyBrand-100 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-navyText-400 font-bold uppercase tracking-tight block">
                Total Estimated
              </span>
              <div className="flex items-baseline gap-1">
                <span className="font-heading text-2xl font-extrabold text-navyText">
                  ₹{totalMonthlyCost.toLocaleString('en-IN')}
                </span>
                <span className="text-[11px] text-navyText-400 font-medium">/month</span>
              </div>
            </div>

            <div className="text-right">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-skyBrand-100 text-skyBrand-700 rounded-lg text-[10px] font-bold">
                <TrendingUp className="w-3 h-3 text-skyBrand-500" /> Standard
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
