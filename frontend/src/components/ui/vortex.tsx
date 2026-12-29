"use client";

import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";

interface VortexProps {
  children?: React.ReactNode;
  className?: string;
  containerClassName?: string;
  particleCount?: number;
  baseHue?: number;
  rangeHue?: number;
  backgroundColor?: string;
}

// Lightweight deterministic 2D smooth value/gradient noise (zero external dependency)
function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function noise2D(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

export const Vortex = ({
  children,
  className = "",
  containerClassName = "",
  particleCount = 420,
  baseHue = 205,
  rangeHue = 95,
  backgroundColor = "#040711",
}: VortexProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const particlePropCount = 9;
    const particlePropsLength = particleCount * particlePropCount;
    const particleProps = new Float32Array(particlePropsLength);
    const center: [number, number] = [0, 0];
    let tick = 0;
    let rafId = 0;

    const rand = (n: number) => n * Math.random();
    const randRange = (n: number) => n - rand(2 * n);
    const fadeInOut = (t: number, m: number) => {
      const hm = 0.5 * m;
      return Math.abs(((t + hm) % m) - hm) / hm;
    };
    const lerp = (n1: number, n2: number, speed: number) =>
      (1 - speed) * n1 + speed * n2;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width));
      canvas.height = Math.max(1, Math.floor(rect.height));
      center[0] = 0.5 * canvas.width;
      center[1] = 0.5 * canvas.height;
    };

    const initParticle = (i: number) => {
      const x = rand(canvas.width);
      const y = center[1] + randRange(120);
      const vx = 0;
      const vy = 0;
      const life = 0;
      const ttl = 60 + rand(150);
      const speed = 0.35 + rand(1.3);
      const radius = 1 + rand(1.8);
      const hue = baseHue + rand(rangeHue);
      particleProps.set([x, y, vx, vy, life, ttl, speed, radius, hue], i);
    };

    resize();
    for (let i = 0; i < particlePropsLength; i += particlePropCount) {
      initParticle(i);
    }

    const draw = () => {
      tick++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particlePropsLength; i += particlePropCount) {
        const i2 = 1 + i,
          i3 = 2 + i,
          i4 = 3 + i,
          i5 = 4 + i,
          i6 = 5 + i,
          i7 = 6 + i,
          i8 = 7 + i,
          i9 = 8 + i;

        const x = particleProps[i];
        const y = particleProps[i2];
        const n = noise2D(x * 0.0022, y * 0.0022 + tick * 0.0018) * 3 * Math.PI * 2;
        const vx = lerp(particleProps[i3], Math.cos(n), 0.5);
        const vy = lerp(particleProps[i4], Math.sin(n), 0.5);
        let life = particleProps[i5];
        const ttl = particleProps[i6];
        const speed = particleProps[i7];
        const x2 = x + vx * speed;
        const y2 = y + vy * speed;
        const radius = particleProps[i8];
        const hue = particleProps[i9];

        ctx.save();
        ctx.lineCap = "round";
        ctx.lineWidth = radius;
        ctx.strokeStyle = `hsla(${hue}, 100%, 62%, ${fadeInOut(life, ttl) * 0.85})`;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();

        life++;
        particleProps[i] = x2;
        particleProps[i2] = y2;
        particleProps[i3] = vx;
        particleProps[i4] = vy;
        particleProps[i5] = life;

        if (
          x2 > canvas.width ||
          x2 < 0 ||
          y2 > canvas.height ||
          y2 < 0 ||
          life > ttl
        ) {
          initParticle(i);
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    draw();
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [particleCount, baseHue, rangeHue, backgroundColor]);

  return (
    <div ref={containerRef} className={`relative h-full w-full ${containerClassName}`}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="pointer-events-none absolute inset-0 z-0"
      >
        <canvas ref={canvasRef} className="h-full w-full" />
      </motion.div>
      <div className={`relative z-10 ${className}`}>{children}</div>
    </div>
  );
};
