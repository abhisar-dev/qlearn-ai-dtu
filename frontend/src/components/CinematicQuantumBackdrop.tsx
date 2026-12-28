"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function CinematicQuantumBackdrop() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    const getSize = () => ({
      w: window.innerWidth || 1280,
      h: window.innerHeight || 800,
    });

    const { w, h } = getSize();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(w, h);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 100);
    camera.position.set(0, 0, 10);

    // 3D Lighting
    scene.add(new THREE.AmbientLight(0x1a1a3d, 1.2));
    const p1 = new THREE.PointLight(0x00bfff, 3.5, 30);
    p1.position.set(6, 5, 6);
    scene.add(p1);
    const p2 = new THREE.PointLight(0x8a2be2, 3.5, 30);
    p2.position.set(-6, -5, 4);
    scene.add(p2);

    const world = new THREE.Group();
    scene.add(world);

    // Distant Cinematic Quantum Orbital Lattice
    const torusGeo = new THREE.TorusKnotGeometry(3.4, 0.04, 140, 16, 2, 3);
    const torusWire = new THREE.WireframeGeometry(torusGeo);
    const torusMat = new THREE.LineBasicMaterial({
      color: 0x00bfff,
      transparent: true,
      opacity: 0.08,
    });
    const knotMesh = new THREE.LineSegments(torusWire, torusMat);
    knotMesh.position.set(2.4, -0.4, -4.5);
    world.add(knotMesh);

    const outerRingGeo = new THREE.TorusGeometry(5.2, 0.018, 12, 120);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: 0x8a2be2,
      transparent: true,
      opacity: 0.12,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.position.set(-2.2, 0.6, -5.5);
    outerRing.rotation.set(Math.PI / 3, Math.PI / 5, 0);
    world.add(outerRing);

    // 3D Deep Starfield / Particle Assembly into Quantum Field
    const count = 420;
    const positions = new Float32Array(count * 3);
    const scatterPos = new Float32Array(count * 3);
    const targetPos = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color(0x00bfff),
      new THREE.Color(0x8a2be2),
      new THREE.Color(0x00ff7f),
    ];

    for (let i = 0; i < count; i++) {
      // Initial scattered burst
      const sx = (Math.random() - 0.5) * 42;
      const sy = (Math.random() - 0.5) * 32;
      const sz = Math.random() * 14 + 2;
      scatterPos[i * 3] = sx;
      scatterPos[i * 3 + 1] = sy;
      scatterPos[i * 3 + 2] = sz;
      positions[i * 3] = sx;
      positions[i * 3 + 1] = sy;
      positions[i * 3 + 2] = sz;

      // Assembled ordered quantum field
      targetPos[i * 3] = (Math.random() - 0.5) * 24;
      targetPos[i * 3 + 1] = (Math.random() - 0.5) * 18;
      targetPos[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2;

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
    });
    const stars = new THREE.Points(starGeo, starMat);
    world.add(stars);

    const pointer = { x: 0, y: 0 };
    let scrollProgress = 0;

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
      pointer.y = (e.clientY / (window.innerHeight || 1) - 0.5) * 2;
    };

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress = window.scrollY / maxScroll;
    };

    const onResize = () => {
      const size = getSize();
      camera.aspect = size.w / size.h;
      camera.updateProjectionMatrix();
      renderer.setSize(size.w, size.h);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let rafId = 0;
    let curScroll = 0;
    let assemble = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      curScroll += (scrollProgress - curScroll) * 0.06;

      // Initial Particle Assembly ease-out
      if (assemble < 1) {
        assemble = Math.min(1, assemble + 0.012);
        const ease = 1 - Math.pow(1 - assemble, 3);
        const attr = starGeo.getAttribute("position") as THREE.BufferAttribute;
        const arr = attr.array as Float32Array;
        for (let i = 0; i < count * 3; i++) {
          arr[i] = scatterPos[i] + (targetPos[i] - scatterPos[i]) * ease;
        }
        attr.needsUpdate = true;
      }

      // Cinematic scroll-driven camera & orbital drift
      camera.position.z = 10 - curScroll * 2.4;
      camera.position.y = -curScroll * 1.1;

      knotMesh.rotation.x = t * 0.06 + curScroll * 1.2;
      knotMesh.rotation.y = t * 0.09 + pointer.x * 0.18;
      outerRing.rotation.z = -t * 0.08 + curScroll * 0.9;
      stars.rotation.y = t * 0.015 + pointer.x * 0.06;
      stars.rotation.x = pointer.y * 0.04;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden opacity-85"
    />
  );
}
