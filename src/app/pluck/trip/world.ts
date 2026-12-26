/* The Experience road: a van drives past four islands, one per chapter.
   This file only draws and animates. Trip.tsx decides where the van should be. */
import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export type Hit = { kind: "van" | "prop" | "road"; stop: number };
export type World = {
  /** Where the van should drive to, in stops (0 to 3, fractions are on the road). */
  drive(to: number, direct?: boolean): void;
  hold(on: boolean): void;
  play(stop: number, object?: T.Object3D): void;
  honk(): void;
  pick(x: number, y: number): Hit & { object?: T.Object3D };
  look(x: number, y: number): void;
  unitsPerPixel(): number;
  position(): number;
  /** free: the part of the canvas (in px from its top) that no text covers, on tall screens. */
  resize(free?: [number, number]): void;
  run(on: boolean): void;
  dispose(): void;
};

export const GAP = 15;
/* The van waits a little before the middle of an island, so it never hides what stands there. */
const PARK = -2.1;
const C = { teal: "#12a594", ink: "#0a2a33", white: "#fbfaf6", amber: "#ffab24", coral: "#ff6f52", blue: "#3f7bf0", slate: "#45606a", grey: "#c9d2d1", mint: "#bfe3da" };
const ISLANDS = ["#ffd074", "#9fc0fa", "#ffa48e", "#62cdbd"];
const FLOOR = -1.3;
const roadZ = (x: number) => 1.5 * Math.cos((Math.PI * x) / GAP);
const roadAngle = (x: number) => Math.atan(((1.5 * Math.PI) / GAP) * Math.sin((Math.PI * x) / GAP));
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

type V3 = [number, number, number];
type Paint = string | T.Material;

