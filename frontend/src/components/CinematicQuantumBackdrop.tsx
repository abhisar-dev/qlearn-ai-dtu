"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface ParticleData {
  x: number;
  y: number;
  z: number;
  scale: number;
  rx: number;
  ry: number;
  rotSpeed: number;
  phase: number;
  colorIdx: number;
}

const PARTICLE_COUNT = 1150;

export default function CinematicQuantumBackdrop() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      52,
      Math.max(1, window.innerWidth) / Math.max(1, window.innerHeight),
      0.1,
      140
    );
    camera.position.set(0, 0, 28);

    const updateSize = () => {
      const width = Math.max(1, window.innerWidth);
      const height = Math.max(1, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    updateSize();
    renderer.setClearColor(0, 0);
    renderer.domElement.className = "block h-full w-full";
    container.appendChild(renderer.domElement);

    const geometry = new THREE.BoxGeometry(0.36, 0.36, 0.36);
    const material = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const mesh = new THREE.InstancedMesh(geometry, material, PARTICLE_COUNT);
    scene.add(mesh);

    const darkPalette = [
      new THREE.Color("#0ea5e9"),
      new THREE.Color("#38bdf8"),
      new THREE.Color("#7c3aed"),
      new THREE.Color("#a855f7"),
      new THREE.Color("#2dd4bf"),
      new THREE.Color("#34d399"),
      new THREE.Color("#312e81"),
    ];

    const lightPalette = [
      new THREE.Color("#0284c7"),
      new THREE.Color("#38bdf8"),
      new THREE.Color("#7c3aed"),
      new THREE.Color("#0d9488"),
      new THREE.Color("#059669"),
      new THREE.Color("#6366f1"),
    ];

    const particles: ParticleData[] = Array.from(
      { length: PARTICLE_COUNT },
      (_, idx) => {
        const s1 = 43758.5453 * Math.sin(12.9898 * idx);
        const r = s1 - Math.floor(s1);
        const s2 = 24634.6345 * Math.sin(78.233 * idx + 1.7);
        const o = s2 - Math.floor(s2);
        const s3 = 19532.1234 * Math.sin(39.425 * idx + 4.3);
        const d = s3 - Math.floor(s3);
        const s4 = 32411.981 * Math.sin(93.11 * idx + 8.9);
        const u = s4 - Math.floor(s4);

        const band = idx % 3;
        let x: number;
        let y: number;
        let z: number;

        if (band === 0) {
          const e = (r - 0.5) * 48;
          x = e + 4;
          y = 0.24 * e + (o - 0.5) * 21.6;
          z = -24 + 30 * d;
        } else if (band === 1) {
          x = (r - 0.5) * 62;
          y = (o - 0.5) * 40;
          z = -40 + 44 * d;
        } else {
          x = (r - 0.5) * 36 + (u > 0.5 ? 6 : -4);
          y = (o - 0.5) * 26;
          z = -30 + 24 * d;
        }

        return {
          x,
          y,
          z,
          scale: 0.3 + 0.95 * u,
          rx: r * Math.PI,
          ry: o * Math.PI,
          rotSpeed: 0.15 + 0.55 * u,
          phase: r * Math.PI * 2,
          colorIdx: idx,
        };
      }
    );

    const applyTheme = () => {
      const isLight = document.documentElement.classList.contains("light");
      const palette = isLight ? lightPalette : darkPalette;
      material.blending = isLight
        ? THREE.NormalBlending
        : THREE.AdditiveBlending;
      material.opacity = isLight ? 0.085 : 0.24;
      material.needsUpdate = true;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        mesh.setColorAt(i, palette[particles[i].colorIdx % palette.length]);
      }
      if (mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true;
      }
    };

    applyTheme();

    const dummy = new THREE.Object3D();
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = 0;
    const clock = new THREE.Clock();

    const renderFrame = (elapsed: number) => {
      currentX += (targetX - currentX) * 0.04;
      currentY += (targetY - currentY) * 0.04;
      camera.position.x = 2.2 * currentX;
      camera.position.y = 1.6 * currentY;
      camera.lookAt(0, 0, -6);

      mesh.rotation.y = 0.032 * elapsed;
      mesh.rotation.x = 0.08 * Math.sin(0.024 * elapsed);

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const p = particles[i];
        const px = p.x + 0.7 * Math.sin(0.18 * elapsed + p.phase);
        const py = p.y + 0.7 * Math.cos(0.16 * elapsed + p.phase);
        const s = p.scale * (0.88 + 0.18 * Math.sin(0.8 * elapsed + p.phase));

        dummy.position.set(px, py, p.z);
        dummy.rotation.set(
          p.rx + elapsed * p.rotSpeed * 0.35,
          p.ry + elapsed * p.rotSpeed * 0.45,
          0
        );
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }

      mesh.instanceMatrix.needsUpdate = true;
      renderer.render(scene, camera);
    };

    const animate = () => {
      renderFrame(clock.getElapsedTime());
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    const handleMouseMove = (event: MouseEvent) => {
      targetX = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetY = -(2 * (event.clientY / Math.max(1, window.innerHeight) - 0.5));
    };

    const handleResize = () => {
      updateSize();
      if (reducedMotion) {
        renderFrame(0);
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("resize", handleResize);

    const observer = new MutationObserver(() => {
      applyTheme();
      if (reducedMotion) {
        renderFrame(0);
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      observer.disconnect();
      geometry.dispose();
      material.dispose();
      mesh.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden print:hidden"
    />
  );
}
