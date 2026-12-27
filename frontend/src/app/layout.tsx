import type { Metadata, Viewport } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "QLearn AI — Interactive Quantum Algorithm Learning Platform",
  description:
    "Learn quantum computing visually, build circuits up to 8 qubits, simulate on Qiskit Aer, and understand results with QT, your context-grounded AI Quantum Mentor.",
  manifest: "/manifest.json",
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
      <body className="min-h-screen bg-[#060b19] text-slate-100 antialiased">
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      </body>
    </html>
  );
}
