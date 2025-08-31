"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";

const clamp = (n: number, min: number, max: number) =>
  Math.min(Math.max(n, min), max);

type Alloc = {
  lodging: number;
  food: number;
  activities: number;
  transport: number;
};

export default function BudgetPage() {
  // Restore settings from localStorage (simple persistence)
  const [total, setTotal] = useState<number>(
    () => Number(localStorage.getItem("budget_total")) || 2400
  );
  const [travelers, setTravelers] = useState<number>(
    () => Number(localStorage.getItem("budget_travelers")) || 2
  );
  const [nights, setNights] = useState<number>(
    () => Number(localStorage.getItem("budget_nights")) || 4
  );

  // Category allocation (percent)
  const [alloc, setAlloc] = useState<Alloc>(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("budget_alloc") || "null") || {
          lodging: 40,
          food: 25,
          activities: 20,
          transport: 15,
        }
      );
    } catch {
      return { lodging: 40, food: 25, activities: 20, transport: 15 };
    }
  });

  // Keep totals sane
  const sumAlloc =
    alloc.lodging + alloc.food + alloc.activities + alloc.transport;

  const normalizedAlloc = useMemo(() => {
    if (sumAlloc === 100) return alloc;
    const factor = 100 / (sumAlloc || 1);
    const a: Alloc = {
      lodging: Math.round(alloc.lodging * factor),
      food: Math.round(alloc.food * factor),
      activities: Math.round(alloc.activities * factor),
      transport: 0,
    };
    a.transport = clamp(
      100 - (a.lodging + a.food + a.activities),
      0,
      100
    );
    return a;
  }, [sumAlloc, alloc]);

  const amounts = useMemo(() => {
    const byPct = (p: number) => Math.round((total * p) / 100);
    return {
      lodging: byPct(normalizedAlloc.lodging),
      food: byPct(normalizedAlloc.food),
      activities: byPct(normalizedAlloc.activities),
      transport: byPct(normalizedAlloc.transport),
    };
  }, [total, normalizedAlloc]);

  const perPerson = total && travelers ? Math.round(total / travelers) : 0;
  const perDay = total && nights ? Math.round(total / nights) : 0;
  const perPersonPerDay =
    total && travelers && nights
      ? Math.round(total / travelers / nights)
      : 0;

  // Persist to localStorage
  useEffect(() => localStorage.setItem("budget_total", String(total)), [total]);
  useEffect(
    () => localStorage.setItem("budget_travelers", String(travelers)),
    [travelers]
  );
  useEffect(
    () => localStorage.setItem("budget_nights", String(nights)),
    [nights]
  );
  useEffect(
    () =>
      localStorage.setItem("budget_alloc", JSON.stringify(normalizedAlloc)),
    [normalizedAlloc]
  );

  // Handlers
  const setAllocSafe = (key: keyof Alloc, val: string) =>
    setAlloc((a) => ({ ...a, [key]: clamp(Number(val || 0), 0, 100) }));

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Hero */}
      <section className="relative w-full overflow-hidden">
        <Image
          src="/assets/hero.jpg"
          alt="Budget Planner"
          width={1600}
          height={600}
          className="w-full h-80 md:h-[28rem] object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0">
          <div className="max-w-[72rem] mx-auto px-4 sm:px-6 lg:px-8 h-full p-6 md:p-10 flex flex-col justify-end">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white">
              Budget-Friendly Options
            </h1>
            <p className="text-white/90 mt-2 max-w-2xl">
              Allocate your spend and see guidance per person and per day.
            </p>
          </div>
        </div>
      </section>

      {/* Content */}
      <main className="max-w-[72rem] mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-16 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Controls */}
        <section className="bg-white rounded-3xl shadow-[0_6px_24px_rgba(0,0,0,.08)] p-6 lg:col-span-1">
          <h2 className="text-2xl font-bold text-blue-700 mb-4">Trip Budget</h2>

          <div className="space-y-5">
            {/* Total */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Total budget (USD)
              </label>
              <input
                type="number"
                min={0}
                value={total}
                onChange={(e) => setTotal(Number(e.target.value || 0))}
                className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Travelers / Nights */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Travelers
                </label>
                <input
                  type="number"
                  min={1}
                  value={travelers}
                  onChange={(e) => setTravelers(Number(e.target.value || 1))}
                  className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Nights
                </label>
                <input
                  type="number"
                  min={1}
                  value={nights}
                  onChange={(e) => setNights(Number(e.target.value || 1))}
                  className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Allocations */}
            <div className="space-y-4">
              {[
                { key: "lodging", label: "Lodging" },
                { key: "food", label: "Food & Drinks" },
                { key: "activities", label: "Activities & Tickets" },
                { key: "transport", label: "Transportation" },
              ].map(({ key, label }) => (
                <div key={key}>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-sm font-medium text-gray-700">
                      {label}
                    </label>
                    <span className="text-sm text-gray-600">
                      {normalizedAlloc[key]}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={alloc[key as keyof Alloc]}
                    onChange={(e) => setAllocSafe(key as keyof Alloc, e.target.value)}
                    className="w-full accent-blue-600"
                  />
                </div>
              ))}
              <p
                className={`text-xs ${
                  sumAlloc === 100 ? "text-gray-500" : "text-amber-600"
                } mt-1`}
              >
                {sumAlloc === 100
                  ? "Allocations total 100%."
                  : `Allocations sum ${sumAlloc}%. Auto-normalizing to 100%.`}
              </p>
            </div>
          </div>
        </section>

        {/* Breakdown */}
        <section className="bg-white rounded-3xl shadow-[0_6px_24px_rgba(0,0,0,.08)] p-6 lg:col-span-2">
          <h2 className="text-2xl font-bold text-blue-700 mb-4">
            Budget Breakdown
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="rounded-2xl bg-blue-50 p-4">
              <p className="text-sm text-blue-700/90">Per person (total)</p>
              <p className="text-2xl font-bold text-blue-800">
                ${perPerson || 0}
              </p>
            </div>
            <div className="rounded-2xl bg-blue-50 p-4">
              <p className="text-sm text-blue-700/90">Per day (trip)</p>
              <p className="text-2xl font-bold text-blue-800">
                ${perDay || 0}
              </p>
            </div>
            <div className="rounded-2xl bg-blue-50 p-4">
              <p className="text-sm text-blue-700/90">Per person / day</p>
              <p className="text-2xl font-bold text-blue-800">
                ${perPersonPerDay || 0}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { key: "lodging", label: "Lodging" },
              { key: "food", label: "Food & Drinks" },
              { key: "activities", label: "Activities & Tickets" },
              { key: "transport", label: "Transportation" },
            ].map(({ key, label }) => {
              const amt = amounts[key as keyof Alloc] || 0;
              const pp = travelers ? Math.round(amt / travelers) : 0;
              const pd = nights ? Math.round(amt / nights) : 0;
              const pppd =
                travelers && nights ? Math.round(amt / travelers / nights) : 0;
              return (
                <div
                  key={key}
                  className="border border-gray-200 rounded-2xl p-4"
                >
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-semibold text-blue-600">{label}</h3>
                    <span className="text-sm text-gray-500">
                      {normalizedAlloc[key as keyof Alloc]}%
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">${amt}</p>
                  <p className="text-sm text-gray-600 mt-1">
                    ≈ ${pp} per person • ${pd} per day • ${pppd} pp/day
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => alert("(Demo) Exporting CSV…")}
              className="px-5 py-3 rounded-2xl bg-gray-100 hover:bg-gray-200"
            >
              Export CSV (Demo)
            </button>
            <button
              onClick={() => alert("(Demo) Saved to profile.")}
              className="px-5 py-3 rounded-2xl bg-blue-600 text-white hover:bg-blue-700"
            >
              Save Budget (Demo)
            </button>
          </div>
        </section>
      </main>

      <footer className="max-w-[72rem] mx-auto px-4 sm:px-6 lg:px-8 pb-10 text-center text-sm text-gray-500">
        Wanderly Prototype • For demo purposes only.
      </footer>
    </div>
  );
}
