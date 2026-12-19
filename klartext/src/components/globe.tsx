"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Leuchtende 3D-Weltkugel (Three.js, eigene Shader).
 * Performance: lazy geladen, DPR begrenzt, Punktzahl an Gerät angepasst, pausiert außerhalb
 * des Sichtbereichs und im Hintergrund-Tab, statisches Bild bei „reduzierter Bewegung“.
 */
export function Globe() {
  const mount = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};

    const start = async () => {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
      if (!gl) {
        setFallback(true);
        return;
      }
      // Software-Rendering (keine GPU, z. B. SwiftShader/llvmpipe) würde den Main-Thread blockieren → leichte CSS-Kugel
      const dbg = gl.getExtension("WEBGL_debug_renderer_info");
      const gpuName = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
      const forced = new URLSearchParams(window.location.search).get("globe") === "webgl"; // QA: Erkennung umgehen
      if (!forced && /swiftshader|llvmpipe|software|basic render/i.test(gpuName)) {
        setFallback(true);
        return;
      }

      const THREE = await import("three");
      if (disposed) return;

      const small = window.matchMedia("(max-width: 768px)").matches;
      const weak = (navigator.hardwareConcurrency ?? 4) <= 4;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const dpr = Math.min(window.devicePixelRatio || 1, small || weak ? 1.25 : 1.75);

      const renderer = new THREE.WebGLRenderer({ canvas, context: gl as WebGL2RenderingContext, antialias: !small, alpha: true, powerPreference: "low-power" });
      renderer.setPixelRatio(dpr);
      renderer.setClearColor(0x000000, 0);
      canvas.className = "h-full w-full";
      el.appendChild(canvas);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      camera.position.set(0, 0, 6.2);

      const globe = new THREE.Group();
      globe.rotation.set(0.38, 0, -0.18);
      scene.add(globe);

      const R = 1.6;
      const uniforms = { uTime: { value: 0 } };

      /* --- Punktwolke (Fibonacci-Kugel) --- */
      const count = small ? 2200 : weak ? 3200 : 5200;
      const pos = new Float32Array(count * 3);
      const seed = new Float32Array(count);
      const golden = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < count; i++) {
        const y = 1 - (i / (count - 1)) * 2;
        const r = Math.sqrt(1 - y * y);
        const t = golden * i;
        pos.set([Math.cos(t) * r * R, y * R, Math.sin(t) * r * R], i * 3);
        seed[i] = Math.random();
      }
      const dotsGeo = new THREE.BufferGeometry();
      dotsGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      dotsGeo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
      const dotsMat = new THREE.ShaderMaterial({
        uniforms: { ...uniforms, uSize: { value: (small ? 2.4 : 2.8) * dpr } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: /* glsl */ `
          uniform float uTime; uniform float uSize;
          attribute float aSeed;
          varying vec3 vColor; varying float vAlpha;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vec3 n = normalize(normalMatrix * normalize(position));
            float facing = dot(n, vec3(0.0, 0.0, 1.0));
            float h = position.y / 1.6 * 0.5 + 0.5;
            vec3 blue = vec3(0.33, 0.545, 1.0);
            vec3 violet = vec3(0.525, 0.341, 1.0);
            vec3 pink = vec3(0.906, 0.42, 0.808);
            vColor = mix(mix(blue, violet, smoothstep(0.0, 0.55, h)), pink, smoothstep(0.55, 1.0, h));
            float twinkle = 0.65 + 0.35 * sin(uTime * 1.6 + aSeed * 40.0);
            // Rückseite schwächer → transparente Wirkung
            vAlpha = mix(0.12, 0.95, smoothstep(-0.35, 0.5, facing)) * twinkle;
            gl_PointSize = uSize * (0.6 + aSeed * 0.7) * (5.5 / -mv.z);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          varying vec3 vColor; varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.0, d);
            gl_FragColor = vec4(vColor, a * vAlpha);
          }`,
      });
      globe.add(new THREE.Points(dotsGeo, dotsMat));

      /* --- Innere Kugel mit Fresnel-Glow --- */
      const fresnel = (inner: boolean) =>
        new THREE.ShaderMaterial({
          uniforms,
          transparent: true,
          depthWrite: false,
          side: inner ? THREE.FrontSide : THREE.BackSide,
          blending: THREE.AdditiveBlending,
          vertexShader: /* glsl */ `
            varying vec3 vN; varying vec3 vView; varying float vY;
            void main() {
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              vN = normalize(normalMatrix * normal);
              vView = normalize(-mv.xyz);
              vY = normalize(position).y;
              gl_Position = projectionMatrix * mv;
            }`,
          fragmentShader: inner
            ? /* glsl */ `
              uniform float uTime;
              varying vec3 vN; varying vec3 vView; varying float vY;
              void main() {
                float f = pow(1.0 - max(dot(vN, vView), 0.0), 2.4);
                vec3 c = mix(vec3(0.33,0.545,1.0), vec3(0.906,0.42,0.808), vY * 0.5 + 0.5);
                c = mix(c, vec3(0.525,0.341,1.0), 0.35);
                float core = 0.03 + 0.015 * sin(uTime * 0.7);
                gl_FragColor = vec4(c, f * 0.5 + core);
              }`
            : /* glsl */ `
              varying vec3 vN; varying vec3 vView; varying float vY;
              void main() {
                // Rückseiten: d = 0 am äußeren Rand, d = 1 in der Mitte → Halo nur rund um die Kugel
                float d = clamp(-dot(vN, vView), 0.0, 1.0);
                float halo = pow(smoothstep(0.0, 0.58, d), 2.0) * (1.0 - smoothstep(0.5, 0.75, d));
                vec3 c = mix(vec3(0.33,0.545,1.0), vec3(0.906,0.42,0.808), vY * 0.5 + 0.5);
                gl_FragColor = vec4(c, halo * 0.55);
              }`,
        });
      const segs = small ? 48 : 64;
      globe.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.985, segs, segs), fresnel(true)));
      scene.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.22, segs, segs), fresnel(false)));

      /* --- Breitengrade als feine Ringe --- */
      const ringMat = new THREE.LineBasicMaterial({ color: 0x8657ff, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false });
      for (const lat of [-60, -30, 0, 30, 60]) {
        const phi = (lat * Math.PI) / 180;
        const pts: InstanceType<typeof THREE.Vector3>[] = [];
        for (let i = 0; i <= 96; i++) {
          const t = (i / 96) * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(t) * Math.cos(phi) * R * 1.003, Math.sin(phi) * R * 1.003, Math.sin(t) * Math.cos(phi) * R * 1.003));
        }
        globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), ringMat));
      }

      /* --- Verbindungsbögen („Menschen und ihre Fragen verbinden“) --- */
      const arcMat = new THREE.ShaderMaterial({
        uniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: /* glsl */ `
          attribute float aT; attribute float aOffset;
          varying float vT; varying float vOffset;
          void main() { vT = aT; vOffset = aOffset; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          uniform float uTime; varying float vT; varying float vOffset;
          void main() {
            float head = fract(uTime * 0.18 + vOffset);
            float d = vT - head;
            float trail = smoothstep(-0.35, 0.0, d) * (1.0 - smoothstep(0.0, 0.02, d));
            vec3 c = mix(vec3(0.33,0.545,1.0), vec3(0.906,0.42,0.808), vT);
            gl_FragColor = vec4(c, 0.12 + trail * 0.9);
          }`,
      });
      const randOnSphere = () => {
        const u = Math.random() * 2 - 1;
        const t = Math.random() * Math.PI * 2;
        const s = Math.sqrt(1 - u * u);
        return new THREE.Vector3(Math.cos(t) * s, u, Math.sin(t) * s);
      };
      const arcs = small ? 6 : 10;
      for (let a = 0; a < arcs; a++) {
        const p0 = randOnSphere();
        const p1 = randOnSphere();
        if (p0.angleTo(p1) < 0.6) continue;
        const N = 64;
        const pts: number[] = [];
        const ts: number[] = [];
        const offs: number[] = [];
        const lift = 0.25 + p0.angleTo(p1) * 0.18;
        for (let i = 0; i <= N; i++) {
          const t = i / N;
          const v = p0.clone().lerp(p1, t).normalize().multiplyScalar(R * (1 + Math.sin(Math.PI * t) * lift));
          pts.push(v.x, v.y, v.z);
          ts.push(t);
          offs.push(a / arcs);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
        g.setAttribute("aT", new THREE.Float32BufferAttribute(ts, 1));
        g.setAttribute("aOffset", new THREE.Float32BufferAttribute(offs, 1));
        globe.add(new THREE.Line(g, arcMat));
      }

      /* --- Lichtpartikel um die Kugel --- */
      const dustCount = small ? 220 : 520;
      const dust = new Float32Array(dustCount * 3);
      for (let i = 0; i < dustCount; i++) {
        const v = randOnSphere().multiplyScalar(R * (1.35 + Math.random() * 1.6));
        dust.set([v.x, v.y, v.z], i * 3);
      }
      const dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute("position", new THREE.BufferAttribute(dust, 3));
      const dustMat = new THREE.PointsMaterial({ color: 0xc9b8ff, size: 0.018, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending });
      const dustPts = new THREE.Points(dustGeo, dustMat);
      scene.add(dustPts);

      /* --- Größe, Sichtbarkeit, Loop --- */
      const resize = () => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // Auf schmalen Bildschirmen etwas weiter weg, damit die Kugel nicht beschnitten wirkt
        camera.position.z = w < 640 ? 7.4 : 6.2;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      let visible = true;
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0 });
      io.observe(el);

      let raf = 0;
      let last = performance.now();
      // Schwache Geräte: höchstens ~30 Bilder pro Sekunde
      const minFrame = small || weak ? 1000 / 30 : 0;
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        if (!visible || document.hidden) {
          last = now;
          return;
        }
        if (now - last < minFrame) return;
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        uniforms.uTime.value += dt;
        globe.rotation.y += dt * 0.07;
        dustPts.rotation.y -= dt * 0.015;
        renderer.render(scene, camera);
      };
      if (reduced) {
        uniforms.uTime.value = 2;
        renderer.render(scene, camera);
      } else raf = requestAnimationFrame(loop);
      el.dataset.ready = "1";

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        scene.traverse((o) => {
          const m = o as { geometry?: { dispose(): void }; material?: { dispose(): void } };
          m.geometry?.dispose();
          m.material?.dispose();
        });
        renderer.dispose();
        canvas.remove();
      };
    };

    // Erst nach dem Laden im Leerlauf starten → Hydration und Interaktion haben Vorrang
    let idleId: number | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      const run = () => void start().catch(() => setFallback(true));
      if ("requestIdleCallback" in window) idleId = window.requestIdleCallback(run, { timeout: 2500 });
      else timer = setTimeout(run, 600);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });

    return () => {
      disposed = true;
      window.removeEventListener("load", schedule);
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timer) clearTimeout(timer);
      cleanup();
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Lichtstrahlen & Atmosphäre (reines CSS, sehr günstig) */}
      <div className="absolute left-1/2 top-[44%] h-[56rem] w-[56rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[conic-gradient(from_200deg,transparent_0deg,rgb(134_87_255/0.16)_40deg,transparent_80deg,rgb(84_139_255/0.12)_150deg,transparent_200deg,rgb(231_107_206/0.12)_260deg,transparent_320deg)] blur-2xl animate-pulse-glow" />
      <div className="absolute left-1/2 top-[44%] h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(134_87_255/0.35),rgb(231_107_206/0.12)_45%,transparent_70%)] blur-3xl" />
      <div
        ref={mount}
        className="absolute left-1/2 top-[44%] h-[min(110vw,52rem)] w-[min(110vw,52rem)] -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity duration-[1500ms] data-[ready=1]:opacity-100"
      />
      {fallback && (
        <div data-globe-fallback className="absolute left-1/2 top-[44%] h-[22rem] w-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,rgb(84_139_255/0.55),rgb(134_87_255/0.35)_45%,rgb(231_107_206/0.25)_70%,transparent_72%)] blur-[2px]" />
      )}
      {/* Abdunklung für Lesbarkeit des Textes */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(8_8_16/0.45),rgb(8_8_16/0.2)_45%,rgb(8_8_16/0.9)_95%)]" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-ink" />
    </div>
  );
}
