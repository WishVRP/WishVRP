import {
  ACESFilmicToneMapping, BufferGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, Mesh,
  MeshBasicMaterial, MeshPhysicalMaterial, OrthographicCamera, PlaneGeometry, PMREMGenerator, Scene, ShaderMaterial, Shape,
  SRGBColorSpace, WebGLRenderer, Color, AdditiveBlending, TorusGeometry, CanvasTexture, RepeatWrapping,
} from "three";

/** Halbe Bildkante in Ringradien. Der Ring sitzt exakt in der Mitte, damit die DOM-Maske denselben Mittelpunkt nutzt. */
export const VIEW = 1.85;
export const INNER = 0.83;

export type LensHandle = {
  /** Zielwinkel in Grad; die Szene rendert nur, bis er erreicht ist. */
  aim(x: number, y: number): void;
  resize(px: number): void;
  setActive(on: boolean): void;
  dispose(): void;
  draw(): void;
};

/** Fasenprofil: geschliffener Ring als offener Bogen, passend zum Zeichen mit Lücke oben rechts. */
function ringArc(from: number, to: number, seg = 180): BufferGeometry {
  const profile: [number, number][] = [
    [0.83, -0.085], [0.855, -0.115], [1.0, -0.115], [1.045, -0.07], [1.045, 0.07], [1.0, 0.115], [0.93, 0.13], [0.855, 0.115], [0.83, 0.085],
  ];
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const n = profile.length;
  // Jede Profilkante erhält eigene Punkte, so bleiben die Fasen scharf.
  for (let e = 0; e < n; e++) {
    const a = profile[e], b = profile[(e + 1) % n];
    const base = pos.length / 3;
    for (let i = 0; i <= seg; i++) {
      const t = from + ((to - from) * i) / seg;
      for (const p of [a, b]) {
        pos.push(Math.cos(t) * p[0], Math.sin(t) * p[0], p[1]);
        uv.push((t / Math.PI) * 6, p === a ? 0 : 1);
      }
      if (i < seg) { const k = base + i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    }
  }
  for (const [t, flip] of [[from, true], [to, false]] as const) {
    const base = pos.length / 3;
    for (const p of profile) { pos.push(Math.cos(t) * p[0], Math.sin(t) * p[0], p[1]); uv.push(0, 0); }
    for (let i = 1; i < n - 1; i++) idx.push(...(flip ? [base, base + i, base + i + 1] : [base, base + i + 1, base + i]));
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Bürstspuren als Rauheitstextur, im Code erzeugt. */
function brushed(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 256;
  const x = c.getContext("2d")!;
  x.fillStyle = "#8a8a8a"; x.fillRect(0, 0, 256, 256);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 900; i++) {
    const v = 95 + rnd() * 90;
    x.strokeStyle = `rgba(${v},${v},${v},.5)`;
    x.lineWidth = 0.5 + rnd();
    const y = rnd() * 256, s = rnd() * 256;
    x.beginPath(); x.moveTo(s, y); x.lineTo(s + 60 + rnd() * 160, y); x.stroke();
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}

/** Studiolicht: eigene Leuchtflächen statt fremder HDR-Datei. */
function studio(renderer: WebGLRenderer) {
  const s = new Scene();
  s.background = new Color("#0a0f1a");
  const card = (w: number, h: number, x: number, y: number, z: number, c: string, i: number) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(i), side: DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  card(5, 2.2, -3, 5, 4, "#ffffff", 9);
  card(1, 6, 6, 1, 3, "#dfe7ff", 7);
  card(7, 0.5, 0, -5, 3, "#aebfff", 4);
  card(1.4, 4, -6, -1, 2, "#eef2ff", 3.5);
  card(4, 0.7, 2, 3, -6, "#D6FA53", 4);
  card(5, 4.5, -2.2, 3.2, 8, "#e9edf5", 2.6);
  card(4, 3, 3.5, -3, 8, "#8fa0c8", 0.9);
  const p = new PMREMGenerator(renderer);
  const tex = p.fromScene(s, 0.02).texture;
  p.dispose();
  return tex;
}

export function createLens(canvas: HTMLCanvasElement, px: number, opts: { still?: boolean; onFirstFrame?: () => void } = {}): LensHandle {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: !opts.still, preserveDrawingBuffer: !!opts.still });
  renderer.setPixelRatio(opts.still ? 1 : Math.min(window.devicePixelRatio, 1.75));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0, 0);

  const scene = new Scene();
  scene.environment = studio(renderer);
  const cam = new OrthographicCamera(-VIEW, VIEW, VIEW, -VIEW, 0.1, 20);
  cam.position.z = 8;

  const rough = brushed();
  const titan = new MeshPhysicalMaterial({ color: "#c3c8d0", metalness: 1, roughness: 0.5, roughnessMap: rough, bumpMap: rough, bumpScale: 0.35, clearcoat: 0.25, clearcoatRoughness: 0.3 });
  const dark = new MeshPhysicalMaterial({ color: "#3a4356", metalness: 0.85, roughness: 0.42 });
  const lime = new MeshPhysicalMaterial({ color: "#D6FA53", metalness: 0.05, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, emissive: "#8fae22", emissiveIntensity: 0.75, envMapIntensity: 0.45, toneMapped: false });

  const root = new Group();
  const D = Math.PI / 180;
  // Lücke oben rechts (30° bis 60°), wie im Logo
  root.add(new Mesh(ringArc(60 * D, 390 * D), titan));
  const inner = new Mesh(new TorusGeometry(0.835, 0.012, 12, 200), lime);
  inner.position.z = 0.09;
  root.add(inner);

  // Pfeil in der Lücke
  const a = new Shape();
  a.moveTo(-0.1, 0); a.lineTo(-0.1, 0.36); a.lineTo(-0.26, 0.36); a.lineTo(0, 0.64); a.lineTo(0.26, 0.36); a.lineTo(0.1, 0.36); a.lineTo(0.1, 0); a.closePath();
  const arrow = new Mesh(new ExtrudeGeometry(a, { depth: 0.13, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.022, bevelSegments: 4 }), lime);
  arrow.rotation.z = -45 * D;
  arrow.position.set(0.87 * Math.SQRT1_2, 0.87 * Math.SQRT1_2, -0.065);
  root.add(arrow);

  // Griff unten rechts
  const grip = new Group();
  const cyl = (r1: number, r2: number, h: number, y: number, m: MeshPhysicalMaterial) => { const c = new Mesh(new CylinderGeometry(r1, r2, h, 64), m); c.position.y = y; grip.add(c); };
  cyl(0.085, 0.085, 0.16, -1.1, titan);
  cyl(0.115, 0.13, 0.12, -1.22, titan);
  cyl(0.135, 0.15, 0.86, -1.72, dark);
  for (let i = 0; i < 11; i++) cyl(0.147, 0.147, 0.014, -1.42 - i * 0.055, titan);
  cyl(0.153, 0.153, 0.035, -2.165, lime);
  cyl(0.15, 0.125, 0.09, -2.23, titan);
  grip.rotation.z = 45 * D;
  root.add(grip);

  // Glas: nur Rand, Lichtkanten und leichte Dispersion. Die Mitte bleibt frei für den echten Text darunter.
  const glass = new Mesh(
    new PlaneGeometry(1.7, 1.7),
    new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending,
      uniforms: { tilt: { value: [0, 0] } },
      vertexShader: "varying vec2 p; void main(){ p = position.xy/.835; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: `
        varying vec2 p; uniform vec2 tilt;
        void main(){
          float r = length(p); if (r > 1.) discard;
          vec3 n = normalize(vec3(p*pow(r,3.)*1.35, 1.));
          float fres = pow(r, 9.);
          vec3 l = normalize(vec3(-.55+tilt.x*1.6, .75+tilt.y*1.6, .5));
          float spec = pow(max(dot(reflect(-l,n), vec3(0.,0.,1.)),0.), 26.);
          // Lichtbogen eines großen Fensters
          vec2 q = p - vec2(.13+tilt.x, -.17+tilt.y);
          float arc = smoothstep(.985,.955,length(p))*smoothstep(.90,1.04,length(q))*smoothstep(-.05,.65,dot(normalize(p),normalize(vec2(-.7,.72))));
          float low = smoothstep(.97,.93,r)*smoothstep(.86,.95,r)*smoothstep(.55,1.,dot(normalize(p),normalize(vec2(.55,-.8))));
          vec3 disp = vec3(smoothstep(.955,.985,r), smoothstep(.965,.99,r), smoothstep(.945,.98,r));
          vec3 c = vec3(.75,.84,1.)*(fres*.20+arc*.30+low*.22+spec*.35) + disp*vec3(.05,.07,.12);
          gl_FragColor = vec4(c, clamp(max(c.r,max(c.g,c.b)),0.,1.));
        }`,
    }),
  );
  glass.position.z = 0.02;
  root.add(glass);
  scene.add(root);

  let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, active = true, first = true;
  const base = { x: -7, y: 11 };
  const draw = () => {
    root.rotation.set((base.x + cx) * D, (base.y + cy) * D, 0);
    (glass.material as ShaderMaterial).uniforms.tilt.value = [cy * 0.012, cx * 0.012];
    renderer.render(scene, cam);
    if (first) { first = false; opts.onFirstFrame?.(); }
  };
  const step = () => {
    raf = 0;
    if (!active) return;
    cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
    draw();
    if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.02) raf = requestAnimationFrame(step);
  };
  const wake = () => { if (!raf && active) raf = requestAnimationFrame(step); };

  const api: LensHandle = {
    aim(x, y) { tx = x; ty = y; wake(); },
    resize(p) { renderer.setSize(p, p, false); wake(); },
    setActive(on) { active = on; if (on) wake(); else if (raf) { cancelAnimationFrame(raf); raf = 0; } },
    draw,
    dispose() {
      if (raf) cancelAnimationFrame(raf);
      scene.traverse((o) => { if (o instanceof Mesh) { o.geometry.dispose(); (o.material as MeshPhysicalMaterial).dispose(); } });
      scene.environment?.dispose(); rough.dispose(); renderer.dispose();
    },
  };
  api.resize(px);
  return api;
}
