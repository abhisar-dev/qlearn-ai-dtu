"use client";

import { useState } from "react";
import { motion } from "framer-motion";

export type TabItem = {
  title: string;
  value: string;
  content?: React.ReactNode;
};

export const Tabs = ({
  tabs: propTabs,
  containerClassName = "",
  activeTabClassName = "",
  tabClassName = "",
  contentClassName = "",
}: {
  tabs: TabItem[];
  containerClassName?: string;
  activeTabClassName?: string;
  tabClassName?: string;
  contentClassName?: string;
}) => {
  const [active, setActive] = useState<TabItem>(propTabs[0]);
  const [tabs, setTabs] = useState<TabItem[]>(propTabs);
  const [hovering, setHovering] = useState(false);

  const moveSelectedTabToTop = (idx: number) => {
    const newTabs = [...propTabs];
    const selectedTab = newTabs.splice(idx, 1);
    newTabs.unshift(selectedTab[0]);
    setTabs(newTabs);
    setActive(newTabs[0]);
  };

  return (
    <>
      <div
        className={`relative flex w-full max-w-full flex-row flex-wrap items-center justify-start gap-1.5 overflow-x-auto no-scrollbar sm:overflow-visible ${containerClassName}`}
      >
        {propTabs.map((tab, idx) => {
          const isActive = active.value === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => moveSelectedTabToTop(idx)}
              onMouseEnter={() => setHovering(true)}
              onMouseLeave={() => setHovering(false)}
              className={`relative rounded-full px-4 py-2 text-xs font-medium transition ${tabClassName}`}
              style={{ transformStyle: "preserve-3d" }}
            >
              {isActive && (
                <motion.div
                  layoutId="qlearn-active-tab-pill"
                  transition={{ type: "spring", bounce: 0.28, duration: 0.55 }}
                  className={`absolute inset-0 rounded-full bg-accent shadow-[0_0_18px_rgba(56,189,248,0.45)] ${activeTabClassName}`}
                />
              )}
              <span
                className={`relative block ${
                  isActive ? "font-semibold text-accent-fg" : "text-ink-muted hover:text-ink"
                }`}
              >
                {tab.title}
              </span>
            </button>
          );
        })}
      </div>

      <FadeInDiv
        tabs={tabs}
        active={active}
        key={active.value}
        hovering={hovering}
        className={`mt-8 ${contentClassName}`}
      />
    </>
  );
};

export const FadeInDiv = ({
  className = "",
  tabs,
  hovering,
}: {
  className?: string;
  key?: string;
  tabs: TabItem[];
  active: TabItem;
  hovering?: boolean;
}) => {
  const isActive = (tab: TabItem) => tab.value === tabs[0].value;

  return (
    <div className={`relative h-full w-full ${className}`}>
      {tabs.map((tab, idx) => (
        <motion.div
          key={tab.value}
          layoutId={tab.value}
          style={{
            scale: 1 - idx * 0.055,
            top: hovering ? idx * -28 : idx * -12,
            zIndex: -idx,
            opacity: idx < 4 ? 1 - idx * 0.18 : 0,
          }}
          animate={{
            y: isActive(tab) ? [0, 18, 0] : 0,
          }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="absolute left-0 top-0 h-full w-full"
        >
          {tab.content}
        </motion.div>
      ))}
    </div>
  );
};
