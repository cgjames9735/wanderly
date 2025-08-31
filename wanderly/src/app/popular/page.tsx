// src/app/popular/page.tsx
import Image from "next/image";
import Link from "next/link";

type Card = {
  name: string;
  slug: string;
  img: string;
  blurb: string;
};

export default function PopularPage() {
  const cards: Card[] = [
    { name: "Paris, France", slug: "Paris", img: "/assets/paris.jpg", blurb: "Museums, cafés, river cruises." },
    { name: "Amsterdam, Netherlands", slug: "Amsterdam", img: "/assets/amsterdam.jpg", blurb: "Canals, bikes, world-class art." },
    { name: "Tokyo, Japan", slug: "Tokyo", img: "/assets/tokyo.jpg", blurb: "Food, tech, temples, neon nights." },
    { name: "New York, USA", slug: "New%20York", img: "/assets/newyork.jpg", blurb: "Skyline, Broadway, neighborhoods." },
    { name: "Rome, Italy", slug: "Rome", img: "/assets/rome.jpg", blurb: "History, piazzas, pasta." },
    { name: "Barcelona, Spain", slug: "Barcelona", img: "/assets/barcelona.jpg", blurb: "Gaudí, beaches, tapas." },
  ];

  return (
    <div className="bg-gradient-to-b from-blue-50 to-white min-h-screen">
      {/* ===== Hero ===== */}
      <section className="relative w-full overflow-hidden">
        <Image
          src="/assets/hero.jpg"
          alt="Popular Destinations"
          width={1600}
          height={600}
          className="w-full h-80 md:h-[28rem] object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0">
          <div className="max-w-[72rem] mx-auto px-4 sm:px-6 lg:px-8 h-full p-6 md:p-10 flex flex-col justify-end">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white">Popular Destinations</h1>
            <p className="text-white/90 mt-2 max-w-2xl">
              Explore top cities people love. Tap any card to start planning.
            </p>
          </div>
        </div>
      </section>

      {/* ===== Controls ===== */}
      <main className="max-w-[72rem] mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-16 overflow-x-hidden">
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white rounded-3xl shadow-[0_6px_24px_rgba(0,0,0,.08)] p-4 md:p-5 mb-6">
          <div className="md:col-span-2 flex flex-wrap gap-2">
            {["All", "City", "Beach", "Culture", "Food", "Nature"].map((t) => (
              <button key={t} className="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-sm">
                {t}
              </button>
            ))}
          </div>
          <div className="md:col-span-1">
            <div className="relative w-full sm:w-72 md:ml-auto">
              <input
                type="search"
                placeholder="Search destinations…"
                className="w-full rounded-xl border border-gray-300 px-3 py-2 pl-9 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="absolute left-2.5 top-2.5 h-5 w-5 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-4.35-4.35M10 18a8 8 0 100-16 8 8 0 000 16z" />
              </svg>
            </div>
          </div>
        </section>

        {/* ===== Grid ===== */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((c) => (
            <article key={c.name} className="bg-white rounded-3xl shadow-[0_6px_24px_rgba(0,0,0,.08)] overflow-hidden">
              <Image src={c.img} alt={c.name} width={800} height={320} className="block w-full h-56 object-cover" />
              <div className="p-5">
                <h2 className="text-lg font-semibold text-blue-700">{c.name}</h2>
                <p className="text-gray-600 text-sm mt-1">{c.blurb}</p>
                <Link
                  href={`/builder?dest=${c.slug}`}
                  className="inline-block mt-3 px-4 py-2 bg-gray-100 rounded-2xl hover:bg-gray-200 text-sm"
                >
                  Plan Trip
                </Link>
              </div>
            </article>
          ))}
        </section>

        <p className="text-center text-xs text-gray-500 mt-6">
          Tip: place images under <code>public/assets/</code>.
        </p>
      </main>

      {/* ===== Footer ===== */}
      <footer className="max-w-[72rem] mx-auto px-4 sm:px-6 lg:px-8 pb-10 text-center text-sm text-gray-500">
        Wanderly Prototype • For demo purposes only.
      </footer>
    </div>
  );
}
