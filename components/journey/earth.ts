// Photoreal-style 3D Earth for the Journey section. Imperative three.js, no React.
// Geography is exact (world-atlas land-50m). Colour, terrain, city lights and clouds are
// procedural in the shaders, so there are no large texture downloads.
import * as THREE from "three";
import { feature } from "topojson-client";

export type ArcSpec = { id: string; from: [number, number]; to: [number, number]; bright: boolean };
export type Projected = { x: number; y: number; front: number };
export type EarthApi = {
  /** shift / lift move the globe sideways / up, in globe radii at the default zoom */
  focus: (lat: number, lon: number, opts?: { zoom?: number; shift?: number; lift?: number; instant?: boolean }) => void;
  setArcs: (arcs: ArcSpec[]) => void;
  intro: () => void;
  setRunning: (on: boolean) => void;
  project: (lat: number, lon: number, alt?: number) => Projected;
  onFrame: (cb: () => void) => void;
  /** still picture of the globe (PNG data URL); the sphere spans 92.6% of the square */
  snapshot: (lat: number, lon: number, size?: number) => string;
  dispose: () => void;
};

const D2R = Math.PI / 180;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const damp = (cur: number, to: number, k: number, dt: number) => cur + (to - cur) * (1 - Math.exp(-k * dt));

// lon 0 → +x, lon -90 → +z (matches SphereGeometry's UV layout for equirectangular maps)
export function llToVec(lat: number, lon: number, r = 1) {
  const la = lat * D2R, lo = lon * D2R;
  return new THREE.Vector3(Math.cos(la) * Math.cos(lo) * r, Math.sin(la) * r, -Math.cos(la) * Math.sin(lo) * r);
}

// ---------- textures painted once on a canvas ----------
type Blob = [lat: number, lon: number, rLat: number, rLon: number, s: number];
const DESERTS: Blob[] = [
  [23, 10, 9, 26, 1], [23, 47, 8, 12, 1], [30, 60, 6, 12, 0.8], [27, 71, 3, 4, 0.6], [41, 95, 6, 20, 0.85],
  [-25, 132, 9, 17, 1], [31, -111, 6, 8, 0.8], [-24, 19, 6, 8, 0.7], [-24, -69, 7, 3, 0.7], [-44, -68, 6, 4, 0.55],
  [46, 62, 5, 14, 0.5], [8, 46, 4, 5, 0.6], [17, 3, 4, 20, 0.6],
];
const CITIES: Blob[] = [
  [24, 79, 8, 9, 1], [24, 90, 2, 2, 1], [31, 114, 8, 9, 1], [36, 138, 3, 5, 1], [37, 127, 2, 2, 1], [49, 8, 8, 14, 1],
  [53, -2, 3, 3, 1], [39, -82, 7, 12, 1], [36, -120, 4, 4, 0.9], [19, -99, 3, 3, 0.9], [-22, -46, 4, 5, 0.9],
  [8, 6, 4, 5, 0.7], [29, 31, 4, 1.3, 1], [25, 52, 3, 5, 0.9], [-7, 110, 1.5, 6, 0.9], [14, 102, 5, 5, 0.7],
  [30, 71, 4, 4, 0.9], [56, 40, 5, 12, 0.8], [39, 33, 3, 6, 0.8], [-34, -59, 2, 2, 0.8], [-27, 28, 3, 3, 0.7],
  [-34, 150, 3, 3, 0.8], [45, -75, 3, 6, 0.8], [6, -74, 4, 3, 0.6], [33, -7, 3, 3, 0.7], [24, 46, 2, 2, 0.7],
];

