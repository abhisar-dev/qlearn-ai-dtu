"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

function createQuantumTexture(variant: number): THREE.CanvasTexture {
  const width = 1024;
  const height = 768;
  const can = document.createElement("canvas");
  can.width = width;
  can.height = height;
  const ctx = can.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(can);

  // Base Deep Space Gradient (#0D1F2D -> #1A1A3D)
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, "#0D1F2D");
  bg.addColorStop(0.5, variant % 2 === 0 ? "#121C38" : "#18163B");
  bg.addColorStop(1, "#1A1A3D");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  const configs = [
    { c1: "rgba(0, 191, 255, 0.55)", c2: "rgba(138, 43, 226, 0.42)", x1: 0.72, y1: 0.35, x2: 0.25, y2: 0.7 },
    { c1: "rgba(138, 43, 226, 0.58)", c2: "rgba(0, 255, 127, 0.38)", x1: 0.35, y1: 0.4, x2: 0.78, y2: 0.65 },
    { c1: "rgba(0, 255, 127, 0.5)", c2: "rgba(0, 191, 255, 0.45)", x1: 0.62, y1: 0.62, x2: 0.28, y2: 0.28 },
    { c1: "rgba(0, 191, 255, 0.6)", c2: "rgba(0, 255, 127, 0.42)", x1: 0.5, y1: 0.32, x2: 0.5, y2: 0.78 },
  ];
  const cfg = configs[variant % configs.length];

  const g1 = ctx.createRadialGradient(width * cfg.x1, height * cfg.y1, 10, width * cfg.x1, height * cfg.y1, width * 0.48);
  g1.addColorStop(0, cfg.c1);
  g1.addColorStop(1, "rgba(13, 31, 45, 0)");
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, width, height);

  const g2 = ctx.createRadialGradient(width * cfg.x2, height * cfg.y2, 10, width * cfg.x2, height * cfg.y2, width * 0.45);
  g2.addColorStop(0, cfg.c2);
  g2.addColorStop(1, "rgba(26, 26, 61, 0)");
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, width, height);

  // Perspective Space Grid / Orbital Rings
  const cx = width * (0.45 + (variant % 3) * 0.08);
  const cy = height * (0.44 + (variant % 2) * 0.1);
  for (let r = 1; r <= 5; r++) {
    ctx.strokeStyle = r % 2 === 0 ? "rgba(0, 191, 255, 0.35)" : "rgba(138, 43, 226, 0.35)";
    ctx.lineWidth = r === 3 ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.ellipse(
      cx,
      cy,
      80 + r * 65,
      40 + r * 32,
      (variant * 0.4) + r * 0.18,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }

  // Quantum Core Pulse
  ctx.strokeStyle = "rgba(0, 255, 127, 0.5)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 48 + variant * 12, 0, Math.PI * 2);
  ctx.stroke();

  // Starfield Streaks & Particles
  for (let i = 0; i < 240; i++) {
    const sx = (Math.sin(i * 19.31 + variant * 3.1) * 0.5 + 0.5) * width;
    const sy = (Math.cos(i * 43.17 + variant * 2.7) * 0.5 + 0.5) * height;
    const size = (i % 5 === 0) ? 3 : 1.6;
    ctx.fillStyle = i % 4 === 0 ? "#00FF7F" : i % 3 === 0 ? "#8A2BE2" : i % 2 === 0 ? "#00BFFF" : "#F4F8FF";
    ctx.beginPath();
    ctx.arc(sx, sy, size, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(can);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}

interface ZoomBlurPlane {
  mesh: THREE.Mesh;
  uCenter: { value: THREE.Vector2 };
  uStrength: { value: number };
  setMap: (tex: THREE.Texture) => void;
  resize: (wWidth: number, wHeight: number, ratio: number) => void;
  dispose: () => void;
}

function createZoomBlurPlane(): ZoomBlurPlane {
  const uMap: { value: THREE.Texture | null } = { value: null };
  const uCenter = { value: new THREE.Vector2(0.5, 0.5) };
  const uStrength = { value: 0 };
  const uUVOffset = { value: new THREE.Vector2(0, 0) };
  const uUVScale = { value: new THREE.Vector2(1, 1) };

  const geometry = new THREE.PlaneGeometry(1, 1, 1, 1);
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      map: uMap,
      center: uCenter,
      strength: uStrength,
      uvOffset: uUVOffset,
      uvScale: uUVScale,
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D map;
      uniform vec2 center;
      uniform float strength;
      uniform vec2 uvOffset;
      uniform vec2 uvScale;
      varying vec2 vUv;

      float random(vec3 scale, float seed) {
        return fract(sin(dot(gl_FragCoord.xyz + seed, scale)) * 43758.5453 + seed);
      }

      void main() {
        vec2 tUv = vUv * uvScale + uvOffset;
        if (abs(strength) > 0.001) {
          vec4 color = vec4(0.0);
          float total = 0.0;
          vec2 toCenter = center * uvScale + uvOffset - tUv;
          float offset = random(vec3(12.9898, 78.233, 151.7182), 0.0);

          for (float t = 0.0; t <= 20.0; t++) {
            float percent = (t + offset) / 20.0;
            float weight = 2.0 * (percent - percent * percent);
            vec4 texel = texture2D(map, tUv + toCenter * percent * strength);
            texel.rgb *= texel.a;
            color += texel * weight;
            total += weight;
          }

          gl_FragColor = color / total;
          gl_FragColor.rgb /= gl_FragColor.a + 0.00001;
          gl_FragColor.a = clamp(1.0 - abs(strength), 0.0, 1.0);
        } else {
          gl_FragColor = texture2D(map, tUv);
        }
      }
    `,
  });

  const mesh = new THREE.Mesh(geometry, material);

  const resize = (wWidth: number, wHeight: number, viewRatio: number) => {
    mesh.scale.set(wWidth, wHeight, 1);
    const img = uMap.value?.image as { width?: number; height?: number } | undefined;
    const iWidth = img?.width || 1024;
    const iHeight = img?.height || 768;
    const iRatio = iWidth / iHeight;
    uUVOffset.value.set(0, 0);
    uUVScale.value.set(1, 1);
    if (iRatio > viewRatio) {
      uUVScale.value.x = viewRatio / iRatio;
      uUVOffset.value.x = (1 - uUVScale.value.x) / 2;
    } else {
      uUVScale.value.y = iRatio / viewRatio;
      uUVOffset.value.y = (1 - uUVScale.value.y) / 2;
    }
  };

  return {
    mesh,
    uCenter,
    uStrength,
    setMap: (tex: THREE.Texture) => {
      uMap.value = tex;
    },
    resize,
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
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

    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.z = 5;
    const scene = new THREE.Scene();

    const textures = [0, 1, 2, 3].map((v) => createQuantumTexture(v));
    const image1 = createZoomBlurPlane();
    const image2 = createZoomBlurPlane();
    image1.setMap(textures[0]);
    image2.setMap(textures[1]);
    scene.add(image1.mesh);
    scene.add(image2.mesh);

    const viewSize = { wWidth: 1, wHeight: 1, ratio: 1 };
    const updateSize = () => {
      const w = window.innerWidth || 1280;
      const h = window.innerHeight || 800;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      const vFov = (camera.fov * Math.PI) / 180;
      const wHeight = 2 * Math.tan(vFov / 2) * camera.position.z;
      const wWidth = wHeight * camera.aspect;
      viewSize.wWidth = wWidth;
      viewSize.wHeight = wHeight;
      viewSize.ratio = w / h;

      image1.resize(wWidth, wHeight, w / h);
      image2.resize(wWidth, wHeight, w / h);
    };

    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    updateSize();

    let progress = 0;
    let targetProgress = 0;
    let introBlur = -1.6;
    const mouse = new THREE.Vector2(0, 0);
    const center = new THREE.Vector2(0.5, 0.5);

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      targetProgress = ratio * (textures.length - 1);
    };

    const onPointerMove = (e: PointerEvent) => {
      mouse.x = (e.clientX / (window.innerWidth || 1)) * 2 - 1;
      mouse.y = -(e.clientY / (window.innerHeight || 1)) * 2 + 1;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", updateSize);
    onScroll();

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);

      // Smooth cursor-centered zoom-blur center
      center.set(mouse.x * 0.5 + 0.5, mouse.y * 0.5 + 0.5);
      image1.uCenter.value.lerp(center, 0.08);
      image2.uCenter.value.lerp(center, 0.08);

      // Intro warp-in animation (-1.6 -> 0)
      introBlur += (0 - introBlur) * 0.045;

      // Scroll-driven radial zoom-blur transition between space textures
      const nextProgress = progress + (targetProgress - progress) * 0.06;
      const diff = nextProgress - progress;
      const p0 = progress % 1;
      const p1 = nextProgress % 1;

      if ((diff > 0 && p1 < p0) || (diff < 0 && p0 < p1)) {
        const i = Math.max(0, Math.floor(nextProgress)) % textures.length;
        const j = (i + 1) % textures.length;
        image1.setMap(textures[i]);
        image2.setMap(textures[j]);
        image1.resize(viewSize.wWidth, viewSize.wHeight, viewSize.ratio);
        image2.resize(viewSize.wWidth, viewSize.wHeight, viewSize.ratio);
      }

      progress = nextProgress;
      const frac = progress % 1;
      image1.uStrength.value = frac + introBlur;
      image2.uStrength.value = -1 + frac;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", updateSize);
      image1.dispose();
      image2.dispose();
      textures.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full"
    />
  );
}
