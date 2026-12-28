"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

function createQuantumSpaceCanvas(width: number, height: number): HTMLCanvasElement {
  const can = document.createElement("canvas");
  can.width = width;
  can.height = height;
  const ctx = can.getContext("2d");
  if (!ctx) return can;

  // Deep Space Void Gradient (#040711 -> #090E22 -> #121232)
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, "#040711");
  bg.addColorStop(0.5, "#090E22");
  bg.addColorStop(1, "#121232");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle Space Nebula Glows
  const g1 = ctx.createRadialGradient(width * 0.74, height * 0.34, 2, width * 0.74, height * 0.34, width * 0.44);
  g1.addColorStop(0, "rgba(56, 189, 248, 0.55)");
  g1.addColorStop(0.45, "rgba(168, 85, 247, 0.3)");
  g1.addColorStop(1, "rgba(4, 7, 17, 0)");
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, width, height);

  const g2 = ctx.createRadialGradient(width * 0.25, height * 0.7, 2, width * 0.25, height * 0.7, width * 0.4);
  g2.addColorStop(0, "rgba(52, 211, 153, 0.42)");
  g2.addColorStop(0.5, "rgba(56, 189, 248, 0.2)");
  g2.addColorStop(1, "rgba(4, 7, 17, 0)");
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, width, height);

  // Quantum Orbital Rings & Planet Core
  const cx = width * 0.52;
  const cy = height * 0.5;
  ctx.strokeStyle = "#00BFFF";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy, width * 0.32, height * 0.14, -0.35, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#8A2BE2";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, width * 0.28, height * 0.18, 0.45, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#00FF7F";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(cx, cy, Math.min(width, height) * 0.18, 0, Math.PI * 2);
  ctx.stroke();

  // Bright Stars
  for (let i = 0; i < 140; i++) {
    const sx = (Math.sin(i * 12.9898) * 0.5 + 0.5) * width;
    const sy = (Math.cos(i * 78.233) * 0.5 + 0.5) * height;
    ctx.fillStyle = i % 3 === 0 ? "#00FF7F" : i % 2 === 0 ? "#00BFFF" : "#F4F8FF";
    ctx.fillRect(sx, sy, 2, 2);
  }

  return can;
}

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

    const targetCameraZ = 180;
    const instanceSize = 1;
    const randRangeZ = 2 * targetCameraZ * 0.99;
    const initCameraZ = targetCameraZ / 5; // 36

    const getSize = () => ({
      w: window.innerWidth || 1280,
      h: window.innerHeight || 800,
    });

    const { w, h } = getSize();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, w / h, 0.5, 1000);
    camera.position.set(0, 0, initCameraZ);

    function projectPoint(x: number, y: number, targetZ: number) {
      const halfH = 0.5;
      const d = targetCameraZ;
      const D = -targetZ + d;
      const H = (halfH / d) * D;
      const s = H / halfH;
      return { s, p: new THREE.Vector3(x * s, y * s, targetZ) };
    }

    // InstancedMesh Perspective-Aligned Voxel Assembly (subtle opacity so foreground UI stays razor-sharp)
    const nRow = 112;
    const nCol = 156;
    const sz = instanceSize;
    const geom = new THREE.BoxGeometry(sz, sz, sz).translate(0, 0, -0.5 * sz);
    const mat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    });
    const mesh = new THREE.InstancedMesh(geom, mat, nCol * nRow);

    const artCanvas = createQuantumSpaceCanvas(nCol, nRow);
    const ctx = artCanvas.getContext("2d");
    const imgData = ctx ? ctx.getImageData(0, 0, nCol, nRow).data : null;

    const matrix = new THREE.Matrix4();
    const scaleMatrix = new THREE.Matrix4();
    const color = new THREE.Color();

    for (let i = 0, c = 0; i < nRow; ++i) {
      for (let j = 0; j < nCol; ++j) {
        const { p, s } = projectPoint(
          (j - nCol / 2 + 0.5) * sz,
          (nRow / 2 - i + 0.5) * sz,
          THREE.MathUtils.randFloatSpread(randRangeZ) * sz
        );
        matrix.makeTranslation(p.x, p.y, p.z);
        scaleMatrix.makeScale(s, s, s);
        matrix.multiply(scaleMatrix);
        mesh.setMatrixAt(c, matrix);

        if (imgData) {
          const idx = c * 4;
          color.setRGB(imgData[idx] / 255, imgData[idx + 1] / 255, imgData[idx + 2] / 255);
        } else {
          color.setHex(0x00bfff);
        }
        mesh.setColorAt(c, color);
        ++c;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    scene.add(mesh);

    let targetZ = initCameraZ;
    let curZ = initCameraZ;
    const pointer = { x: 0, y: 0 };

    const updateScrollTarget = () => {
      const H = Math.max(1, document.documentElement.offsetHeight - window.innerHeight);
      const r = Math.min(1, Math.max(0, window.scrollY / H));
      targetZ = initCameraZ + (targetCameraZ - initCameraZ) * r;
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
      pointer.y = (e.clientY / (window.innerHeight || 1) - 0.5) * 2;
    };

    const onResize = () => {
      const size = getSize();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(size.w, size.h, false);
      camera.aspect = size.w / size.h;
      camera.updateProjectionMatrix();
    };

    window.addEventListener("scroll", updateScrollTarget, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);
    updateScrollTarget();

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      curZ += (targetZ - curZ) * 0.085;
      camera.position.z = curZ;
      camera.position.x += (pointer.x * 2.5 - camera.position.x) * 0.05;
      camera.position.y += (-pointer.y * 1.8 - camera.position.y) * 0.05;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", updateScrollTarget);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      geom.dispose();
      mat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-45 [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full"
    />
  );
}
