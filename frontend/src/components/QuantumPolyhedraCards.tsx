"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";

type ShapeKind = "Tetrahedron" | "Octahedron" | "Icosahedron";

interface PillarCard {
  id: string;
  step: string;
  title: string;
  badge: string;
  shape: ShapeKind;
  color: number;
  accentHex: string;
  href: string;
  cta: string;
  points: string[];
}

const PILLARS: PillarCard[] = [
  {
    id: "learn",
    step: "01",
    title: "Learn & Visualize",
    badge: "Foundations",
    shape: "Tetrahedron",
    color: 0x38bdf8,
    accentHex: "#38BDF8",
    href: "/learn",
    cta: "Open Modules",
    points: [
      "11 modular quantum computing lessons",
      "9 interactive Bloch & interference visuals",
      "Superposition, phase & entanglement intuition",
    ],
  },
  {
    id: "build",
    step: "02",
    title: "Build & Simulate",
    badge: "Circuit + Code",
    shape: "Octahedron",
    color: 0xa855f7,
    accentHex: "#A855F7",
    href: "/circuit-lab",
    cta: "Launch Circuit Lab",
    points: [
      "1–8 qubit drag-and-drop Circuit Lab",
      "AST-validated Python / Qiskit Code Lab",
      "Real-time Qiskit Aer statevector & noise",
    ],
  },
  {
    id: "master",
    step: "03",
    title: "Algorithms & QT",
    badge: "AI Mentor",
    shape: "Icosahedron",
    color: 0x34d399,
    accentHex: "#34D399",
    href: "/mentor",
    cta: "Ask QT Mentor",
    points: [
      "Deutsch–Jozsa, Grover, QAOA & VQE labs",
      "Context-grounded AI Quantum Mentor (QT)",
      "Graded quizzes & Skill Passports",
    ],
  },
];

function PolyhedronCanvas({
  shape,
  color,
  mouseRef,
  isHovered,
}: {
  shape: ShapeKind;
  color: number;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  isHovered: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hoveredRef = useRef(isHovered);

  useEffect(() => {
    hoveredRef.current = isHovered;
  }, [isHovered]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const w = 320;
    const h = 170;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 100);
    camera.position.z = 5.4;

    const geometry =
      shape === "Tetrahedron"
        ? new THREE.TetrahedronGeometry(2.35, 0)
        : shape === "Octahedron"
        ? new THREE.OctahedronGeometry(2.2, 0)
        : new THREE.IcosahedronGeometry(2.2, 0);

    const material = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.28,
      roughness: 0.35,
      metalness: 0.35,
      side: THREE.DoubleSide,
    });

    const lineMaterial = new THREE.MeshBasicMaterial({
      color: 0xf8fafc,
      wireframe: true,
      transparent: true,
      opacity: 0.32,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    // 3 Nested Staggered Wireframe Echoes (inspired by Anna Batura's polyhedra cards)
    const lines = [0, 1, 2].map(() => {
      const line = new THREE.Mesh(geometry, lineMaterial);
      line.scale.set(1.18, 1.18, 1.18);
      line.rotation.set(0, 0, 0.6);
      scene.add(line);
      return line;
    });

    // Subtle floating satellite polyhedra in depth
    const sat1 = new THREE.Mesh(geometry, material);
    sat1.scale.set(0.32, 0.32, 0.32);
    sat1.position.set(4.2, 1.5, -2.5);
    scene.add(sat1);

    const sat2 = new THREE.Mesh(geometry, material);
    sat2.scale.set(0.26, 0.26, 0.26);
    sat2.position.set(-4.0, -1.4, -2.5);
    scene.add(sat2);

    // 3-Point Space Lighting
    scene.add(new THREE.AmbientLight(0x1a1a3d, 1.2));
    const l1 = new THREE.PointLight(0xffffff, 2.2, 20);
    l1.position.set(0, 5, 5);
    scene.add(l1);
    const l2 = new THREE.DirectionalLight(color, 1.8);
    l2.position.set(0, -2, 3);
    scene.add(l2);
    const l3 = new THREE.PointLight(0x38bdf8, 1.5, 25);
    l3.position.set(8, 6, 8);
    scene.add(l3);

    let rafId = 0;
    const clock = new THREE.Clock();
    const curRot = { x: 0.3, y: 0.5 };
    let curScale = 1;
    let spinAccum = 0;
    const echoRots = [
      { x: 0.3, y: 0.5, lerp: 0.12 },
      { x: 0.3, y: 0.5, lerp: 0.08 },
      { x: 0.3, y: 0.5, lerp: 0.05 },
    ];

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const activeHover = hoveredRef.current;

      // Smooth 3D zoom & faster spin on card hover
      const targetScale = activeHover ? 1.24 : 1.0;
      curScale += (targetScale - curScale) * 0.1;
      spinAccum += activeHover ? 0.025 : 0.006;

      mesh.scale.setScalar(curScale);
      const targetX = -Math.PI / 3 + mouseRef.current.y * Math.PI * 0.65 + Math.sin(t * 0.6) * 0.15;
      const targetY = Math.PI * 1.4 * mouseRef.current.x + spinAccum;

      curRot.x += (targetX - curRot.x) * 0.12;
      curRot.y += (targetY - curRot.y) * 0.12;
      mesh.rotation.set(curRot.x, curRot.y, 0.6);

      lines.forEach((line, idx) => {
        const er = echoRots[idx];
        er.x += (curRot.x - er.x) * er.lerp;
        er.y += (curRot.y - er.y) * er.lerp;
        line.scale.setScalar(1.18 * curScale);
        line.rotation.set(er.x, er.y, 0.6);
      });

      sat1.rotation.set(t * 0.5, t * 0.4, 0);
      sat2.rotation.set(-t * 0.4, t * 0.6, 0);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      geometry.dispose();
      material.dispose();
      lineMaterial.dispose();
      renderer.dispose();
    };
  }, [shape, color, mouseRef]);

  return (
    <canvas
      ref={canvasRef}
      width={320}
      height={170}
      className="mx-auto block h-[160px] w-full max-w-[320px]"
    />
  );
}

