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
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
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
    scene.fog = new THREE.FogExp2(0x0d1f2d, 0.032);

    const camera = new THREE.PerspectiveCamera(55, w / h, 0.1, 120);
    camera.position.set(0, 0.2, 12);

    // Space 3D Lighting
    scene.add(new THREE.AmbientLight(0x1a1a3d, 1.5));
    const keyLight = new THREE.PointLight(0x00bfff, 5.5, 40);
    keyLight.position.set(8, 6, 8);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x8a2be2, 5.0, 40);
    rimLight.position.set(-8, -5, 4);
    scene.add(rimLight);

    const greenLight = new THREE.PointLight(0x00ff7f, 3.2, 30);
    greenLight.position.set(0, 4, -8);
    scene.add(greenLight);

    const cosmos = new THREE.Group();
    scene.add(cosmos);

    // 1. 3D Quantum Exo-Planet with Saturn-Style Orbital Rings
    const planetGroup = new THREE.Group();
    planetGroup.position.set(5.2, 1.6, -7.5);

    const planetGeo = new THREE.SphereGeometry(1.75, 36, 36);
    const planetMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a3d,
      emissive: 0x0d1f2d,
      emissiveIntensity: 0.7,
      roughness: 0.35,
      metalness: 0.5,
    });
    planetGroup.add(new THREE.Mesh(planetGeo, planetMat));

    const planetWire = new THREE.LineSegments(
      new THREE.WireframeGeometry(new THREE.SphereGeometry(1.78, 22, 16)),
      new THREE.LineBasicMaterial({ color: 0x00bfff, transparent: true, opacity: 0.22 })
    );
    planetGroup.add(planetWire);

    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.65, 0.028, 12, 110),
      new THREE.MeshStandardMaterial({
        color: 0x00bfff,
        emissive: 0x00bfff,
        emissiveIntensity: 0.6,
        transparent: true,
        opacity: 0.65,
      })
    );
    ring1.rotation.set(Math.PI / 2.4, 0.25, 0);
    planetGroup.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(3.15, 0.018, 12, 110),
      new THREE.MeshStandardMaterial({
        color: 0x8a2be2,
        emissive: 0x8a2be2,
        emissiveIntensity: 0.65,
        transparent: true,
        opacity: 0.55,
      })
    );
    ring2.rotation.set(Math.PI / 2.2, -0.35, 0);
    planetGroup.add(ring2);

    // Orbiting Quantum Moon
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 18, 18),
      new THREE.MeshStandardMaterial({
        color: 0x00ff7f,
        emissive: 0x00ff7f,
        emissiveIntensity: 0.75,
      })
    );
    planetGroup.add(moon);
    cosmos.add(planetGroup);

    // 2. Deep Space Wormhole / Warp Gate Rings along Z-axis (camera flies through on scroll!)
    const warpRings: THREE.Mesh[] = [];
    const ringColors = [0x00bfff, 0x8a2be2, 0x00ff7f, 0x00bfff];
    for (let i = 0; i < 4; i++) {
      const rGeo = new THREE.TorusGeometry(4.8 + i * 0.45, 0.016, 12, 120);
      const rMat = new THREE.MeshBasicMaterial({
        color: ringColors[i],
        transparent: true,
        opacity: 0.14,
      });
      const mesh = new THREE.Mesh(rGeo, rMat);
      mesh.position.set(-1.5 + i * 0.6, -0.3, -2 - i * 4.5);
      mesh.rotation.set(0.2 * i, 0.15 * i, 0);
      cosmos.add(mesh);
      warpRings.push(mesh);
    }

    // 3. Distant Wireframe Quantum Torus-Knot Nebula
    const knotMesh = new THREE.LineSegments(
      new THREE.WireframeGeometry(new THREE.TorusKnotGeometry(2.6, 0.035, 130, 14, 2, 3)),
      new THREE.LineBasicMaterial({ color: 0x8a2be2, transparent: true, opacity: 0.11 })
    );
    knotMesh.position.set(-5.2, -1.8, -8.5);
    cosmos.add(knotMesh);

    // 4. 1,100 Deep-Space Stars + Particle Assembly Burst
    const count = 1100;
    const positions = new Float32Array(count * 3);
    const scatterPos = new Float32Array(count * 3);
    const targetPos = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color(0xf4f8ff),
      new THREE.Color(0x00bfff),
      new THREE.Color(0x8a2be2),
      new THREE.Color(0x00ff7f),
    ];

    for (let i = 0; i < count; i++) {
      const sx = (Math.random() - 0.5) * 56;
      const sy = (Math.random() - 0.5) * 42;
      const sz = Math.random() * 18 + 2;
      scatterPos[i * 3] = sx;
      scatterPos[i * 3 + 1] = sy;
      scatterPos[i * 3 + 2] = sz;
      positions[i * 3] = sx;
      positions[i * 3 + 1] = sy;
      positions[i * 3 + 2] = sz;

      targetPos[i * 3] = (Math.random() - 0.5) * 38;
      targetPos[i * 3 + 1] = (Math.random() - 0.5) * 26;
      targetPos[i * 3 + 2] = (Math.random() - 0.5) * 32 - 6;

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.06,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
    });
    const stars = new THREE.Points(starGeo, starMat);
    cosmos.add(stars);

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

      // Initial Particle Assembly ease-out into space starfield
      if (assemble < 1) {
        assemble = Math.min(1, assemble + 0.014);
        const ease = 1 - Math.pow(1 - assemble, 3);
        const attr = starGeo.getAttribute("position") as THREE.BufferAttribute;
        const arr = attr.array as Float32Array;
        for (let i = 0; i < count * 3; i++) {
          arr[i] = scatterPos[i] + (targetPos[i] - scatterPos[i]) * ease;
        }
        attr.needsUpdate = true;
      }

      // Scroll-driven Space Flight Camera (flies forward through warp rings!)
      camera.position.z = 12 - curScroll * 10.5;
      camera.position.x = pointer.x * 0.85;
      camera.position.y = 0.2 - curScroll * 1.4 - pointer.y * 0.55;
      camera.lookAt(pointer.x * 0.3, -curScroll * 1.2, -8);

      // Planet, Rings & Moon Orbit
      planetGroup.rotation.y = t * 0.14 + curScroll * 1.1;
      ring1.rotation.z = t * 0.25;
      ring2.rotation.z = -t * 0.18;
      moon.position.set(Math.cos(t * 0.7) * 3.2, Math.sin(t * 0.45) * 0.8, Math.sin(t * 0.7) * 3.2);

      // Warp Rings & Nebula Knot
      warpRings.forEach((ring, idx) => {
        ring.rotation.z = t * (0.08 + idx * 0.03) * (idx % 2 === 0 ? 1 : -1) + curScroll * 1.5;
      });
      knotMesh.rotation.x = t * 0.08 + curScroll * 1.4;
      knotMesh.rotation.y = t * 0.11;

      stars.rotation.z = t * 0.012 + curScroll * 0.25;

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
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden opacity-90"
    />
  );
}
