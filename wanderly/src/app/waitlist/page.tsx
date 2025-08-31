// src/app/waitlist/page.tsx
"use client";

import { useState, FormEvent, ChangeEvent } from "react";
import Image from "next/image";

type FormState = {
  name: string;
  email: string;
  tripInterest: string;
  notes: string;
  agree: boolean;
};

export default function WaitlistPage() {
  const [form, setForm] = useState<FormState>({
    name: "",
    email: "",
    tripInterest: "",
    notes: "",
    agree: false,
  });
  const [status, setStatus] = useState("");

  const update = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Demo-only: pretend to submit
    setStatus("Thanks! You’re on the list — we’ll keep you posted. ✈️");
    // TODO: hook up to real API later
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* ===== Hero ===== */}
      <section className="relative w-full overflow-hidden">
        <Image
          src="/assets/hero.jpg"
          alt="Join Waitlist"
          width={1600}
          height={600}
          className="block w-full h-80 md:h-[28rem] object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0">
          <div className="max-w-[72rem] mx-auto px-4 sm:px-6 lg:px-8 h-full p-6 md:p-10 flex flex-col justify-end">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white">Join the Waitlist</h1>
            <p className="text-white/90 mt-2 max-w-2xl">
              Be first to try Wanderly. We’ll notify you when early access opens.
            </p>
          </div>
        </div>
      </section>

      {/* ===== Content ===== */}
      <main className="max-w-[72rem] mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-16 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <section className="bg-white rounded-3xl shadow-[0_6px_24px_rgba(0,0,0,.08)] p-6 lg:col-span-2">
          <h2 className="text-2xl font-bold text-blue-700 mb-4">Request Early Access</h2>

          <form onSubmit={submit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Full name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => update("name", e.target.value)}
                  placeholder="e.g., Charlie Matthews"
                  className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => update("email", e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Where are you planning to go next?</label>
              <input
                type="text"
                value={form.tripInterest}
                onChange={(e: ChangeEvent<HTMLInputElement>) => update("tripInterest", e.target.value)}
                placeholder="e.g., Amsterdam in October"
                className="mt-1 w-full rounded-XL border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Anything else?</label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) => update("notes", e.target.value)}
                placeholder="Tell us about your travel style or constraints."
                className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={form.agree}
                onChange={(e: ChangeEvent<HTMLInputElement>) => update("agree", e.target.checked)}
                className="mt-1 h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">
                I agree to receive early access updates and product communications from Wanderly.
              </span>
            </label>

            <button
              type="submit"
              disabled={!form.name || !form.email || !form.agree}
              className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Join Waitlist
            </button>

            {status && (
              <p className="text-green-700 bg-green-50 border border-green-200 rounded-xl px-3 py-2">
                {status}
              </p>
            )}
          </form>
        </section>

        {/* Sidebar: Why join */}
        <aside className="bg-white rounded-3xl shadow-[0_6px_24px_rgba(0,0,0,.08)] p-6">
          <h3 className="text-lg font-semibold text-blue-700 mb-2">Why join early</h3>
          <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
            <li>Priority access to new features</li>
            <li>Shaped by your feedback</li>
            <li>Exclusive launch perks</li>
          </ul>

          <div className="mt-6">
            <h4 className="text-sm font-semibold text-gray-800 mb-1">Privacy</h4>
            <p className="text-sm text-gray-600">
              We’ll only use your email for Wanderly updates. Unsubscribe anytime.
            </p>
          </div>
        </aside>
      </main>

      {/* Footer */}
      <footer className="max-w-[72rem] mx-auto px-4 sm:px-6 lg:px-8 pb-10 text-center text-sm text-gray-500">
        Wanderly Prototype • For demo purposes only.
      </footer>
    </div>
  );
}