export default function QuantumPolyhedraCards() {
  const [selected, setSelected] = useState<string>("build");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mouseRef.current = {
        x: e.clientX / (window.innerWidth || 1),
        y: e.clientY / (window.innerHeight || 1),
      };
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-ink">Core Quantum Pillars</h2>
          <p className="text-xs text-ink-muted">
            Move cursor to rotate 3D quantum polyhedra · Select a stage to launch
          </p>
        </div>
        <span className="font-mono text-[11px] text-ink-subtle">3D WebGL · 01–03</span>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {PILLARS.map((card) => {
          const isSelected = selected === card.id;
          const isHovered = hoveredId === card.id;
          const isOtherHovered = hoveredId !== null && hoveredId !== card.id;

          return (
            <motion.div
              key={card.id}
              onMouseEnter={() => setHoveredId(card.id)}
              onMouseLeave={() => setHoveredId(null)}
              animate={{
                scale: isHovered ? 1.07 : isOtherHovered ? 0.96 : 1,
                y: isHovered ? -10 : 0,
                opacity: isOtherHovered ? 0.78 : 1,
              }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              className={isHovered ? "relative z-20 h-full" : "relative z-0 h-full"}
            >
              <CardContainer containerClassName="h-full">
                <CardBody
                  className={`cryo-glass group/card relative flex cursor-pointer flex-col justify-between transition-all duration-300 ${
                    isHovered
                      ? "border-accent shadow-[0_20px_50px_-10px_rgba(56,189,248,0.55)]"
                      : isSelected
                      ? "border-accent/70 shadow-[0_0_28px_-8px_rgba(56,189,248,0.45)]"
                      : "hover:border-line-strong"
                  }`}
                >
                  <div onClick={() => setSelected(card.id)} className="flex h-full flex-col justify-between [transform-style:preserve-3d]">
                    {/* Header */}
                    <CardItem
                      translateZ={50}
                      className="flex w-full items-center justify-between border-b border-line px-4 py-3"
                    >
                      <div>
                        <span className="font-mono text-[10px] text-ink-subtle">STAGE {card.step}</span>
                        <h3 className="text-base font-semibold text-ink">{card.title}</h3>
                      </div>
                      <span
                        className="rounded border px-2 py-0.5 font-mono text-[10px] font-medium"
                        style={{
                          borderColor: `${card.accentHex}55`,
                          color: card.accentHex,
                          backgroundColor: `${card.accentHex}18`,
                        }}
                      >
                        {card.badge}
                      </span>
                    </CardItem>

                    {/* 3D Polyhedron Canvas popping out in Z-space */}
                    <CardItem translateZ={110} className="relative w-full py-2">
                      <PolyhedronCanvas
                        shape={card.shape}
                        color={card.color}
                        mouseRef={mouseRef}
                        isHovered={isHovered}
                      />
                    </CardItem>

                  {/* Points */}
                  <CardItem
                    as="ul"
                    translateZ={40}
                    className="w-full space-y-1.5 border-t border-line px-4 py-3 text-xs text-ink-muted"
                  >
                    {card.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: card.accentHex }}
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </CardItem>

                  {/* Footer CTA */}
                  <CardItem
                    translateZ={30}
                    className="w-full rounded-b-[10px] border-t border-line bg-surface/60 px-4 py-3"
                  >
                    <Link
                      href={card.href}
                      className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-xs font-medium transition ${
                        isSelected
                          ? "bg-accent text-accent-fg hover:bg-accent-hover"
                          : "border border-line-strong bg-subtle/60 text-ink hover:border-accent hover:text-accent"
                      }`}
                    >
                      <span>{card.cta}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </CardItem>
                  </div>
                </CardBody>
              </CardContainer>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
