"use client";

import React, { useState } from "react";
import Link from "next/link";

export interface FocusCardItem {
  title: string;
  src: string;
  subtitle?: string;
  tag?: string;
  href?: string;
}

export const FocusCard = React.memo(
  ({
    card,
    index,
    hovered,
    setHovered,
  }: {
    card: FocusCardItem;
    index: number;
    hovered: number | null;
    setHovered: React.Dispatch<React.SetStateAction<number | null>>;
  }) => {
    const inner = (
      <div
        onMouseEnter={() => setHovered(index)}
        onMouseLeave={() => setHovered(null)}
        className={`relative h-52 w-full overflow-hidden rounded-xl border border-line bg-[#14171f] transition-all duration-300 ease-out md:h-60 ${
          hovered !== null && hovered !== index
            ? "scale-[0.97] opacity-60 blur-[2px]"
            : hovered === index
            ? "scale-[1.02] border-accent/70 shadow-[0_18px_40px_-14px_rgba(56,189,248,0.45)]"
            : ""
        }`}
      >
        <img
          src={card.src}
          alt={card.title}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500"
        />
        <div
          className={`absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-[#050814]/95 via-[#050814]/45 to-transparent p-5 transition-opacity duration-300 ${
            hovered === index ? "opacity-100" : "opacity-85"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            {card.tag && (
              <span className="rounded border border-accent/40 bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-medium text-accent">
                {card.tag}
              </span>
            )}
          </div>
          <div>
            <div className="bg-gradient-to-b from-white to-slate-300 bg-clip-text text-lg font-semibold text-transparent md:text-xl">
              {card.title}
            </div>
            {card.subtitle && (
              <p className="mt-1 text-xs text-ink-muted">{card.subtitle}</p>
            )}
          </div>
        </div>
      </div>
    );

    if (card.href) {
      return (
        <Link href={card.href} className="block">
          {inner}
        </Link>
      );
    }
    return inner;
  }
);

FocusCard.displayName = "FocusCard";

export function FocusCards({ cards }: { cards: FocusCardItem[] }) {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((card, index) => (
        <FocusCard
          key={card.title}
          card={card}
          index={index}
          hovered={hovered}
          setHovered={setHovered}
        />
      ))}
    </div>
  );
}
