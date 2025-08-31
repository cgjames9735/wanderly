// src/app/share/page.tsx
import Image from "next/image";

export default function SharePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Main */}
      <main>
        {/* Hero */}
        <section className="relative w-full overflow-hidden">
          <Image
            src="/assets/hero.jpg"
            alt="Share & Export"
            width={1600}
            height={600}
            className="block w-full h-80 md:h-[28rem] object-cover"
            priority
          />
          <div className="absolute inset-0 bg-black/40" />
          <div className="absolute inset-0">
            <div className="max-w-[72rem] mx-auto px-4 sm:px-6 lg:px-8 h-full p-6 md:p-10 flex flex-col justify-end">
              <h1 className="text-4xl md:text-5xl font-extrabold text-white">
                Share &amp; Export
              </h1>
              <p className="text-white/90 mt-2 max-w-2xl">
                Review your itinerary and export it for offline use or share it with friends.
              </p>
            </div>
          </div>
        </section>

        {/* Itinerary Preview */}
        <div className="max-w-6xl mx-auto px-6 mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 border-b">
            <h2 className="font-semibold text-lg text-blue-600">Trip Itinerary Preview</h2>
            <p className="text-gray-500 text-sm">
              Sample itinerary with activities, lodging, and transport details.
            </p>
          </div>
          <div className="p-6 space-y-4 md:col-span-2">
            <div className="border-l-4 border-blue-600 pl-4">
              <h3 className="font-bold">Day 1 – Arrival in Amsterdam</h3>
              <p className="text-gray-600">Check into hotel. Evening canal cruise and welcome dinner.</p>
            </div>
            <div className="border-l-4 border-blue-600 pl-4">
              <h3 className="font-bold">Day 2 – Museums &amp; Culture</h3>
              <p className="text-gray-600">Visit Rijksmuseum, Van Gogh Museum, and explore Jordaan district.</p>
            </div>
            <div className="border-l-4 border-blue-600 pl-4">
              <h3 className="font-bold">Day 3 – Day Trip</h3>
              <p className="text-gray-600">Excursion to Zaanse Schans windmills and cheese tasting.</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="max-w-6xl mx-auto px-6 mt-10 grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="px-6 py-3 bg-blue-600 text-white rounded-xl shadow hover:bg-blue-700 transition">
            Export as PDF
          </button>
          <button className="px-6 py-3 bg-green-500 text-white rounded-xl shadow hover:bg-green-600 transition">
            Share via Email
          </button>
          <button className="px-6 py-3 bg-purple-500 text-white rounded-xl shadow hover:bg-purple-600 transition">
            Copy Share Link
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-6 pb-10 text-center text-sm text-gray-500">
        Wanderly Prototype • For demo purposes only.
      </footer>
    </div>
  );
}