function paintBlobs(ctx: CanvasRenderingContext2D, W: number, H: number, blobs: Blob[], rgb: string) {
  ctx.globalCompositeOperation = "lighter";
  for (const [lat, lon, rLat, rLon, s] of blobs) {
    const x = ((lon + 180) / 360) * W, y = ((90 - lat) / 180) * H;
    const ry = (rLat / 180) * H, rx = (rLon / 360) * W;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx / ry, 1);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, ry);
    g.addColorStop(0, `rgba(${rgb},${s})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(-ry, -ry, ry * 2, ry * 2);
    ctx.restore();
  }
  ctx.globalCompositeOperation = "source-over";
}

function buildTextures(world: any) {
  const land: any = feature(world, world.objects.land);
  const W = 4096, H = 2048;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);
  // R = land
  ctx.fillStyle = "rgb(255,0,0)";
  const geoms = land.type === "FeatureCollection" ? land.features.map((f: any) => f.geometry) : [land.geometry];
  // Rings that cross the antimeridian (e.g. Chukotka) jump from +180 to -180; drawn as-is they
  // smear a band across the whole map. Unwrap each ring's longitudes, then draw at -360/0/+360.
  for (const g of geoms) {
    const polys = g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
    for (const poly of polys) {
      let wraps = false; // a ring that circles the pole (Antarctica) is already drawn correctly as-is
      const rings = poly.map((ring: number[][]) => {
        let off = 0, prev = ring[0][0], lo0 = Infinity, lo1 = -Infinity;
        const out = ring.map(([lo, la]) => {
          if (lo - prev > 180) off -= 360; else if (lo - prev < -180) off += 360;
          prev = lo;
          lo0 = Math.min(lo0, lo + off); lo1 = Math.max(lo1, lo + off);
          return [lo + off, la];
        });
        if (lo1 - lo0 > 350) wraps = true;
        return out;
      });
      const draw = wraps ? poly : rings;
      for (const shift of wraps ? [0] : [-360, 0, 360]) {
        ctx.beginPath();
        for (const ring of draw) {
          ring.forEach(([lo, la]: number[], i: number) => {
            const x = ((lo + shift + 180) / 360) * W, y = ((90 - la) / 180) * H;
            if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
          });
          ctx.closePath();
        }
        ctx.fill("evenodd");
      }
    }
  }
  // G = aridity, B = ice caps (Greenland, Antarctica, high Arctic)
  paintBlobs(ctx, W, H, DESERTS, "0,255,0");
  paintBlobs(ctx, W, H, [[72, -40, 13, 26, 1]], "0,0,255");
  ctx.globalCompositeOperation = "lighter";
  const ant = ctx.createLinearGradient(0, ((90 + 58) / 180) * H, 0, ((90 + 66) / 180) * H);
  ant.addColorStop(0, "rgba(0,0,255,0)"); ant.addColorStop(1, "rgba(0,0,255,1)");
  ctx.fillStyle = ant; ctx.fillRect(0, ((90 + 58) / 180) * H, W, H);
  ctx.globalCompositeOperation = "source-over";

  // soft copy of the land mask → shallow continental shelf colour in the ocean
  const s = document.createElement("canvas");
  s.width = 512; s.height = 256;
  const sctx = s.getContext("2d")!;
  sctx.imageSmoothingQuality = "high";
  sctx.drawImage(c, 0, 0, 512, 256);

  // population glow for night-side city lights
  const p = document.createElement("canvas");
  p.width = 1024; p.height = 512;
  const pctx = p.getContext("2d")!;
  pctx.fillStyle = "#000"; pctx.fillRect(0, 0, 1024, 512);
  paintBlobs(pctx, 1024, 512, CITIES, "255,255,255");

  const tex = (cv: HTMLCanvasElement, mip = true) => {
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.NoColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.generateMipmaps = mip;
    t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
    t.anisotropy = 8;
    return t;
  };
  return { mask: tex(c), shore: tex(s, false), city: tex(p, false) };
}

// ---------- shaders ----------
const NOISE = /* glsl */ `
float hash(vec3 p){ p = fract(p*0.3183099 + .1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(hash(i+vec3(0,0,0)),hash(i+vec3(1,0,0)),f.x), mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x), mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a = .5, s = 0.; for(int i=0;i<5;i++){ s += a*noise(p); p = p*2.03 + vec3(1.7,9.2,3.1); a *= .5; } return s; }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0., 1.); }
`;

const SPHERE_VS = /* glsl */ `
varying vec2 vUv; varying vec3 vObj; varying vec3 vNw; varying vec3 vPw;
void main(){
  vUv = uv; vObj = position;
  vec4 w = modelMatrix * vec4(position, 1.);
  vPw = w.xyz; vNw = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const EARTH_FS = /* glsl */ `
uniform sampler2D uMask; uniform sampler2D uShore; uniform sampler2D uCity; uniform vec3 uSun;
varying vec2 vUv; varying vec3 vObj; varying vec3 vNw; varying vec3 vPw;
${NOISE}
void main(){
  vec4 m = texture2D(uMask, vUv);
  float land = smoothstep(.3, .7, m.r);
  float shore = texture2D(uShore, vUv).r;
  vec3 p = normalize(vObj);
  float alat = abs(asin(p.y));
  float n1 = fbm(p*2.6), n2 = fbm(p*11.), n3 = fbm(p*38.);

  // ocean: deep navy, lighter over the continental shelf
  vec3 ocean = mix(vec3(.004,.022,.065), vec3(.012,.07,.15), smoothstep(.0,.5,shore));
  ocean = mix(ocean, vec3(.03,.2,.28), smoothstep(.55,.98,shore)*.6);
  ocean *= .85 + .3*n1;

  // land: vegetation by latitude, dry patches, deserts, rock, snow
  float tropic = 1. - smoothstep(.12,.42,alat);
  float boreal = smoothstep(.85,1.05,alat) * (1. - smoothstep(1.15,1.25,alat));
  vec3 veg = mix(vec3(.12,.15,.055), vec3(.03,.075,.025), clamp(tropic*.9 + boreal*.75 + (n2-.5)*1.1, 0., 1.));
  vec3 lc = mix(veg, vec3(.27,.22,.13), clamp((n1-.42)*1.7, 0., 1.) * (1. - tropic*.8));
  float arid = smoothstep(.12,.7, m.g + (n2-.5)*.45);
  lc = mix(lc, vec3(.62,.46,.27) * (.8 + .35*n3), arid);
  lc = mix(lc, vec3(.22,.19,.16), smoothstep(.6,.78, n3*.55 + n1*.55) * .55);
  // tundra browns toward the Arctic, real snow only on ice sheets and the far north
  lc = mix(lc, vec3(.24,.22,.17), smoothstep(1.0,1.18, alat) * .7);
  float snow = clamp(max(smoothstep(.25,.85,m.b), smoothstep(1.24,1.36, alat + (n2-.5)*.12)), 0., 1.);
  lc = mix(lc, vec3(.78,.82,.86) * (.92 + .1*n3), snow);
  vec3 albedo = mix(ocean, lc, land);
  // broken sea ice near the poles (noise-broken, so no hard ring)
  float seaIce = smoothstep(1.3,1.42, alat + (n1-.5)*.25) * smoothstep(.35,.6, n2 + (alat-1.3));
  albedo = mix(albedo, vec3(.7,.77,.84), clamp(seaIce,0.,1.) * (1. - land));

  // light
  vec3 N = normalize(vNw), L = normalize(uSun), V = normalize(cameraPosition - vPw);
  float ndl = dot(N, L);
  float day = smoothstep(-.1, .22, ndl);
  vec3 col = albedo * (.015 + 1.35*max(ndl, 0.)) * (.9 + .2*n3*land);
  float term = clamp(1. - abs(ndl - .02)*5., 0., 1.);
  col *= mix(vec3(1.), vec3(1.25,.82,.6), term*.7);
  vec3 H = normalize(L + V);
  float nh = max(dot(N, H), 0.);
  // soft sun glint on water (ripples break it up)
  float glint = pow(nh, 260.)*.22 + pow(nh, 30.)*.025;
  col += vec3(1.,.88,.72) * glint * (1. - land) * day * (.25 + 1.6*n3*n3);

  // city lights on the night side: fine specks clustered where people live
  float city = texture2D(uCity, vUv).r;
  float speck = smoothstep(.7,.95, noise(p*520.)) * (.5 + .5*smoothstep(.45,.8, noise(p*140.)));
  float night = 1. - smoothstep(-.18, .05, ndl);
  col += vec3(1.,.7,.36) * land * smoothstep(.08,.6,city) * speck * night * 1.1;

  // thin blue atmospheric haze toward the limb
  float fres = pow(1. - max(dot(N, V), 0.), 3.2);
  col = mix(col, vec3(.32,.56,1.) * (.18 + .9*max(ndl, 0.)), fres * .5 * smoothstep(-.35,.35,ndl));
  gl_FragColor = vec4(pow(aces(col*1.15), vec3(1./2.2)), 1.);
}`;

const CLOUD_FS = /* glsl */ `
uniform vec3 uSun; uniform float uTime;
varying vec2 vUv; varying vec3 vObj; varying vec3 vNw; varying vec3 vPw;
${NOISE}
void main(){
  vec3 p = normalize(vObj);
  vec3 q = p*3.2 + vec3(uTime*.004, 0., uTime*.002);
  float c = fbm(q + 1.6*vec3(fbm(p*1.6 + 4.1), fbm(p*1.6 + 7.3), 0.));
  float alat = abs(asin(p.y));
  float band = .6 + .4*(1. - smoothstep(.22,.42,alat)*(1. - smoothstep(.62,.95,alat)));
  c = smoothstep(.48, .78, c * (.75 + .3*band)) * band;
  c *= .55 + .45*fbm(p*22.);
  vec3 N = normalize(vNw), L = normalize(uSun);
  float ndl = dot(N, L);
  float lit = smoothstep(-.12, .3, ndl);
  vec3 col = vec3(1.) * (.03 + 1.1*max(ndl, 0.));
  col *= mix(vec3(1.), vec3(1.2,.8,.6), clamp(1. - abs(ndl)*5., 0., 1.)*.7);
  gl_FragColor = vec4(pow(aces(col), vec3(1./2.2)), c * (.25 + .7*lit));
}`;

const ATMO_FS = /* glsl */ `
uniform vec3 uSun;
varying vec2 vUv; varying vec3 vObj; varying vec3 vNw; varying vec3 vPw;
void main(){
  vec3 N = normalize(vNw), V = normalize(cameraPosition - vPw);
  // back faces of a 1.09 shell: |N·V| runs 0 at the outer edge → ~.4 at Earth's limb
  float glow = pow(smoothstep(0., .4, abs(dot(N, V))), 3.2) * .75;
  float lit = smoothstep(-.35, .5, dot(N, normalize(uSun)));
  vec3 col = mix(vec3(.25,.5,1.), vec3(.55,.78,1.), lit);
  gl_FragColor = vec4(col, glow * (.08 + .92*lit));
}`;

const ARC_VS = /* glsl */ `
varying float vU;
void main(){ vU = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const ARC_FS = /* glsl */ `
uniform float uTime; uniform float uDraw; uniform float uBright; uniform float uOff;
varying float vU;
void main(){
  if (vU > uDraw) discard;
  float head = fract(uTime*.28 + uOff);
  float d = vU - head;
  float pulse = exp(-d*d*900.) + .5*smoothstep(-.12, 0., d)*step(d, 0.);
  float ends = smoothstep(0., .04, vU) * smoothstep(1., .96, vU);
  float a = (mix(.12, .42, uBright) + pulse*uBright*1.4) * ends;
  vec3 col = mix(vec3(.4,.68,1.), vec3(.85,.95,1.), pulse);
  gl_FragColor = vec4(col * a, a);
}`;

// ---------- scene ----------
export async function createEarth(host: HTMLElement): Promise<EarthApi> {
  const worldMod: any = await import("world-atlas/land-50m.json");
  const world = worldMod.default ?? worldMod;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y";
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
  camera.position.set(0, 0, 4.4);
  const sun = new THREE.Vector3(-0.75, 0.32, 0.62).normalize();

  const { mask, shore, city } = buildTextures(world);
  mask.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const earth = new THREE.Group();
  scene.add(earth);
  const sphere = new THREE.SphereGeometry(1, 160, 160);
  const earthMat = new THREE.ShaderMaterial({
    uniforms: { uMask: { value: mask }, uShore: { value: shore }, uCity: { value: city }, uSun: { value: sun } },
    vertexShader: SPHERE_VS, fragmentShader: EARTH_FS,
  });
  earth.add(new THREE.Mesh(sphere, earthMat));

  const cloudMat = new THREE.ShaderMaterial({
    uniforms: { uSun: { value: sun }, uTime: { value: 0 } },
    vertexShader: SPHERE_VS, fragmentShader: CLOUD_FS, transparent: true, depthWrite: false,
  });
  const clouds = new THREE.Mesh(new THREE.SphereGeometry(1.008, 128, 128), cloudMat);
  earth.add(clouds);

  const atmoMat = new THREE.ShaderMaterial({
    uniforms: { uSun: { value: sun } },
    vertexShader: SPHERE_VS, fragmentShader: ATMO_FS,
    transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
  });
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(1.09, 96, 96), atmoMat);
  scene.add(atmo);

  // stars
  const starGeo = new THREE.BufferGeometry();
  const SN = 5000, sp = new Float32Array(SN * 3), sc = new Float32Array(SN * 3), ss = new Float32Array(SN);
  for (let i = 0; i < SN; i++) {
    const u = Math.random() * 2 - 1, t = Math.random() * Math.PI * 2, r = Math.sqrt(1 - u * u);
    sp.set([r * Math.cos(t) * 80, u * 80, r * Math.sin(t) * 80], i * 3);
    const warm = Math.random();
    sc.set(warm < 0.15 ? [1, 0.85, 0.7] : warm > 0.85 ? [0.75, 0.85, 1] : [1, 1, 1], i * 3);
    ss[i] = Math.pow(Math.random(), 6) * 3 + 0.6;
  }
  starGeo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  starGeo.setAttribute("color", new THREE.BufferAttribute(sc, 3));
  starGeo.setAttribute("size", new THREE.BufferAttribute(ss, 1));
  const starMat = new THREE.ShaderMaterial({
    uniforms: { uPx: { value: renderer.getPixelRatio() }, uTime: { value: 0 } },
    vertexShader: `attribute vec3 color; attribute float size; uniform float uPx; uniform float uTime; varying vec3 vC; varying float vA;
      void main(){ vC = color; vA = .55 + .45*sin(uTime*1.3 + position.x*12.3 + position.y*7.1);
        gl_PointSize = size * uPx; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard;
        gl_FragColor = vec4(vC, smoothstep(.5, 0., d) * vA); }`,
    transparent: true, depthWrite: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // ---- view state ----
  const view = { rx: 0, ry: 0, z: 4.4, shift: 0, lift: 0 };
  const target = { rx: 0, ry: 0, z: 4.4, shift: 0, lift: 0 };
  let introT = 1;
  let dragging = false, lastDrag = -1e9, vel = 0, focusLock = false;

  const anglesFor = (lat: number, lon: number) => ({ rx: clamp(lat * D2R, -0.75, 0.75), ry: -Math.PI / 2 - lon * D2R });
  const nearest = (from: number, to: number) => to + Math.round((from - to) / (Math.PI * 2)) * Math.PI * 2;

  const focus: EarthApi["focus"] = (lat, lon, opts = {}) => {
    const a = anglesFor(lat, lon);
    target.rx = a.rx;
    target.ry = nearest(view.ry, a.ry);
    target.z = opts.zoom ?? 4.4;
    target.shift = opts.shift ?? 0;
    target.lift = opts.lift ?? 0;
    focusLock = (opts.zoom ?? 4.4) < 4;
    vel = 0;
    if (opts.instant) Object.assign(view, target);
  };

  // ---- arcs ----
  let arcs: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial; born: number }[] = [];
  const arcMatBase = { vertexShader: ARC_VS, fragmentShader: ARC_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  const setArcs = (specs: ArcSpec[]) => {
    for (const a of arcs) { earth.remove(a.mesh); a.mesh.geometry.dispose(); a.mat.dispose(); }
    arcs = specs.map((s, i) => {
      const a = llToVec(s.from[0], s.from[1], 1.004), b = llToVec(s.to[0], s.to[1], 1.004);
      const ang = a.angleTo(b);
      const mid = a.clone().add(b).normalize().multiplyScalar(1 + ang * 0.28);
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const geo = new THREE.TubeGeometry(curve, 96, s.bright ? 0.0042 : 0.0028, 8, false);
      const mat = new THREE.ShaderMaterial({
        ...arcMatBase,
        uniforms: { uTime: { value: 0 }, uDraw: { value: 0 }, uBright: { value: s.bright ? 1 : 0 }, uOff: { value: i * 0.37 } },
      });
      const mesh = new THREE.Mesh(geo, mat);
      earth.add(mesh);
      return { mesh, mat, born: clock.elapsedTime + i * 0.18 };
    });
  };

  // ---- drag to rotate ----
  const el = renderer.domElement;
  let px = 0, py = 0;
  const down = (e: PointerEvent) => { dragging = true; px = e.clientX; py = e.clientY; vel = 0; el.setPointerCapture(e.pointerId); el.style.cursor = "grabbing"; };
  const move = (e: PointerEvent) => {
    if (!dragging) return;
    const k = 0.0042 * (view.z / 4.4);
    const dx = e.clientX - px, dy = e.clientY - py;
    px = e.clientX; py = e.clientY;
    target.ry += dx * k; target.rx = clamp(target.rx + dy * k, -1.1, 1.1);
    vel = dx * k * 60; lastDrag = clock.elapsedTime;
  };
  const up = (e: PointerEvent) => { dragging = false; el.style.cursor = "grab"; try { el.releasePointerCapture(e.pointerId); } catch {} };
  el.style.cursor = "grab";
  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);

  const resize = () => {
    const w = host.clientWidth || 1, h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clock = {
    elapsedTime: 0, last: performance.now(),
    getDelta() { const now = performance.now(), d = (now - this.last) / 1000; this.last = now; this.elapsedTime += Math.min(d, 0.05); return d; },
  };
  const frameCbs: (() => void)[] = [];
  let running = false, raf = 0;
  const tmp = new THREE.Vector3(), tmpN = new THREE.Vector3(), camDir = new THREE.Vector3();

  const project = (lat: number, lon: number, alt = 1.01): Projected => {
    tmp.copy(llToVec(lat, lon, alt));
    earth.localToWorld(tmp);
    tmpN.copy(tmp).sub(earth.position).normalize();
    camDir.copy(camera.position).sub(tmp).normalize();
    const front = tmpN.dot(camDir);
    tmp.project(camera);
    return { x: (tmp.x * 0.5 + 0.5) * host.clientWidth, y: (-tmp.y * 0.5 + 0.5) * host.clientHeight, front };
  };

  const tick = () => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    // idle drift + throw inertia
    if (!dragging) {
      if (Math.abs(vel) > 0.0001) { target.ry += vel * dt; vel *= Math.exp(-dt * 3.2); }
      if (!focusLock && !reduce && t - lastDrag > 2.5) target.ry += dt * 0.035;
    }
    if (introT < 1) introT = Math.min(1, introT + dt / 2.4);
    const ie = 1 - Math.pow(1 - introT, 4);
    const k = dragging ? 14 : 2.6;
    view.rx = damp(view.rx, target.rx, k, dt);
    view.ry = damp(view.ry, target.ry, k, dt);
    view.z = damp(view.z, target.z, 2.2, dt);
    view.shift = damp(view.shift, target.shift, 2.6, dt);
    view.lift = damp(view.lift, target.lift, 2.6, dt);
    earth.rotation.set(view.rx, view.ry - (1 - ie) * 2.2, 0);
    earth.scale.setScalar(0.25 + 0.75 * ie);
    camera.position.z = view.z + (1 - ie) * 9;
    earth.position.x = view.shift * (view.z / 4.4);
    earth.position.y = view.lift * (view.z / 4.4);
    atmo.position.copy(earth.position);
    atmo.scale.copy(earth.scale);
    clouds.rotation.y = t * 0.006;
    cloudMat.uniforms.uTime.value = t;
    starMat.uniforms.uTime.value = t;
    for (const a of arcs) {
      a.mat.uniforms.uTime.value = t;
      a.mat.uniforms.uDraw.value = clamp((t - a.born) / 1.4, 0, 1);
    }
    renderer.render(scene, camera);
    for (const cb of frameCbs) cb();
  };

  const setRunning = (on: boolean) => {
    if (on === running) return;
    running = on;
    if (on) { clock.getDelta(); raf = requestAnimationFrame(tick); } else cancelAnimationFrame(raf);
  };

  // one frame of the bare globe, without stars; the next tick restores position and rotation
  const snapshot: EarthApi["snapshot"] = (lat, lon, size = 768) => {
    const a = anglesFor(lat, lon);
    const ratio = renderer.getPixelRatio();
    stars.visible = false;
    renderer.setPixelRatio(1);
    renderer.setSize(size, size, false);
    camera.aspect = 1;
    camera.position.z = 3.9;
    camera.updateProjectionMatrix();
    earth.rotation.set(a.rx, a.ry, 0);
    earth.position.set(0, 0, 0);
    earth.scale.setScalar(1);
    atmo.position.set(0, 0, 0);
    atmo.scale.setScalar(1);
    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL("image/png");
    stars.visible = true;
    renderer.setPixelRatio(ratio);
    camera.position.z = view.z;
    resize();
    return url;
  };

  return {
    focus, setArcs, project, setRunning, snapshot,
    // fly in from the middle of the screen (where the calendar's little Earth was), then glide aside
    intro: () => { introT = reduce ? 1 : 0; if (!reduce) view.shift = view.lift = 0; },
    onFrame: (cb) => { frameCbs.push(cb); },
    dispose: () => {
      setRunning(false);
      ro.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      setArcs([]);
      scene.traverse((o: any) => { o.geometry?.dispose?.(); o.material?.dispose?.(); });
      mask.dispose(); shore.dispose(); city.dispose();
      renderer.dispose();
      el.remove();
    },
  };
}
