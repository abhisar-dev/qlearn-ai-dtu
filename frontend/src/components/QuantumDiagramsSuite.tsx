"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Play, Pause } from "lucide-react";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";

/* -------------------------------------------------------------------------- */
/* Diagram 01: True 3D Real-Time Quantum Phase Interference Waves (Three.js)  */
/* -------------------------------------------------------------------------- */
function WaveInterferenceDiagram() {
  const [phaseDeg, setPhaseDeg] = useState(45);
  const phaseRef = useRef(phaseDeg);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    phaseRef.current = phaseDeg;
  }, [phaseDeg]);

  const phaseRad = (phaseDeg * Math.PI) / 180;
  const prob0 = Math.round(Math.pow(Math.cos(phaseRad / 2), 2) * 100);
  const prob1 = 100 - prob0;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      return;
    }

    const w = 320;
    const h = 155;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    camera.position.set(0, 1.3, 4.4);
    camera.lookAt(0, 0, 0);

    const root = new THREE.Group();
    scene.add(root);

    // Subtle 3D reference grid plane
    const grid = new THREE.GridHelper(6, 12, 0x38bdf8, 0x1e293b);
    grid.position.y = -0.75;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.25;
    root.add(grid);

    const segments = 64;
    const makeWaveLine = (color: number, zPos: number, opacity = 0.9) => {
      const pts = new Float32Array((segments + 1) * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pts, 3));
      const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
      const line = new THREE.Line(geo, mat);
      line.position.z = zPos;
      root.add(line);
      return { geo, pts };
    };

    const waveA = makeWaveLine(0x38bdf8, -0.55, 0.7);
    const waveB = makeWaveLine(0xa855f7, 0.0, 0.75);
    const waveSum = makeWaveLine(0x34d399, 0.55, 1.0);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const phi = (phaseRef.current * Math.PI) / 180;
      const ampRatio = Math.cos(phi / 2);

      for (let i = 0; i <= segments; i++) {
        const u = i / segments;
        const x = (u - 0.5) * 5.2;
        const phaseBase = u * Math.PI * 4 - t * 2.8;

        const yA = Math.sin(phaseBase) * 0.42;
        const yB = Math.sin(phaseBase + phi) * 0.42;
        const ySum = Math.sin(phaseBase + phi / 2) * 0.78 * ampRatio;

        waveA.pts[i * 3] = x;
        waveA.pts[i * 3 + 1] = yA;
        waveA.pts[i * 3 + 2] = 0;

        waveB.pts[i * 3] = x;
        waveB.pts[i * 3 + 1] = yB;
        waveB.pts[i * 3 + 2] = 0;

        waveSum.pts[i * 3] = x;
        waveSum.pts[i * 3 + 1] = ySum;
        waveSum.pts[i * 3 + 2] = 0;
      }

      waveA.geo.attributes.position.needsUpdate = true;
      waveB.geo.attributes.position.needsUpdate = true;
      waveSum.geo.attributes.position.needsUpdate = true;

      root.rotation.y = Math.sin(t * 0.4) * 0.22;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      waveA.geo.dispose();
      waveB.geo.dispose();
      waveSum.geo.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <CardContainer containerClassName="h-full">
      <CardBody className="cryo-glass flex h-full flex-col justify-between p-5">
        <CardItem translateZ={40} className="flex w-full items-center justify-between gap-2 border-b border-line pb-3">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-accent">
              Diagram 01 · 3D Wave Physics
            </span>
            <h3 className="text-sm font-semibold text-ink">Quantum Phase Interference</h3>
          </div>
          <span className="rounded border border-accent/40 bg-accent-soft px-2 py-0.5 font-mono text-[11px] text-accent">
            φ = {phaseDeg}°
          </span>
        </CardItem>

        <CardItem translateZ={90} className="my-4 w-full rounded-lg border border-line bg-[#060a14]/90 p-2">
          <canvas ref={canvasRef} width={320} height={155} className="mx-auto block h-[140px] w-full" />
          <div className="mt-1.5 flex items-center justify-between px-1 font-mono text-[10px]">
            <span className="text-sky-400">|0⟩</span>
            <span className="text-purple-400">e^(iφ)|1⟩</span>
            <span className="text-emerald-400">
              {prob0 > 70 ? "Constructive" : prob0 < 30 ? "Destructive" : "Partial"} ({prob0}%/{prob1}%)
            </span>
          </div>
        </CardItem>

        <CardItem translateZ={30} className="w-full space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-ink-muted">
            <span>Adjust relative phase φ</span>
            <span className="font-mono text-ink">{phaseDeg}°</span>
          </div>
          <input
            type="range"
            min={0}
            max={360}
            value={phaseDeg}
            onChange={(e) => setPhaseDeg(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-[#38BDF8]"
          />
        </CardItem>
      </CardBody>
    </CardContainer>
  );
}

/* -------------------------------------------------------------------------- */
/* Diagram 02: True 3D Grover Amplitude Columns (Three.js)                    */
/* -------------------------------------------------------------------------- */
const GROVER_STEPS = [
  {
    label: "1. Init |s⟩",
    desc: "Hadamard creates equal +0.50 amplitude on all 4 basis states.",
    amps: [0.5, 0.5, 0.5, 0.5],
  },
  {
    label: "2. Oracle",
    desc: "Oracle flips target |10⟩ below the zero plane (−0.50 phase).",
    amps: [0.5, 0.5, -0.5, 0.5],
  },
  {
    label: "3. Diffusion",
    desc: "Mean inversion amplifies target |10⟩ ★ to 1.00 (100%).",
    amps: [0.05, 0.05, 1.0, 0.05],
  },
];

function GroverAmplificationDiagram() {
  const [step, setStep] = useState(2);
  const [playing, setPlaying] = useState(true);
  const targetAmpsRef = useRef<number[]>(GROVER_STEPS[2].amps);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    targetAmpsRef.current = GROVER_STEPS[step].amps;
  }, [step]);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setStep((s) => (s + 1) % GROVER_STEPS.length);
    }, 2200);
    return () => clearInterval(id);
  }, [playing]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      return;
    }

    const w = 320;
    const h = 155;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 100);
    camera.position.set(0, 1.15, 4.6);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const dir = new THREE.DirectionalLight(0x38bdf8, 1.6);
    dir.position.set(3, 5, 4);
    scene.add(dir);

    const root = new THREE.Group();
    scene.add(root);

    // Zero-amplitude reference plane
    const grid = new THREE.GridHelper(4.8, 8, 0x64748b, 0x1e293b);
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.35;
    root.add(grid);

    const barGeo = new THREE.BoxGeometry(0.55, 1, 0.55);
    const barColors = [0x38bdf8, 0x38bdf8, 0x34d399, 0x38bdf8];
    const bars = [-1.5, -0.5, 0.5, 1.5].map((x, idx) => {
      const mat = new THREE.MeshStandardMaterial({
        color: barColors[idx],
        emissive: barColors[idx],
        emissiveIntensity: idx === 2 ? 0.45 : 0.2,
        roughness: 0.25,
        metalness: 0.4,
      });
      const mesh = new THREE.Mesh(barGeo, mat);
      mesh.position.x = x;
      root.add(mesh);
      return { mesh, mat };
    });

    const curAmps = [0.05, 0.05, 1.0, 0.05];
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      bars.forEach(({ mesh, mat }, idx) => {
        curAmps[idx] += (targetAmpsRef.current[idx] - curAmps[idx]) * 0.1;
        const val = curAmps[idx];
        const height = Math.max(0.08, Math.abs(val) * 1.45);
        mesh.scale.y = height;
        mesh.position.y = (val >= 0 ? 1 : -1) * (height / 2);

        if (val < -0.05) {
          mat.color.setHex(0xa855f7);
          mat.emissive.setHex(0xa855f7);
        } else if (idx === 2) {
          mat.color.setHex(0x34d399);
          mat.emissive.setHex(0x34d399);
        } else {
          mat.color.setHex(0x38bdf8);
          mat.emissive.setHex(0x38bdf8);
        }
      });

      root.rotation.y = Math.sin(t * 0.45) * 0.3;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      barGeo.dispose();
      bars.forEach((b) => b.mat.dispose());
      renderer.dispose();
    };
  }, []);

  const cur = GROVER_STEPS[step];

  return (
    <CardContainer containerClassName="h-full">
      <CardBody className="cryo-glass flex h-full flex-col justify-between p-5">
        <CardItem translateZ={40} className="flex w-full items-center justify-between gap-2 border-b border-line pb-3">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-purple-400">
              Diagram 02 · 3D Search O(√N)
            </span>
            <h3 className="text-sm font-semibold text-ink">Grover Amplitude Amplification</h3>
          </div>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1 rounded border border-line-strong bg-surface/80 px-2 py-1 font-mono text-[10px] text-ink hover:border-accent"
          >
            {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {playing ? "Pause" : "Play"}
          </button>
        </CardItem>

        <CardItem translateZ={90} className="my-4 w-full rounded-lg border border-line bg-[#060a14]/90 p-2">
          <canvas ref={canvasRef} width={320} height={155} className="mx-auto block h-[140px] w-full" />
          <div className="mt-1 grid grid-cols-4 text-center font-mono text-[10px] text-ink-muted">
            <span>|00⟩</span>
            <span>|01⟩</span>
            <span className="text-emerald-400">|10⟩ ★</span>
            <span>|11⟩</span>
          </div>
          <p className="mt-1.5 px-1 text-[10.5px] text-ink-muted">{cur.desc}</p>
        </CardItem>

        <CardItem translateZ={30} className="grid w-full grid-cols-3 gap-1.5">
          {GROVER_STEPS.map((s, idx) => (
            <button
              key={s.label}
              type="button"
              onClick={() => {
                setPlaying(false);
                setStep(idx);
              }}
              className={`rounded border px-2 py-1 font-mono text-[10px] transition ${
                step === idx
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-line bg-surface/60 text-ink-muted hover:text-ink"
              }`}
            >
              {s.label}
            </button>
          ))}
        </CardItem>
      </CardBody>
    </CardContainer>
  );
}

