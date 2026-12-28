"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export interface QuantumStatePreset {
  id: string;
  label: string;
  gate: string;
  theta: number; // polar angle from +Z (|0>)
  phi: number;   // azimuthal angle
  ket: string;
  p0: number;
  p1: number;
}

export const QUANTUM_PRESETS: QuantumStatePreset[] = [
  { id: "zero", label: "Reset |0⟩", gate: "I", theta: 0, phi: 0, ket: "|0⟩", p0: 100, p1: 0 },
  { id: "plus", label: "Hadamard", gate: "H", theta: Math.PI / 2, phi: 0, ket: "(|0⟩+|1⟩)/√2", p0: 50, p1: 50 },
  { id: "one", label: "Pauli-X", gate: "X", theta: Math.PI, phi: 0, ket: "|1⟩", p0: 0, p1: 100 },
  { id: "i", label: "Phase S·H", gate: "S", theta: Math.PI / 2, phi: Math.PI / 2, ket: "(|0⟩+i|1⟩)/√2", p0: 50, p1: 50 },
  { id: "minus", label: "Z·H", gate: "Z", theta: Math.PI / 2, phi: Math.PI, ket: "(|0⟩-|1⟩)/√2", p0: 50, p1: 50 },
];

export default function QuantumCryoCanvas() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [preset, setPreset] = useState<QuantumStatePreset>(QUANTUM_PRESETS[1]);
  const [webglOk, setWebglOk] = useState(true);
  const targetAnglesRef = useRef({ theta: Math.PI / 2, phi: 0 });

  useEffect(() => {
    targetAnglesRef.current = { theta: preset.theta, phi: preset.phi };
  }, [preset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setWebglOk(false);
      return;
    }

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 320;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 4.4);

    // 3D Lighting for depth & neon rim highlights
    scene.add(new THREE.AmbientLight(0x1a1a3d, 1.4));
    const cyanLight = new THREE.PointLight(0x00bfff, 4.5, 14);
    cyanLight.position.set(3.2, 2.6, 3.5);
    scene.add(cyanLight);
    const violetLight = new THREE.PointLight(0x8a2be2, 4.0, 14);
    violetLight.position.set(-3.2, -2.2, 2.5);
    scene.add(violetLight);
    const greenLight = new THREE.PointLight(0x00ff7f, 2.8, 12);
    greenLight.position.set(0, 3.0, -2.0);
    scene.add(greenLight);

    const root = new THREE.Group();
    scene.add(root);

    // 1. Electric Blue Bloch Sphere Wireframe (#00BFFF)
    const sphereGeo = new THREE.SphereGeometry(1.18, 28, 20);
    const wireGeo = new THREE.WireframeGeometry(sphereGeo);
    const wireMat = new THREE.LineBasicMaterial({
      color: 0x00bfff,
      transparent: true,
      opacity: 0.26,
    });
    const blochWire = new THREE.LineSegments(wireGeo, wireMat);
    root.add(blochWire);

    // Layered Cosmic Indigo translucent core (#1A1A3D)
    const coreGeo = new THREE.SphereGeometry(1.15, 32, 32);
    const coreMat = new THREE.MeshPhongMaterial({
      color: 0x1a1a3d,
      emissive: 0x0d1f2d,
      specular: 0x00bfff,
      shininess: 80,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    root.add(new THREE.Mesh(coreGeo, coreMat));

    // 2. Lit 3D Gyroscope Rings (#00BFFF + #8A2BE2 + #00FF7F)
    const eqGeo = new THREE.TorusGeometry(1.22, 0.015, 16, 96);
    const eqMat = new THREE.MeshStandardMaterial({
      color: 0x00bfff,
      emissive: 0x00bfff,
      emissiveIntensity: 0.45,
      metalness: 0.6,
      roughness: 0.2,
    });
    const eqRing = new THREE.Mesh(eqGeo, eqMat);
    eqRing.rotation.x = Math.PI / 2;
    root.add(eqRing);

    const goldRingGeo = new THREE.TorusGeometry(1.52, 0.013, 16, 96);
    const goldRingMat = new THREE.MeshStandardMaterial({
      color: 0x8a2be2,
      emissive: 0x8a2be2,
      emissiveIntensity: 0.55,
      metalness: 0.5,
      roughness: 0.25,
    });
    const goldRing1 = new THREE.Mesh(goldRingGeo, goldRingMat);
    goldRing1.rotation.set(Math.PI / 3, Math.PI / 6, 0);
    root.add(goldRing1);

    const outerRingGeo = new THREE.TorusGeometry(1.74, 0.01, 16, 96);
    const outerRingMat = new THREE.MeshStandardMaterial({
      color: 0x00ff7f,
      emissive: 0x00ff7f,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.65,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.set(-Math.PI / 4, Math.PI / 5, 0);
    root.add(outerRing);

    // 3. Axes (Z-axis |0> to |1>)
    const axisMat = new THREE.LineBasicMaterial({ color: 0x00bfff, transparent: true, opacity: 0.45 });
    const zAxisPts = [new THREE.Vector3(0, -1.4, 0), new THREE.Vector3(0, 1.4, 0)];
    const xAxisPts = [new THREE.Vector3(-1.35, 0, 0), new THREE.Vector3(1.35, 0, 0)];
    root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(zAxisPts), axisMat));
    root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(xAxisPts), axisMat));

    // 4. Animated 3D State Vector Arrow (#00FF7F Neon Green + #00BFFF Glow Halo)
    const vectorGroup = new THREE.Group();
    const shaftGeo = new THREE.CylinderGeometry(0.026, 0.026, 1.04, 16);
    shaftGeo.translate(0, 0.52, 0);
    const shaftMat = new THREE.MeshStandardMaterial({
      color: 0x00ff7f,
      emissive: 0x00ff7f,
      emissiveIntensity: 0.65,
    });
    const shaft = new THREE.Mesh(shaftGeo, shaftMat);
    vectorGroup.add(shaft);

    const tipGeo = new THREE.ConeGeometry(0.088, 0.23, 18);
    tipGeo.translate(0, 1.11, 0);
    const tipMat = new THREE.MeshStandardMaterial({
      color: 0x00ff7f,
      emissive: 0x00ff7f,
      emissiveIntensity: 0.8,
    });
    const tip = new THREE.Mesh(tipGeo, tipMat);
    vectorGroup.add(tip);

    const haloGeo = new THREE.SphereGeometry(0.12, 16, 16);
    haloGeo.translate(0, 1.15, 0);
    const haloMat = new THREE.MeshBasicMaterial({ color: 0x00bfff, transparent: true, opacity: 0.35 });
    vectorGroup.add(new THREE.Mesh(haloGeo, haloMat));

    root.add(vectorGroup);

    // 5. Electric Neon Particle Field (#00BFFF, #8A2BE2, #00FF7F)
    const particleCount = 110;
    const posArray = new Float32Array(particleCount * 3);
    const colorArray = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color(0x00bfff),
      new THREE.Color(0x8a2be2),
      new THREE.Color(0x00ff7f),
    ];

    for (let i = 0; i < particleCount; i++) {
      const r = 1.65 + Math.random() * 1.45;
      const a = Math.random() * Math.PI * 2;
      const b = Math.acos(2 * Math.random() - 1);
      posArray[i * 3] = r * Math.sin(b) * Math.cos(a);
      posArray[i * 3 + 1] = r * Math.cos(b);
      posArray[i * 3 + 2] = r * Math.sin(b) * Math.sin(a);

      const c = palette[i % palette.length];
      colorArray[i * 3] = c.r;
      colorArray[i * 3 + 1] = c.g;
      colorArray[i * 3 + 2] = c.b;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
    particlesGeo.setAttribute("color", new THREE.BufferAttribute(colorArray, 3));
    const particlesMat = new THREE.PointsMaterial({
      size: 0.045,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
    });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particles);

    // Mouse Parallax State
    const pointer = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    container.addEventListener("pointermove", onPointerMove);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 320;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // Smooth animation state
    let curTheta = targetAnglesRef.current.theta;
    let curPhi = targetAnglesRef.current.phi;
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Interpolate Bloch vector
      curTheta += (targetAnglesRef.current.theta - curTheta) * 0.08;
      curPhi += (targetAnglesRef.current.phi - curPhi) * 0.08;

      const vx = Math.sin(curTheta) * Math.cos(curPhi);
      const vy = Math.cos(curTheta); // +Y = |0>, -Y = |1> in Three.js
      const vz = Math.sin(curTheta) * Math.sin(curPhi);
      const dir = new THREE.Vector3(vx, vy, vz).normalize();
      vectorGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

      // Gentle gyro & particle motion + pointer parallax
      root.rotation.y = t * 0.22 + pointer.x * 0.35;
      root.rotation.x = 0.18 - pointer.y * 0.22;
      goldRing1.rotation.z = t * 0.35;
      outerRing.rotation.y = -t * 0.28;
      particles.rotation.y = -t * 0.06 + pointer.x * 0.12;
      particles.rotation.x = Math.sin(t * 0.2) * 0.08;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, []);

  return (
    <div className="cryo-glass relative flex h-full flex-col justify-between overflow-hidden p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-ink-muted">
            3D Cryo Bloch Core
          </span>
        </div>
        <span className="rounded border border-gold/30 bg-gold-soft px-2 py-0.5 font-mono text-[11px] font-medium text-gold">
          {preset.ket}
        </span>
      </div>

      {/* WebGL 3D Canvas */}
      <div className="relative my-2 h-[250px] w-full">
        {webglOk ? (
          <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
        ) : (
          <div className="flex h-full items-center justify-center rounded-lg border border-line bg-subtle font-mono text-xs text-ink-muted">
            3D Bloch Sphere ({preset.ket})
          </div>
        )}
        <div className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 font-mono text-[10px] text-ink-subtle">
          Move cursor to orbit · Click gate to rotate state
        </div>
      </div>

      {/* Live Probability Bar + Gate Controls */}
      <div className="space-y-2.5 border-t border-line pt-3">
        <div className="flex items-center justify-between font-mono text-[11px]">
          <span className="text-accent">P(|0⟩) {preset.p0}%</span>
          <span className="text-gold">P(|1⟩) {preset.p1}%</span>
        </div>
        <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-subtle">
          <div
            className="bg-accent transition-all duration-300"
            style={{ width: `${preset.p0}%` }}
          />
          <div
            className="bg-gold transition-all duration-300"
            style={{ width: `${preset.p1}%` }}
          />
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {QUANTUM_PRESETS.map((p) => {
            const active = p.id === preset.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setPreset(p)}
                className={`rounded border px-2 py-1 font-mono text-[11px] transition ${
                  active
                    ? "border-accent bg-accent-soft text-accent"
                    : "border-line bg-subtle text-ink-muted hover:border-line-strong hover:text-ink"
                }`}
              >
                {p.gate}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
