"use client";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CrisisSupportContent from "@/components/crisis/CrisisSupportContent";

/* Public crisis help: no login needed, linked from the footer on every page. */
export default function PublicCrisisPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 bg-cream">
        <CrisisSupportContent variant="public" />
      </main>
      <Footer />
    </div>
  );
}
