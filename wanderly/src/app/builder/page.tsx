"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

type Trip = {
  destination: string;
  start: string;
  end: string;
  travelers: number;
  budget: string;
  notes: string;
};

type DayPlan = { day: number; items: string[] };

export default function BuilderPage() {
  const searchParams = useSearchParams();
  const rawDest = searchParams.get("dest") || "";
  const dest = useMemo(() => decodeURIComponent(rawDest).trim(), [rawDest]);

  const [trip, setTrip] = useState<Trip>({
    destination: dest || "",
    start: "",
    end: "",
    travelers: 2,
    budget: "",
    notes: "",
  });

  const [days, setDays] = useState<DayPlan[]>([
    { day: 1, items: ["Arrival", "Check-in"] },
    { day: 2, items: ["City walk", "Local dinner"] },
  ]);

  useEffect(() => {
    if (dest && trip.destination !== dest) {
      setTrip((t) => ({ ...t, destination: dest }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dest]);

  const update = (key: keyof Trip, value: any) =>
    setTrip((t) => ({ ...t, [key]: value }));

  const addDay = () =>
    setDays((d) => [...d, { day: d.length + 1, items: ["New activity"] }]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Hero */}
      <section className="relative w-full overflow-hidden">
        <Image
          src="/assets/hero.jpg"
          alt="Itinerary Builder"
          width={1600}
          height={600}
          className="w-full h-80 md:h-[28rem] object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0">
          <div className="max-w-[72rem] mx-auto px-4 sm:px-6 lg:px-8 h-full p-6 md:p-10 flex flex-col justify-end">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white">
              AI Itinerary Builder
            </h1>
            <p className="text-white/90 mt-2 max-w-2xl">
              {trip.destination
                ? `You’re planning a trip to ${trip.destination}. Adjust details below and generate your plan.`
                : "Describe your trip and generate a personalized plan in seconds."}
            </p>
            <div className="mt-4 flex gap-3">
              <Link
                href="/popular"
                className="px-6 py-3 bg-white text-gray-900 rounded-2xl hover:bg-gray-100"
              >
                Browse Destinations
              </Link>
              <Link
                href="/budget"
                className="px-6 py-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700"
              >
                Budget Planner
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main */}
      <main className="max-w-[72rem] mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-16 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Trip Details Form */}
        <section className="bg-white rounded-3xl shadow-[0_6px_24px_rgba(0,0,0,.08)] p-6 lg:col-span-1">
          <h2 className="text-2xl font-bold text-blue-700 mb-4">Trip Details</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-700 mb-1">Destination</label>
              <input
                type="text"
                value={trip.destination}
                onChange={(e) => update("destination", e.target.value)}
                placeholder="e.g., Amsterdam"
                className="w-full rounded-xl border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-700 mb-1">Start date</label>
                <input
                  type="date"
                  value={trip.start}
                  onChange={(e) => update("start", e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">End date</label>
                <input
                  type="date"
                  value={trip.end}
                  onChange={(e) => update("end", e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-700 mb-1">Travelers</label>
                <input
                  type="number"
                  min={1}
                  value={trip.travelers}
                  onChange={(e) => update("travelers", Number(e.target.value || 1))}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-1">Budget (USD)</label>
                <input
                  type="number"
                  min={0}
                  value={trip.budget}
                  onChange={(e) => update("budget", e.target.value)}
                  placeholder="e.g., 2400"
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-1">Notes</label>
              <textarea
                value={trip.notes}
                onChange={(e) => update("notes", e.target.value)}
                rows={3}
                placeholder="Anything special you want to include?"
                className="w-full rounded-xl border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              className="w-full mt-2 px-4 py-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700"
              onClick={() =>
                alert(`(Demo) Saved trip for ${trip.destination || "your destination"}.`)
              }
            >
              Save Trip (Demo)
            </button>
          </div>
        </section>

        {/* Itinerary Preview */}
        <section className="bg-white rounded-3xl shadow-[0_6px_24px_rgba(0,0,0,.08)] p-6 lg:col-span-2">
          <h2 className="text-2xl font-bold text-blue-700 mb-4">Itinerary Preview</h2>
          <p className="text-gray-600 mb-6">
            Add/adjust days as needed. (This is a client-side demo; later we’ll generate with AI.)
          </p>

          <div className="space-y-6">
            {days.map((d, idx) => (
              <div key={idx} className="border border-gray-200 rounded-2xl p-4">
                <h3 className="font-semibold text-blue-600 mb-2">Day {d.day}</h3>
                <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                  {d.items.map((it, i) => (
                    <li key={i}>{it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <button
            onClick={addDay}
            className="mt-6 px-4 py-2 rounded-2xl bg-blue-600 text-white hover:bg-blue-700"
          >
            + Add Day
          </button>
        </section>
      </main>

      {/* Footer */}
      <footer className="max-w-[72rem] mx-auto px-4 sm:px-6 lg:px-8 pb-10 text-center text-sm text-gray-500">
        Wanderly Prototype • For demo purposes only.
      </footer>
    </div>
  );
}