/* -------------------------------------------------------------------------- */
/* Diagram 03: True 3D Quantum Teleportation Nodes & Stream (Three.js)        */
/* -------------------------------------------------------------------------- */
function TeleportationDiagram() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      return;
    }

    const w = 320;
    const h = 155;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 100);
    camera.position.set(0, 0.65, 4.4);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const pt = new THREE.PointLight(0x38bdf8, 3, 15);
    pt.position.set(0, 2, 3);
    scene.add(pt);

    const root = new THREE.Group();
    scene.add(root);

    // 3 Qubit Spheres: Alice q0, Alice q1, Bob q2
    const nodeGeo = new THREE.SphereGeometry(0.32, 20, 20);
    const nodeSpecs = [
      { x: -1.6, color: 0x38bdf8 },
      { x: 0.0, color: 0xa855f7 },
      { x: 1.6, color: 0x34d399 },
    ];
    const nodes = nodeSpecs.map((n) => {
      const mat = new THREE.MeshStandardMaterial({
        color: n.color,
        emissive: n.color,
        emissiveIntensity: 0.45,
        wireframe: true,
      });
      const mesh = new THREE.Mesh(nodeGeo, mat);
      mesh.position.x = n.x;
      root.add(mesh);
      return mesh;
    });

    // Curved 3D Entanglement Conduit (q0 -> q1 -> q2)
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.6, 0, 0),
      new THREE.Vector3(-0.8, 0.48, 0.3),
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.8, -0.48, 0.3),
      new THREE.Vector3(1.6, 0, 0),
    ]);
    const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.025, 8, false);
    const tubeMat = new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.55 });
    root.add(new THREE.Mesh(tubeGeo, tubeMat));

    // Streaming 3D Quantum State Packets along the curve
    const packetGeo = new THREE.SphereGeometry(0.09, 12, 12);
    const packets = [0, 0.33, 0.66].map((offset, idx) => {
      const pMat = new THREE.MeshBasicMaterial({
        color: idx === 0 ? 0x38bdf8 : idx === 1 ? 0x34d399 : 0xffffff,
      });
      const m = new THREE.Mesh(packetGeo, pMat);
      root.add(m);
      return { mesh: m, offset };
    });

    let rafId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      nodes.forEach((n, idx) => {
        n.rotation.y = t * (0.9 + idx * 0.25);
        n.rotation.x = t * 0.4;
      });

      packets.forEach((p) => {
        const u = (t * 0.35 + p.offset) % 1;
        const pos = curve.getPointAt(u);
        p.mesh.position.copy(pos);
      });

      root.rotation.y = Math.sin(t * 0.4) * 0.25;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      nodeGeo.dispose();
      tubeGeo.dispose();
      packetGeo.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <CardContainer containerClassName="h-full">
      <CardBody className="cryo-glass flex h-full flex-col justify-between p-5">
        <CardItem translateZ={40} className="flex w-full items-center justify-between gap-2 border-b border-line pb-3">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-400">
              Diagram 03 · 3D Protocol
            </span>
            <h3 className="text-sm font-semibold text-ink">Quantum Teleportation Flow</h3>
          </div>
          <span className="rounded border border-emerald-400/35 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
            Aer if_test
          </span>
        </CardItem>

        <CardItem translateZ={90} className="my-4 w-full rounded-lg border border-line bg-[#060a14]/90 p-2">
          <canvas ref={canvasRef} width={320} height={155} className="mx-auto block h-[140px] w-full" />
          <div className="mt-1 flex items-center justify-between px-3 font-mono text-[10px]">
            <span className="text-sky-400">q₀ |ψ⟩ (Alice)</span>
            <span className="text-purple-400">Bell Pair q₁</span>
            <span className="text-emerald-400">q₂ → |ψ⟩ (Bob)</span>
          </div>
        </CardItem>

        <CardItem translateZ={30} className="text-[11.5px] leading-relaxed text-ink-muted">
          Alice entangles q₁–q₂, measures q₀ &amp; q₁, and streams classical bits so Bob reconstructs |ψ⟩ on q₂.
        </CardItem>
      </CardBody>
    </CardContainer>
  );
}

export default function QuantumDiagramsSuite() {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-ink">3D Interactive Quantum Diagrams</h2>
          <p className="text-xs text-ink-muted">
            Real-time WebGL 3D visualizations for phase interference, Grover search, and teleportation
          </p>
        </div>
        <span className="font-mono text-[11px] text-ink-subtle">3D WEBGL · LIVE</span>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <WaveInterferenceDiagram />
        <GroverAmplificationDiagram />
        <TeleportationDiagram />
      </div>
    </section>
  );
}
