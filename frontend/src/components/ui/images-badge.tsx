"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";

interface Size {
  width: number;
  height: number;
}

export function ImagesBadge({
  text,
  images,
  folderSize = { width: 48, height: 36 },
  teaserImageSize = { width: 40, height: 28 },
  hoverImageSize = { width: 140, height: 108 },
  hoverTranslateY = -110,
  hoverSpread = 50,
  className = "",
}: {
  text: string;
  images: string[];
  folderSize?: Size;
  teaserImageSize?: Size;
  hoverImageSize?: Size;
  hoverTranslateY?: number;
  hoverSpread?: number;
  className?: string;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative inline-flex cursor-pointer items-center gap-3 rounded-full border border-line-strong bg-[#151821]/90 px-4 py-2 backdrop-blur-md transition hover:border-accent ${className}`}
    >
      {/* Interactive 3D Folder + Fanning Preview Cards */}
      <div
        className="relative shrink-0"
        style={{ width: folderSize.width, height: folderSize.height }}
      >
        {/* Back folder tab */}
        <div
          className="absolute inset-x-0 bottom-0 rounded-md border border-white/15 bg-[#1e2433]"
          style={{ height: folderSize.height * 0.85 }}
        />
        <div
          className="absolute left-0 top-0 rounded-t-sm bg-[#2a3347]"
          style={{ width: folderSize.width * 0.45, height: folderSize.height * 0.28 }}
        />

        {/* Fanning Images */}
        {images.slice(0, 3).map((src, idx) => {
          const offsetIndex = idx - 1; // -1, 0, 1
          const restRotate = offsetIndex * 6;
          const hoverRotate = offsetIndex * 14;
          const hoverX = offsetIndex * hoverSpread;

          return (
            <motion.div
              key={idx}
              initial={false}
              animate={{
                width: hovered ? hoverImageSize.width : teaserImageSize.width,
                height: hovered ? hoverImageSize.height : teaserImageSize.height,
                x: hovered
                  ? hoverX - (hoverImageSize.width - folderSize.width) / 2
                  : (folderSize.width - teaserImageSize.width) / 2 + offsetIndex * 2,
                y: hovered ? hoverTranslateY : -4 - idx * 2,
                rotate: hovered ? hoverRotate : restRotate,
                zIndex: hovered ? 30 + idx : 10 + idx,
              }}
              transition={{ type: "spring", stiffness: 280, damping: 22 }}
              className="pointer-events-none absolute bottom-1 left-0 overflow-hidden rounded-lg border border-white/25 bg-[#0b1020] shadow-xl"
            >
              <img
                src={src}
                alt={`Preview ${idx + 1}`}
                className="h-full w-full object-cover"
              />
            </motion.div>
          );
        })}

        {/* Front folder flap */}
        <motion.div
          animate={{ rotateX: hovered ? -25 : 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          style={{
            height: folderSize.height * 0.66,
            transformOrigin: "bottom center",
          }}
          className="absolute inset-x-0 bottom-0 z-20 rounded-md border border-accent/40 bg-gradient-to-b from-[#232b3d] to-[#141925] shadow-inner"
        />
      </div>

      {/* Badge Label */}
      <span className="font-mono text-xs font-medium text-ink">
        {text}
      </span>
    </div>
  );
}