export function createWorld(canvas: HTMLCanvasElement, years: string[]): World {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  const pmrem = new T.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.42;
  const camera = new T.PerspectiveCamera(26, 1, 1, 120);
  const sun = new T.DirectionalLight("#fff3df", 1.75);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 13, bottom: -13, near: 1, far: 60 });
  sun.shadow.normalBias = 0.04;
  sun.shadow.radius = 5;
  scene.add(sun, sun.target, new T.HemisphereLight("#ffffff", "#c8d8d2", 0.55));

  /* Building blocks */
  const mats = new Map<string, T.Material>();
  const paint = (c: Paint) => {
    if (typeof c !== "string") return c;
    if (!mats.has(c)) mats.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.5 }));
    return mats.get(c)!;
  };
  const put = (parent: T.Object3D, geo: T.BufferGeometry, c: Paint, pos: V3 = [0, 0, 0], rot?: V3) => {
    const m = new T.Mesh(geo, paint(c));
    m.castShadow = m.receiveShadow = true;
    m.position.set(...pos);
    if (rot) m.rotation.set(...rot);
    parent.add(m);
    return m;
  };
  const group = (parent: T.Object3D, pos: V3 = [0, 0, 0], ry = 0) => {
    const g = new T.Group();
    g.position.set(...pos);
    g.rotation.y = ry;
    parent.add(g);
    return g;
  };
  const box = (p: T.Object3D, w: number, h: number, d: number, c: Paint, pos?: V3, r = 0.08, rot?: V3) =>
    put(p, new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), c, pos, rot);
  const cyl = (p: T.Object3D, r1: number, r2: number, h: number, c: Paint, pos?: V3, rot?: V3) =>
    put(p, new T.CylinderGeometry(r1, r2, h, 40), c, pos, rot);
  const ball = (p: T.Object3D, r: number, c: Paint, pos?: V3) => put(p, new T.SphereGeometry(r, 32, 24), c, pos);
  const tube = (p: T.Object3D, pts: V3[], r: number, c: Paint) =>
    put(p, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v))), 48, r, 10), c);
  const words = (text: string, colour: string, size = 300, bubble = false) => {
    const cv = document.createElement("canvas");
    cv.width = 1024;
    cv.height = 384;
    const g = cv.getContext("2d")!;
    if (bubble) {
      g.fillStyle = "#fff";
      g.beginPath();
      g.roundRect(150, 40, 724, 270, 135);
      g.moveTo(330, 290);
      g.lineTo(300, 376);
      g.lineTo(450, 300);
      g.fill();
    }
    g.font = `700 ${size}px "Funnel Display", sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = colour;
    g.fillText(text, 512, bubble ? 186 : 210);
    const t = new T.CanvasTexture(cv);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };

  /* Ground: only catches shadows, so the page colour shows through */
  const ground = new T.Mesh(new T.PlaneGeometry(200, 80), new T.ShadowMaterial({ color: "#0a2a33", opacity: 0.16 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(22, FLOOR, 0);
  ground.receiveShadow = true;
  scene.add(ground);

  /* Road */
  const FROM = -40, TO = 90, STEPS = 420, HALF = 1.1;
  const verts: number[] = [];
  const edge = (x: number, side: number, y: number): V3 => {
    const a = roadAngle(x);
    return [x + Math.sin(a) * side * HALF, y, roadZ(x) + Math.cos(a) * side * HALF];
  };
  const quad = (a: V3, b: V3, c: V3, d: V3) => verts.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (let i = 0; i < STEPS; i++) {
    const x0 = FROM + ((TO - FROM) * i) / STEPS;
    const x1 = FROM + ((TO - FROM) * (i + 1)) / STEPS;
    quad(edge(x0, 1, 0.05), edge(x1, 1, 0.05), edge(x1, -1, 0.05), edge(x0, -1, 0.05));
    quad(edge(x0, 1, -0.35), edge(x1, 1, -0.35), edge(x1, 1, 0.05), edge(x0, 1, 0.05));
  }
  const roadGeo = new T.BufferGeometry();
  roadGeo.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  roadGeo.computeVertexNormals();
  put(scene, roadGeo, new T.MeshStandardMaterial({ color: "#1d4048", roughness: 0.85, side: T.DoubleSide }));
  const dashes = new T.InstancedMesh(new T.BoxGeometry(0.62, 0.02, 0.09), paint("#f6e9c8"), 100);
  const dummy = new T.Object3D();
  for (let i = 0; i < 100; i++) {
    const x = FROM + i * 1.3;
    dummy.position.set(x, 0.065, roadZ(x));
    dummy.rotation.y = roadAngle(x);
    dummy.updateMatrix();
    dashes.setMatrixAt(i, dummy.matrix);
  }
  dashes.receiveShadow = true;
  scene.add(dashes);

  /* Islands */
  const stops = ISLANDS.map((colour, i) => {
    const g = group(scene, [i * GAP, 0, roadZ(i * GAP)]);
    put(g, new T.CylinderGeometry(5.5, 5.35, -FLOOR, 96), colour, [0, FLOOR / 2 - 0.01, -1.5]);
    const year = new T.Mesh(
      new T.PlaneGeometry(5.6, 2.1),
      new T.MeshBasicMaterial({ map: words(years[i], C.ink), transparent: true, depthWrite: false }),
    );
    year.rotation.x = -Math.PI / 2;
    year.position.set(0, 0.012, 2.25);
    g.add(year);
    return g;
  });
  const lamp = (g: T.Object3D, x: number, z: number) => {
    cyl(g, 0.05, 0.07, 1.7, C.ink, [x, 0.85, z]);
    ball(g, 0.2, new T.MeshStandardMaterial({ color: "#fff2c9", emissive: "#ffd88a", emissiveIntensity: 0.7 }), [x, 1.8, z]);
  };
  const bush = (g: T.Object3D, x: number, z: number, s = 1) => {
    ball(g, 0.42 * s, C.teal, [x, 0.3 * s, z]);
    ball(g, 0.3 * s, "#2dbca9", [x + 0.38 * s, 0.22 * s, z + 0.14]);
  };
  const parcel = (p: T.Object3D, s: number, pos: V3, ry = 0) => {
    const g = group(p, pos, ry);
    box(g, s, s * 0.8, s, "#d99a5b", [0, s * 0.4, 0], 0.05);
    box(g, s * 0.2, s * 0.82, s * 1.015, "#f7e6c4", [0, s * 0.4, 0], 0.01);
    return g;
  };

  /* Little tweens and falling things */
  const tweens = new Set<{ t: number; len: number; step: (k: number) => void; done?: () => void }>();
  const tween = (len: number, step: (k: number) => void, done?: () => void) => tweens.add({ t: 0, len, step, done });
  const arc = (k: number) => 4 * k * (1 - k);
  const pop = (k: number) => 1 + Math.sin(k * Math.PI * 3) * 0.22 * (1 - k);
  const busy = new Set<T.Object3D>();
  const once = (o: T.Object3D, len: number, step: (k: number) => void, done?: () => void) => {
    if (busy.has(o)) return;
    busy.add(o);
    tween(len, step, () => {
      busy.delete(o);
      done?.();
    });
  };

  type Bit = { m: T.Mesh; v: T.Vector3; life: number };
  const bits: Bit[] = [];
  const bitGeo = new T.BoxGeometry(0.17, 0.17, 0.03);
  const confetti = (at: T.Vector3, n = 34) => {
    for (let i = 0; i < n; i++) {
      const m = put(scene, bitGeo, [C.amber, C.coral, C.teal, C.blue, C.white][i % 5], at.toArray() as V3);
      m.receiveShadow = false;
      const a = Math.random() * Math.PI * 2;
      const r = 1.2 + Math.random() * 3;
      bits.push({ m, v: new T.Vector3(Math.cos(a) * r, 4 + Math.random() * 4.5, Math.sin(a) * r), life: 2.6 });
    }
  };

  /* Stop 1: books and a cap that can be tossed */
  const props: T.Object3D[] = [];
  const degree = group(stops[0], [0.9, 0, -3.3], 0.45);
  ([["#12a594", 3.1, 0], [C.white, 2.85, 0.2], [C.coral, 3, -0.16]] as const).forEach(([c, w, r], i) => {
    const b = group(degree, [0, i * 0.54, 0], r);
    box(b, w, 0.5, 2.1, c, [0, 0.27, 0], 0.07);
    box(b, w - 0.1, 0.35, 2.07, "#f6f1e2", [0.1, 0.27, 0.06], 0.03);
  });
  const cap = group(degree, [0, 1.65, 0], 0.3);
  cyl(cap, 0.8, 0.9, 0.62, C.ink, [0, 0.31, 0]);
  box(cap, 2.5, 0.12, 2.5, C.ink, [0, 0.68, 0], 0.05);
  ball(cap, 0.11, C.amber, [0, 0.77, 0]);
  tube(cap, [[0, 0.77, 0], [0.7, 0.79, 0.7], [1.2, 0.76, 1.2], [1.27, 0.4, 1.27], [1.27, 0.05, 1.27]], 0.035, C.amber);
  cyl(cap, 0.08, 0.14, 0.4, C.amber, [1.27, -0.1, 1.27]);
  props[0] = degree;
  lamp(stops[0], -3.9, -2.2);
  bush(stops[0], 3.5, -2.6);
  bush(stops[0], -3, -4.6, 1.2);

  /* Stop 2: moods that watch the pointer and change when tapped */
  const moods = group(stops[1], [0.8, 0, -3.1]);
  type Face = { g: T.Group; turn: T.Group; mouths: T.Object3D[]; mood: number; r: number; y: number };
  const faces: Face[] = ([[-1.75, -0.2, 1.3, C.amber, 0], [1.5, -0.6, 1.12, C.teal, 1], [0.15, 1.05, 0.72, C.coral, 2], [-0.1, -2.1, 0.95, C.white, 0]] as const).map(
    ([x, z, r, c, mood]) => {
      const g = group(moods, [x, r, z]);
      const turn = group(g);
      ball(turn, r, c);
      const on = (u: number, v: number): V3 => {
        const X = u * r, Y = v * r;
        return [X, Y, Math.sqrt(r * r - X * X - Y * Y)];
      };
      for (const k of [-1, 1]) ball(turn, r * 0.1, C.ink, on(k * 0.32, 0.2)).scale.set(1, 1.35, 0.6);
      const mouths = [1.1, 0, -1.1].map((m, i) => {
        const pts = [-0.4, -0.2, 0, 0.2, 0.4].map((u) => on(u, -0.3 + m * (u * u * 1.7 - 0.14)));
        const t = tube(turn, pts, r * 0.045, C.ink);
        t.visible = i === mood;
        return t;
      });
      const face = { g, turn, mouths, mood, r, y: r };
      g.userData.face = face;
      return face;
    },
  );
  const cheer = (f: Face, mood = (f.mood + 1) % 3) => {
    once(f.g, 0.75, (k) => {
      g3(f, k);
      if (k > 0.45 && f.mood !== mood) {
        f.mood = mood;
        f.mouths.forEach((m, i) => (m.visible = i === mood));
      }
    });
  };
  const g3 = (f: Face, k: number) => {
    const squash = 1 + Math.sin(k * Math.PI * 4) * 0.16 * (1 - k);
    f.g.position.y = f.y + arc(k) * 1.3;
    f.g.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
    f.turn.rotation.y = k < 1 ? k * Math.PI * 2 : 0;
  };
  props[1] = moods;
  lamp(stops[1], 4.1, -2.4);
  bush(stops[1], -4, -2.6);

  /* Stop 3: a phone, a house, and parcels to deliver */
  const depot = group(stops[2], [0.7, 0, -3.3]);
  const phone = group(depot, [-1.7, 0, -0.3], 0.3);
  box(phone, 2.1, 4, 0.3, C.ink, [0, 2.05, 0], 0.14);
  box(phone, 1.88, 3.76, 0.04, C.white, [0, 2.05, 0.15], 0.02);
  box(phone, 1.62, 1.3, 0.05, C.teal, [0, 2.95, 0.18], 0.02);
  tube(phone, [[-0.55, 2.5, 0.23], [-0.5, 2.95, 0.23], [0.1, 3, 0.23], [0.2, 3.35, 0.23], [0.55, 3.4, 0.23]], 0.04, C.amber);
  [C.coral, C.blue].forEach((c, i) => {
    box(phone, 1.62, 0.48, 0.05, "#e3ece8", [0, 1.92 - i * 0.6, 0.18], 0.02);
    ball(phone, 0.12, c, [-0.56, 1.92 - i * 0.6, 0.22]);
    box(phone, 0.8, 0.09, 0.03, C.slate, [0.08, 1.92 - i * 0.6, 0.22], 0.01);
  });
  const badge = group(phone, [0, 0.72, 0.24]);
  badge.rotation.x = Math.PI / 2;
  cyl(badge, 0.36, 0.36, 0.08, C.teal);
  const tick = tube(phone, [[-0.17, 0.72, 0.31], [-0.05, 0.6, 0.31], [0.19, 0.87, 0.31]], 0.04, C.white);
  const house = group(depot, [2, 0, -0.5], -0.25);
  box(house, 2.5, 1.9, 2, C.white, [0, 0.95, 0], 0.06);
  const roof = new T.Shape();
  roof.moveTo(-1.55, 0);
  roof.lineTo(1.55, 0);
  roof.lineTo(0, 1.25);
  roof.closePath();
  const roofGeo = new T.ExtrudeGeometry(roof, { depth: 2.2, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3 });
  put(house, roofGeo, C.coral, [0, 1.9, -1.1]);
  box(house, 0.62, 1.15, 0.06, C.teal, [-0.45, 0.6, 1.01], 0.03);
  box(house, 0.62, 0.62, 0.06, "#bfe0f2", [0.6, 1.1, 1.01], 0.03);
  const porch = new T.Vector3(2.1, 0, 1.15);
  const pile: T.Object3D[] = [];
  props[2] = depot;
  bush(stops[2], 4.1, -2.5);

  /* Stop 4: the inspection gate the van parks in */
  const gate = group(stops[3], [PARK, 0, roadZ(3 * GAP + PARK) - roadZ(3 * GAP)]);
  const post = (z: number) => box(gate, 0.16, 2.6, 0.16, C.ink, [0, 1.3, z], 0.06);
  post(-1.4);
  post(1.4);
  box(gate, 0.3, 0.3, 3.1, C.amber, [0, 2.65, 0], 0.12);
  const beamMat = new T.MeshBasicMaterial({ color: "#19e6cb", transparent: true, opacity: 0.12, side: T.DoubleSide, depthWrite: false });
  const beam = new T.Mesh(new T.PlaneGeometry(2.7, 2.5), beamMat);
  beam.rotation.y = Math.PI / 2;
  beam.position.y = 1.3;
  gate.add(beam);
  const board = group(stops[3], [1.3, 0, -3.6], -0.12);
  box(board, 3.9, 2.5, 0.24, C.ink, [0, 2, 0], 0.12);
  cyl(board, 0.1, 0.1, 1, C.ink, [-1.3, 0.45, 0]);
  cyl(board, 0.1, 0.1, 1, C.ink, [1.3, 0.45, 0]);
  const bars = [0.6, 1, 0.8, 1.35, 1.7].map((h, i) => {
    const b = box(board, 0.42, 1, 0.12, [C.mint, C.teal, C.mint, C.teal, C.amber][i], [-1.3 + i * 0.65, 1, 0.16], 0.03);
    b.geometry.translate(0, 0.5, 0);
    b.scale.y = h;
    return b;
  });
  props[3] = gate;
  board.userData.stop = 3;
  bush(stops[3], -3.6, -2.7);
  bush(stops[3], 3.8, -3, 1.1);

  const toys: T.Object3D[][] = [[degree], [moods], [depot], [board]];

  /* The van */
  const van = group(scene);
  const body = group(van);
  body.scale.setScalar(0.6);
  const side = new T.Shape();
  side.moveTo(-2, 0);
  side.lineTo(2.05, 0);
  side.quadraticCurveTo(2.2, 0, 2.2, 0.18);
  side.lineTo(2.18, 0.75);
  side.quadraticCurveTo(2.14, 0.98, 1.85, 1.04);
  side.lineTo(1.5, 1.12);
  side.lineTo(1.02, 1.88);
  side.quadraticCurveTo(0.92, 2.04, 0.7, 2.04);
  side.lineTo(-1.95, 2.04);
  side.quadraticCurveTo(-2.2, 2.04, -2.2, 1.8);
  side.lineTo(-2.2, 0.2);
  side.quadraticCurveTo(-2.2, 0, -2, 0);
  const shell = new T.ExtrudeGeometry(side, { depth: 1.5, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 5 });
  put(body, shell, new T.MeshStandardMaterial({ color: C.white, roughness: 0.3 }), [0, 0.38, -0.75]);
  const glass = new T.MeshStandardMaterial({ color: "#16343d", roughness: 0.12, metalness: 0.2 });
  const pane = new T.Shape();
  pane.moveTo(0.42, 1.18);
  pane.lineTo(1.34, 1.18);
  pane.lineTo(0.96, 1.8);
  pane.lineTo(0.42, 1.8);
  pane.closePath();
  for (const z of [0.85, -0.89]) put(body, new T.ExtrudeGeometry(pane, { depth: 0.04, bevelEnabled: false }), glass, [0, 0.38, z]);
  box(body, 0.06, 0.86, 1.36, glass, [1.33, 1.9, 0], 0.03, [0, 0, 0.57]);
  for (const z of [0.86, -0.86]) box(body, 2.3, 0.36, 0.04, C.teal, [-0.95, 1.45, z], 0.015);
  const glow = new T.MeshBasicMaterial({ color: "#fff3cf" });
  for (const z of [0.55, -0.55]) box(body, 0.08, 0.2, 0.36, glow, [2.29, 0.98, z], 0.03);
  box(body, 0.14, 0.16, 1.6, C.slate, [2.27, 0.5, 0], 0.05);
  const wheels: T.Group[] = [];
  for (const x of [-1.25, 1.3]) {
    for (const z of [0.72, -0.72]) {
      const w = group(body, [x, 0.44, z]);
      cyl(w, 0.44, 0.44, 0.34, "#1c2a2f", [0, 0, 0], [Math.PI / 2, 0, 0]);
      cyl(w, 0.23, 0.23, 0.37, C.grey, [0, 0, 0], [Math.PI / 2, 0, 0]);
      for (const r of [0, Math.PI / 2]) box(w, 0.36, 0.07, 0.4, C.slate, [0, 0, 0], 0.02, [0, 0, r]);
      wheels.push(w);
    }
  }
  const marks = group(body);
  const markPaint = new T.MeshBasicMaterial({ color: "#ff5a3a" });
  ([[1.7, 1.05, 0.72], [-1.5, 1.05, 0.62]] as const).forEach(([x, y, w]) => {
    const m = group(marks, [x, y, 0.96]);
    for (const i of [-1, 1]) {
      for (const j of [-1, 1]) {
        put(m, new T.BoxGeometry(w * 0.32, 0.07, 0.05), markPaint, [i * w * 0.34, (j * w) / 2, 0]);
        put(m, new T.BoxGeometry(0.07, w * 0.32, 0.05), markPaint, [(i * w) / 2, j * w * 0.34, 0]);
      }
    }
    m.scale.setScalar(0.001);
  });
  tube(body, [[-1.7, 1.16, 0.86], [-1.5, 1, 0.87], [-1.36, 1.06, 0.86], [-1.28, 0.95, 0.86]], 0.018, C.slate);
  const beep = new T.Sprite(new T.SpriteMaterial({ map: words("Beep!", C.ink, 190, true), transparent: true, depthTest: false }));
  beep.scale.set(0.001, 0.001, 1);
  van.add(beep);

  /* Cones on the road between the stops: the van knocks them over */
  type Cone = { g: T.Group; x: number; home: T.Vector3; v: T.Vector3; spin: T.Vector3; down: boolean; age: number };
  const cones: Cone[] = [];
  for (let gap = 0; gap < 3; gap++) {
    [6.1, 7.5, 8.9].forEach((dx, i) => {
      const x = gap * GAP + dx;
      const home = new T.Vector3(x, 0.05, roadZ(x) + (i % 2 ? -0.35 : 0.35));
      const g = group(scene, home.toArray() as V3);
      box(g, 0.56, 0.08, 0.56, C.coral, [0, 0.04, 0], 0.03);
      cyl(g, 0.05, 0.2, 0.72, C.coral, [0, 0.42, 0]);
      cyl(g, 0.105, 0.145, 0.2, C.white, [0, 0.46, 0]);
      cones.push({ g, x, home, v: new T.Vector3(), spin: new T.Vector3(), down: false, age: 0 });
    });
  }

  /* State */
  let target = 0, at = 0, speed = 0, held = false, lift = 0, hop = 0, direct = false;
  let mx = 0, my = 0, cx = 0, cy = 0;
  let width = 1, height = 1, seen = 11;
  let running = false, frameId = 0, before = 0;
  const cam = new T.Vector3();

  const worldOf = (o: T.Object3D, up = 0) => o.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, up, 0));

  const play = (stop: number, object?: T.Object3D) => {
    if (stop === 0) {
      const turns = Math.PI * 2;
      once(cap, 1.5, (k) => {
        const e = k < 1 ? k : 1;
        cap.position.y = 1.65 + arc(e) * 2.7;
        cap.rotation.set(Math.sin(e * Math.PI) * 0.5, 0.3 + e * turns * 2, Math.sin(e * turns) * 0.35 * (1 - e));
      });
      if (cap.position.y < 1.7) confetti(worldOf(cap, 1));
    } else if (stop === 1) {
      let o: T.Object3D | null | undefined = object;
      while (o && !o.userData.face) o = o.parent;
      if (o) cheer(o.userData.face);
      else faces.forEach((f, i) => setTimeout(() => cheer(f), i * 110));
    } else if (stop === 2) {
      const from = depot.worldToLocal(worldOf(van, 1.1));
      const slot = pile.length % 6;
      if (pile.length >= 6) {
        const old = pile[pile.length - 6];
        tween(0.25, (k) => old.scale.setScalar(Math.max(0.001, 1 - k)), () => depot.remove(old));
      }
      const to = porch.clone().add(new T.Vector3((slot % 3) * 0.66 - 0.4, slot > 2 ? 0.46 : 0, 0));
      const p = parcel(depot, 0.56, from.toArray() as V3);
      pile.push(p);
      hop = 1;
      tween(0.85, (k) => {
        p.position.lerpVectors(from, to, k);
        p.position.y += arc(k) * 2.4;
        p.rotation.set((1 - k) * 5, 0.2 * slot, (1 - k) * 3);
      }, () => {
        tween(0.45, (k) => {
          house.scale.set(1, pop(k), 1);
          const s = pop(k);
          badge.scale.setScalar(s);
          tick.scale.set(s, 1, 1);
        });
      });
    } else {
      once(gate, 2.1, (k) => {
        beam.position.x = Math.sin(k * Math.PI * 2) * 1.5;
        beamMat.opacity = 0.12 + 0.34 * Math.sin(Math.min(1, k) * Math.PI);
        marks.children.forEach((m, i) => {
          const s = clamp((k - 0.25 - i * 0.4) * 9, 0.001, 1);
          m.scale.setScalar(s * (s < 1 ? 1.25 : 1));
        });
        bars.forEach((b, i) => (b.scale.y = [0.6, 1, 0.8, 1.35, 1.7][i] * (0.45 + 0.55 * clamp(k * 3 - i * 0.3, 0, 1))));
      }, () => (beam.position.x = 0));
    }
  };

  const honk = () => {
    hop = 1;
    once(beep, 0.95, (k) => {
      const s = k < 1 ? Math.min(1, k * 7) * (k > 0.8 ? (1 - k) * 5 : 1) : 0;
      beep.scale.set(1.9 * s + 0.001, 0.71 * s + 0.001, 1);
      beep.position.set(1.1, 2.1 + k * 0.5, 0);
    });
  };

  const aim = new T.Vector3();
  const frame = (now: number) => {
    if (!running) return;
    frameId = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - before) / 1000 || 0.016);
    before = now;
    const k = 1 - Math.exp(-(direct ? 18 : 6.5) * dt);
    const last = at;
    at += (target - at) * k;
    const x = at * GAP + PARK;
    const moved = (at - last) * GAP;
    const v = moved / dt;
    const push = clamp((v - speed) * 0.012, -0.12, 0.12);
    speed += (v - speed) * Math.min(1, dt * 9);

    lift += ((held ? 0.55 : 0) - lift) * Math.min(1, dt * 11);
    hop = Math.max(0, hop - dt * 2.6);
    van.position.set(x, 0.06 + lift + arc(hop) * 0.45, roadZ(x));
    van.rotation.y = roadAngle(x);
    body.rotation.z += (push + (held ? Math.sin(now / 160) * 0.05 : 0) - body.rotation.z) * Math.min(1, dt * 10);
    body.position.y = Math.abs(speed) > 0.4 && !held ? Math.abs(Math.sin(now / 55)) * 0.025 : 0;
    for (const w of wheels) w.rotation.z -= moved / 0.264;
    if (Math.abs(at - 3) > 0.06 && !busy.has(gate)) for (const m of marks.children) m.scale.setScalar(Math.max(0.001, m.scale.x - dt * 5));

    /* what stands on an island grows as the van comes near, and makes room when it leaves */
    toys.forEach((list, i) => {
      const s = clamp(1.7 - Math.abs(at - i) * 2, 0.001, 1);
      const e = s < 1 ? s * (1 + 0.5 * Math.sin(s * Math.PI)) : 1;
      for (const o of list) o.scale.setScalar(e);
    });

    for (const c of cones) {
      if (!c.down && !held && Math.abs(x - c.x) < 1.6 && Math.abs(v) > 1.2) {
        const dir = Math.sign(v);
        c.down = true;
        c.age = 0;
        c.v.set(dir * (2 + Math.random() * 2.5 + Math.min(5, Math.abs(v) * 0.18)), 4 + Math.random() * 2, (Math.sign(c.home.z - roadZ(c.x)) || 1) * (1.6 + Math.random() * 1.8));
        c.spin.set(Math.random() * 8 - 4, Math.random() * 6 - 3, -dir * (5 + Math.random() * 5));
      } else if (c.down) {
        if (Math.abs(x - c.x) > 7) {
          c.down = false;
          c.g.position.copy(c.home);
          c.g.rotation.set(0, 0, 0);
          tween(0.4, (t) => c.g.scale.setScalar(Math.max(0.001, t) * pop(t)));
          continue;
        }
        c.age += dt;
        if (c.age > 1.6) c.g.scale.setScalar(Math.max(0.001, 1 - (c.age - 1.6) * 3));
        if (c.v.lengthSq() < 0.05) continue;
        c.v.y -= 15 * dt;
        c.g.position.addScaledVector(c.v, dt);
        c.g.rotation.x += c.spin.x * dt;
        c.g.rotation.y += c.spin.y * dt;
        c.g.rotation.z += c.spin.z * dt;
        const p = c.g.position;
        const inside = Math.abs(p.z - roadZ(p.x)) < HALF || stops.some((s) => Math.hypot(p.x - s.position.x, p.z - s.position.z + 1.5) < 5.4);
        const floor = (inside ? 0.05 : FLOOR) + 0.2;
        if (p.y < floor && p.y > floor - 0.8 && c.v.y < 0) {
          p.y = floor;
          c.v.set(c.v.x * 0.5, c.v.y < -2 ? -c.v.y * 0.35 : 0, c.v.z * 0.5);
          c.spin.multiplyScalar(0.45);
        }
      }
    }

    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      b.life -= dt;
      b.v.y -= 8 * dt;
      b.v.multiplyScalar(1 - dt * 0.9);
      b.m.position.addScaledVector(b.v, dt);
      b.m.position.y = Math.max(0.08, b.m.position.y);
      if (b.m.position.y > 0.1) b.m.rotation.set(b.m.rotation.x + dt * 7, b.m.rotation.y + dt * 5, 0);
      b.m.scale.setScalar(clamp(b.life * 2, 0.001, 1));
      if (b.life <= 0) {
        scene.remove(b.m);
        bits.splice(i, 1);
      }
    }
    for (const t of [...tweens]) {
      t.t += dt;
      const p = Math.min(1, t.t / t.len);
      t.step(p);
      if (p === 1) {
        tweens.delete(t);
        t.done?.();
      }
    }

    cx += (mx - cx) * Math.min(1, dt * 5);
    cy += (my - cy) * Math.min(1, dt * 5);
    for (const f of faces) if (!busy.has(f.g)) f.turn.rotation.set(-0.12 + cy * 0.45, cx * 0.75, 0);

    cam.x += (x - PARK + clamp(speed * 0.1, -1.6, 1.6) - cam.x) * Math.min(1, dt * 6);
    aim.set(cam.x, 1.05, -0.9);
    const far = seen / (2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2)));
    camera.position.set(aim.x + cx * 1.3, aim.y + far * 0.44 - cy * 0.8, aim.z + far * 0.9);
    camera.lookAt(aim);
    sun.position.set(cam.x - 8, 15, 10);
    sun.target.position.set(cam.x, 0, -1);
    renderer.render(scene, camera);
  };

  const resize = (free: [number, number] = [0, 0]) => {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    const tall = width / height < 0.95;
    renderer.setPixelRatio(Math.min(devicePixelRatio, tall ? 1.75 : 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    /* how many units fit the height: enough for one whole island next to (or above) the card */
    const room = free[1] - free[0];
    seen = tall ? Math.max(11.4 / camera.aspect, (8.4 * height) / Math.max(120, room)) : Math.max(11.8, 19 / camera.aspect);
    if (tall) camera.setViewOffset(width, height, 0, height / 2 - (free[0] + free[1]) / 2, width, height);
    else camera.setViewOffset(width, height, -width * 0.17, 0, width, height);
    camera.updateProjectionMatrix();
  };
  resize();

  const ray = new T.Raycaster();
  const pick = (px: number, py: number) => {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(((px - r.left) / r.width) * 2 - 1, 1 - ((py - r.top) / r.height) * 2), camera);
    const hit = ray.intersectObjects([van, board, ...props], true).find((h) => h.object !== beep && h.object !== beam);
    let o: T.Object3D | null = hit?.object ?? null;
    while (o) {
      if (o === van) return { kind: "van" as const, stop: Math.round(at) };
      const stop = o === board ? 3 : props.indexOf(o);
      if (stop >= 0) return { kind: "prop" as const, stop, object: hit!.object };
      o = o.parent;
    }
    return { kind: "road" as const, stop: Math.round(at) };
  };

  return {
    drive(to, now = false) {
      target = to;
      direct = now;
    },
    hold(on) {
      if (held && !on) hop = 0.5;
      held = on;
    },
    play,
    honk,
    pick,
    look(x, y) {
      mx = x;
      my = y;
    },
    unitsPerPixel: () => seen / height,
    position: () => at,
    resize,
    run(on) {
      if (on === running) return;
      running = on;
      before = performance.now();
      if (on) frameId = requestAnimationFrame(frame);
      else cancelAnimationFrame(frameId);
    },
    dispose() {
      running = false;
      cancelAnimationFrame(frameId);
      scene.traverse((o) => {
        const m = o as T.Mesh;
        m.geometry?.dispose();
        for (const x of [m.material].flat()) {
          (x as T.MeshBasicMaterial | undefined)?.map?.dispose();
          x?.dispose();
        }
      });
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
