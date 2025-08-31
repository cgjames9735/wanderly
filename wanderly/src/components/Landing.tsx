"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

export default function Landing() {
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-gradient-to-b from-blue-50 to-white min-h-screen">
      {/* ===== Hero Section ===== */}
      <section className="relative w-full overflow-hidden">
        <Image
          src="/assets/hero.jpg"
          alt="Hero"
          width={1600}
          height={600}
          className="w-full h-80 md:h-[28rem] object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0">
          <div className="max-w-[72rem] mx-auto px-4 sm:px-6 lg:px-8 h-full p-6 md:p-10 flex flex-col justify-end">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white">
              Your Trip, Planned in Minutes
            </h1>
            <p className="text-white/90 mt-2 max-w-2xl">
              Personalized itineraries, on budget, in a few clicks.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/builder"
                className="px-6 py-3 bg-white text-gray-900 rounded-2xl hover:bg-gray-100"
              >
                Get Started
              </Link>
              <Link
                href="/popular"
                className="px-6 py-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700"
              >
                Browse Destinations
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Feature Cards ===== */}
      <main className="max-w-[72rem] mx-auto px-4 sm:px-6 lg:px-8 mt-10 mb-16">
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <article className="bg-white rounded-3xl shadow-[0_6px_24px_rgba(0,0,0,.08)] overflow-hidden">
            <Image
              src="/assets/lifestyle1.jpg"
              alt="AI Itinerary Builder"
              width={500}
              height={256}
              className="w-full h-64 object-cover"
            />
            <div className="p-5">
              <h3 className="text-xl font-semibold text-blue-700 mb-1">
                AI Itinerary Builder
              </h3>
              <p className="text-gray-600">
                Tell us your destination and budget; get a day-by-day plan instantly.
              </p>
              <Link
                href="/builder"
                className="inline-block mt-3 px-4 py-2 bg-gray-100 rounded-2xl hover:bg-gray-200"
              >
                Open Builder
              </Link>
            </div>
          </article>

          {/* Card 2 */}
          <article className="bg-white rounded-3xl shadow-[0_6px_24px_rgba(0,0,0,.08)] overflow-hidden">
            <Image
              src="/assets/lifestyle2.jpg"
              alt="Budget Friendly"
              width={500}
              height={256}
              className="w-full h-64 object-cover"
            />
            <div className="p-5">
              <h3 className="text-xl font-semibold text-blue-700 mb-1">
                Budget-Friendly Options
              </h3>
              <p className="text-gray-600">
                Allocate your spend and see per-person/day guidance.
              </p>
              <Link
                href="/budget"
                className="inline-block mt-3 px-4 py-2 bg-gray-100 rounded-2xl hover:bg-gray-200"
              >
                Open Budget
              </Link>
            </div>
          </article>

          {/* Card 3 */}
          <article className="bg-white rounded-3xl shadow-[0_6px_24px_rgba(0,0,0,.08)] overflow-hidden">
            <Image
              src="/assets/lifestyle3.jpg"
              alt="Share & Export"
              width={500}
              height={256}
              className="w-full h-64 object-cover"
            />
            <div className="p-5">
              <h3 className="text-xl font-semibold text-blue-700 mb-1">
                Share & Export
              </h3>
              <p className="text-gray-600">
                Create links, export to CSV/ICS/JSON, or print to PDF.
              </p>
              <Link
                href="/share"
                className="inline-block mt-3 px-4 py-2 bg-gray-100 rounded-2xl hover:bg-gray-200"
              >
                Open Share
              </Link>
            </div>
          </article>
        </section>

        {/* CTA */}
        <section className="text-center mt-12">
          <Link
            href="/waitlist"
            className="px-8 py-4 bg-blue-600 text-white text-lg rounded-2xl hover:bg-blue-700"
          >
            Join the Waitlist
          </Link>
        </section>
      </main>

      {/* ===== Footer ===== */}
      <footer className="max-w-[72rem] mx-auto px-4 sm:px-6 lg:px-8 pb-10 text-center text-sm text-gray-500">
        Wanderly Prototype • For demo purposes only.
      </footer>
    </div>
  );
}
