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
  const assemblyTriggerRef = useRef(0);

  useEffect(() => {
    targetAnglesRef.current = { theta: preset.theta, phi: preset.phi };
    assemblyTriggerRef.current = 0; // trigger subtle pulse re-assembly on gate change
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

    // 5. Particle Assembly System (360 particles swirl from chaos into the 3D Bloch Sphere)
    const particleCount = 360;
    const posArray = new Float32Array(particleCount * 3);
    const scatterArray = new Float32Array(particleCount * 3);
    const targetArray = new Float32Array(particleCount * 3);
    const colorArray = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color(0x00bfff),
      new THREE.Color(0x8a2be2),
      new THREE.Color(0x00ff7f),
    ];

    for (let i = 0; i < particleCount; i++) {
      // Scattered starting positions (far outer cloud)
      const sr = 3.2 + Math.random() * 3.4;
      const sa = Math.random() * Math.PI * 2;
      const sb = Math.acos(2 * Math.random() - 1);
      const sx = sr * Math.sin(sb) * Math.cos(sa);
      const sy = sr * Math.cos(sb);
      const sz = sr * Math.sin(sb) * Math.sin(sa);
      scatterArray[i * 3] = sx;
      scatterArray[i * 3 + 1] = sy;
      scatterArray[i * 3 + 2] = sz;
      posArray[i * 3] = sx;
      posArray[i * 3 + 1] = sy;
      posArray[i * 3 + 2] = sz;

      // Assembled target positions (Bloch sphere shell + orbital rings)
      let tx = 0;
      let ty = 0;
      let tz = 0;
      if (i < 240) {
        // Fibonacci-like distribution on sphere shell (r = 1.18)
        const phi = Math.acos(1 - (2 * (i + 0.5)) / 240);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        tx = 1.19 * Math.sin(phi) * Math.cos(theta);
        ty = 1.19 * Math.cos(phi);
        tz = 1.19 * Math.sin(phi) * Math.sin(theta);
      } else {
        // Outer orbital halo ring
        const angle = ((i - 240) / 120) * Math.PI * 2;
        const rr = 1.52 + (i % 3) * 0.11;
        tx = rr * Math.cos(angle);
        ty = Math.sin(angle * 2) * 0.32;
        tz = rr * Math.sin(angle);
      }
      targetArray[i * 3] = tx;
      targetArray[i * 3 + 1] = ty;
      targetArray[i * 3 + 2] = tz;

      const c = palette[i % palette.length];
      colorArray[i * 3] = c.r;
      colorArray[i * 3 + 1] = c.g;
      colorArray[i * 3 + 2] = c.b;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
    particlesGeo.setAttribute("color", new THREE.BufferAttribute(colorArray, 3));
    const particlesMat = new THREE.PointsMaterial({
      size: 0.048,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
    });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    root.add(particles);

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

      // Advance Particle Assembly (0 -> 1 with smooth ease-out)
      if (assemblyTriggerRef.current < 1) {
        assemblyTriggerRef.current = Math.min(1, assemblyTriggerRef.current + 0.018);
      }
      const rawP = assemblyTriggerRef.current;
      const ease = 1 - Math.pow(1 - rawP, 3);
      const swirl = (1 - ease) * 2.4;

      const posAttr = particlesGeo.getAttribute("position") as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        const ix = i * 3;
        const sx = scatterArray[ix];
        const sy = scatterArray[ix + 1];
        const sz = scatterArray[ix + 2];
        const tx = targetArray[ix];
        const ty = targetArray[ix + 1];
        const tz = targetArray[ix + 2];

        // Lerp from scattered cloud to Bloch sphere + orbital swirl
        const bx = sx + (tx - sx) * ease;
        const by = sy + (ty - sy) * ease;
        const bz = sz + (tz - sz) * ease;

        const cosS = Math.cos(swirl);
        const sinS = Math.sin(swirl);
        arr[ix] = bx * cosS - bz * sinS;
        arr[ix + 1] = by + Math.sin(t * 2 + i * 0.1) * 0.012 * ease;
        arr[ix + 2] = bx * sinS + bz * cosS;
      }
      posAttr.needsUpdate = true;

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
