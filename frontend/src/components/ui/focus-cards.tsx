"use client";

import React from "react";
import Link from "next/link";

export interface FocusCardItem {
  title: string;
  src: string;
  subtitle?: string;
  tag?: string;
  href?: string;
}

export const FocusCard = React.memo(({ card }: { card: FocusCardItem }) => {
  const inner = (
    <div className="relative h-52 w-full overflow-hidden rounded-xl border border-line bg-[#14171f] transition-colors duration-200 hover:border-accent/60 md:h-60">
      <img
        src={card.src}
        alt={card.title}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-[#050814]/95 via-[#050814]/45 to-transparent p-5">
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
});

FocusCard.displayName = "FocusCard";

export function FocusCards({ cards }: { cards: FocusCardItem[] }) {
  return (
    <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((card) => (
        <FocusCard key={card.title} card={card} />
      ))}
    </div>
  );
}
