// App.jsx
import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";   // <-- new
import Landing from "./pages/Landing";
import Popular from "./pages/Popular";
import Builder from "./pages/Builder";
import Budget from "./pages/Budget";
import Share from "./pages/Share";
import Waitlist from "./pages/Waitlist";

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <Header />   {/* global, responsive header */}
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/popular" element={<Popular />} />
        <Route path="/builder" element={<Builder />} />
        <Route path="/budget" element={<Budget />} />
        <Route path="/share" element={<Share />} />
        <Route path="/waitlist" element={<Waitlist />} />
      </Routes>
    </div>
  );
}
