"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavBar() {
  const pathname = usePathname();

  const linkClass = (path: string) =>
    `px-3 py-2 rounded-md ${
      pathname === path
        ? "bg-blue-600 text-white"
        : "text-gray-700 hover:bg-blue-100"
    }`;

  return (
    <nav className="flex gap-4 p-4 bg-white shadow-md">
      <Link className={linkClass("/")} href="/">Home</Link>
      <Link className={linkClass("/popular")} href="/popular">Popular</Link>
      <Link className={linkClass("/builder")} href="/builder">Builder</Link>
      <Link className={linkClass("/budget")} href="/budget">Budget</Link>
      <Link className={linkClass("/share")} href="/share">Share</Link>
      <Link className={linkClass("/waitlist")} href="/waitlist">Waitlist</Link>
    </nav>
  );
}
