import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import Navbar from "@/components/Navbar";
import PwaRegister from "@/components/PwaRegister";

export const metadata: Metadata = {
  title: "QLearn AI — Interactive Quantum Algorithm Learning Platform",
  description:
    "Learn quantum computing visually, build circuits up to 8 qubits, simulate on Qiskit Aer, and understand results with QT, your context-grounded AI Quantum Mentor.",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/icon-192.png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#060b19",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="flex min-h-screen flex-col bg-[#060b19] text-slate-100 antialiased">
        <PwaRegister />
        <Navbar />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">{children}</main>
        <footer className="border-t border-slate-800/80 bg-[#050914] py-6 text-xs text-slate-400">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p>
              <span className="font-semibold text-cyan-300">QLearn AI</span> · SIH26140 · Smart
              Education · Software · Team ID 154581 — <span className="text-slate-200">The Backpropagators</span>
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/learn" className="hover:text-cyan-300">Curriculum</Link>
              <Link href="/algorithms" className="hover:text-cyan-300">Algorithms</Link>
              <Link href="/impact-lab" className="hover:text-cyan-300">Impact Lab</Link>
              <Link href="/circuit-lab" className="hover:text-cyan-300">Circuit Lab</Link>
              <Link href="/code-lab" className="hover:text-cyan-300">Code Lab</Link>
              <Link href="/impact" className="hover:text-cyan-300">Live Impact</Link>
              <Link href="/instructor" className="hover:text-cyan-300">Faculty</Link>
              <Link href="/offline" className="hover:text-cyan-300">Offline Info</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
