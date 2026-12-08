"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";

// Regions Ccentrik serves: marker position per region (India is the hub for arcs).
const SERVED = [
  { name: "India", lat: 22, lon: 79, hub: true },
  { name: "USA", lat: 39, lon: -98 },
  { name: "Europe", lat: 50, lon: 10 },
  { name: "MENA", lat: 26, lon: 40 },
];

// Country names exactly as they appear in world-atlas countries-110m.
const HIGHLIGHTED = new Set<string>([
  // India + USA
  "India", "United States of America",
  // Europe
  "Albania", "Austria", "Belarus", "Belgium", "Bosnia and Herz.", "Bulgaria", "Croatia", "Cyprus", "Czechia",
  "Denmark", "Estonia", "Finland", "France", "Germany", "Greece", "Hungary", "Iceland", "Ireland", "Italy",
  "Kosovo", "Latvia", "Lithuania", "Luxembourg", "Moldova", "Montenegro", "Netherlands", "North Macedonia",
  "Macedonia", "Norway", "Poland", "Portugal", "Romania", "Serbia", "Slovakia", "Slovenia", "Spain", "Sweden",
  "Switzerland", "Ukraine", "United Kingdom", "Russia", "Turkey",
  // MENA
  "Algeria", "Bahrain", "Djibouti", "Egypt", "Iran", "Iraq", "Israel", "Jordan", "Kuwait", "Lebanon", "Libya",
  "Morocco", "Oman", "Palestine", "Qatar", "Saudi Arabia", "Syria", "Tunisia", "United Arab Emirates", "Yemen",
  "W. Sahara",
]);

// TODO: replace with Ccentrik's real figures before launch (same as the About page stats).
const STATS = [
  { to: 50, suffix: "+", label: "Successful SAP\nimplementations", tone: "lav", pos: [-1.02, -0.5] },
  { to: 6, suffix: "+", label: "Years implementing\nSAP", tone: "lime", pos: [-0.78, 0.2] },
  { to: SERVED.length, suffix: "+", label: "Regions we\nserve globally", tone: "lime", pos: [1.02, -0.5] },
  { to: 95, suffix: "%", label: "Implementation\nsuccess rate", tone: "lav", pos: [0.78, 0.2] },
] as const;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function GlobeReach() {
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const globeBox = useRef<HTMLDivElement>(null);
  const canvasHost = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const circles = useRef<(HTMLDivElement | null)[]>([]);
  const nums = useRef<(HTMLSpanElement | null)[]>([]);
  const tags = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let disposed = false;
    let raf = 0;
    let cleanup = () => {};

    let progress = reduce ? 0.5 : 0;
    const readProgress = () => {
      const w = wrap.current;
      if (!w || reduce) return;
      const r = w.getBoundingClientRect();
      // start as soon as the section enters the screen, so the globe is already there when it pins.
      // Fixed scale (not tied to section height).
      progress = clamp((-r.top + window.innerHeight * 0.95) / (window.innerHeight * 2.95));
    };

    const layout = () => {
      const st = stage.current, gb = globeBox.current;
      if (!st || !gb) return { S: 400, W: 1000, H: 700, top: 300 };
      const W = st.clientWidth, H = st.clientHeight;
      const top = (copy.current?.offsetHeight ?? 220) + 8; // everything below the heading block
      const S = Math.max(200, Math.min(H - top - 16, W * 0.9, 800));
      gb.style.width = gb.style.height = `${S}px`;
      gb.style.marginLeft = `${-S / 2}px`;
      return { S, W, H, top };
    };

    let shown = 0; // progress being drawn; glides towards the real one

    const applyScroll = () => {
      const { S, W, H, top } = layout();
      const p = shown;
      const enter = ease(clamp(p / 0.3));           // globe rises out
      const pop = ease(clamp((p - 0.18) / 0.22));   // circles fly out of the globe
      const exit = 0; // no collapse when scrolling down: stays expanded; scrolling back up reverses `pop`/`enter`
      void easeIO;
      const out = pop * (1 - exit);                 // 0 = inside globe, 1 = at rest position

      const gb = globeBox.current;
      if (gb) {
        const sc = 0.35 + 0.65 * enter + 0.05 * exit;
        gb.style.opacity = String(clamp(enter * 1.4));
        gb.style.transform = `translate3d(0, ${(1 - enter) * 38}vh, 0) scale(${sc})`;
      }
      if (copy.current) {
        const a = clamp(enter * 1.2) * (1 - clamp((exit - 0.2) / 0.6));
        copy.current.style.opacity = String(a);
        copy.current.style.transform = `translate3d(0, ${(1 - enter) * -24 - exit * 30}px, 0)`;
      }
      const size = clamp(S * 0.42, 120, 230);
      const cx = W / 2;
      const cy = H - S / 2 - 12;
      STATS.forEach((s, i) => {
        const el = circles.current[i];
        if (!el) return;
        const lim = W / 2 - size / 2 - 6;
        const px = Math.max(-lim, Math.min(lim, s.pos[0] * S * 1.2));
        const py = Math.max(top + size / 2 - cy, s.pos[1] * S * 0.55);
        const x = cx + px * out - size / 2;
        const y = cy + py * out - size / 2;
        el.style.width = el.style.height = `${size}px`;
        el.style.opacity = String(clamp(out * 1.6));
        el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${0.15 + 0.85 * out})`;
        const n = nums.current[i];
        if (n) n.textContent = String(Math.round(s.to * ease(clamp((p - 0.3) / 0.2)))) + s.suffix;
      });
      if (tags.current) tags.current.style.opacity = String(clamp((p - 0.35) / 0.15) * (1 - exit));
    };

    // ----- three.js globe -----
    (async () => {
      const host = canvasHost.current;
      if (!host) return;
      const [THREE, topo, worldMod] = await Promise.all([
        import("three"),
        import("topojson-client"),
        import("world-atlas/countries-110m.json"),
      ]);
      if (disposed) return;
      const world: any = (worldMod as any).default ?? worldMod;
      const countries: any = topo.feature(world, world.objects.countries);

      // equirect masks: all land + served countries
      const MW = 2048, MH = 1024;
      const mk = () => { const c = document.createElement("canvas"); c.width = MW; c.height = MH; return c; };
      const landC = mk(), servC = mk();
      const lctx = landC.getContext("2d", { willReadFrequently: true })!;
      const sctx = servC.getContext("2d", { willReadFrequently: true })!;
      const servedNames = HIGHLIGHTED;
      const trace = (ctx: CanvasRenderingContext2D, geom: any) => {
        const polys = geom.type === "Polygon" ? [geom.coordinates] : geom.type === "MultiPolygon" ? geom.coordinates : [];
        for (const poly of polys) {
          ctx.beginPath();
          for (const ring of poly) {
            ring.forEach(([lo, la]: number[], i: number) => {
              const x = ((lo + 180) / 360) * MW, y = ((90 - la) / 180) * MH;
              i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
            });
            ctx.closePath();
          }
          ctx.fill("evenodd");
        }
      };
      lctx.fillStyle = sctx.fillStyle = "#fff";
      for (const f of countries.features) {
        trace(lctx, f.geometry);
        if (servedNames.has(f.properties.name)) trace(sctx, f.geometry);
      }
      const land = lctx.getImageData(0, 0, MW, MH).data;
      const serv = sctx.getImageData(0, 0, MW, MH).data;

      // dots on a fibonacci sphere
      const N = 46000, golden = Math.PI * (3 - Math.sqrt(5));
      const pos: number[] = [], col: number[] = [], isServed: number[] = [];
      const base = new THREE.Color("#c9d2e3"), lime = new THREE.Color("#2f8cff");
      for (let i = 0; i < N; i++) {
        const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i;
        const x = Math.cos(th) * r, z = Math.sin(th) * r;
        const lat = Math.asin(y), lon = Math.atan2(x, z); // lon 0 faces +z
        const u = Math.floor(((lon / Math.PI + 1) / 2) * MW) % MW;
        const v = Math.min(MH - 1, Math.floor((0.5 - lat / Math.PI) * MH));
        const idx = (v * MW + u) * 4;
        if (land[idx] < 128) continue;
        pos.push(x * 1.003, y * 1.003, z * 1.003);
        const s = serv[idx] > 128;
        const c = s ? lime : base;
        col.push(c.r, c.g, c.b);
        isServed.push(s ? 1 : 0);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
      geo.setAttribute("served", new THREE.Float32BufferAttribute(isServed, 1));

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x000000, 0);
      host.appendChild(renderer.domElement);
      renderer.domElement.style.cssText = "width:100%;height:100%;display:block";

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
      camera.position.set(0, 0, 5.2);
      const lightDir = new THREE.Vector3(-0.6, 0.7, 0.9).normalize();

      const globe = new THREE.Group();
      scene.add(globe);

      // dark glossy body
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(1, 96, 96),
        new THREE.ShaderMaterial({
          uniforms: { uLight: { value: lightDir } },
          vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
          fragmentShader: `uniform vec3 uLight; varying vec3 vN; varying vec3 vV;
            void main(){
              float d = max(dot(normalize(vN), uLight), 0.);
              float fres = pow(1. - max(dot(normalize(vN), vV), 0.), 2.5);
              vec3 c = mix(vec3(.015,.02,.035), vec3(.10,.13,.20), d*.9);
              c += vec3(.10,.30,.55) * fres * .55;
              gl_FragColor = vec4(c, 1.);
            }`,
        })
      );
      globe.add(body);

      // lit round dots
      const dotMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uLight: { value: lightDir }, uSize: { value: 2.4 }, uTime: { value: 0 } },
        vertexShader: `attribute vec3 color; attribute float served; uniform float uSize; uniform float uTime; uniform vec3 uLight;
          varying vec3 vC; varying float vL; varying float vS;
          void main(){
            vC = color; vS = served;
            vec3 n = normalize(normalMatrix*position);
            vL = .55 + .6*max(dot(n,uLight),0.);
            vec4 mv = modelViewMatrix*vec4(position,1.);
            float pulse = 1. + served*.22*sin(uTime*2. + position.x*6. + position.y*5.);
            gl_PointSize = uSize * pulse * (5.2 / -mv.z) * (1. + served*.35);
            gl_Position = projectionMatrix*mv;
          }`,
        fragmentShader: `varying vec3 vC; varying float vL; varying float vS;
          void main(){
            vec2 q = gl_PointCoord - .5; float d = length(q);
            if(d > .5) discard;
            float a = smoothstep(.5, .28, d);
            vec3 c = vC * vL;
            if(vS > .5) c += vec3(.05,.22,.5) * (1. - d*2.);
            gl_FragColor = vec4(c, a);
          }`,
      });
      const dots = new THREE.Points(geo, dotMat);
      globe.add(dots);

      // halo (shown on light bg as soft blue rim)
      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(1.16, 64, 64),
        new THREE.ShaderMaterial({
          transparent: true, side: THREE.BackSide, depthWrite: false,
          vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
          fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float f = pow(max(dot(-normalize(vN), vV), 0.), 3.2); gl_FragColor = vec4(.25,.55,1., f*.55); }`,
        })
      );
      scene.add(halo);

      // markers + pulsing rings + arcs from the India hub
      const ll = (lat: number, lon: number, r = 1) => {
        const la = (lat * Math.PI) / 180, lo = (lon * Math.PI) / 180;
        return new THREE.Vector3(Math.cos(la) * Math.sin(lo) * r, Math.sin(la) * r, Math.cos(la) * Math.cos(lo) * r);
      };
      const rings: { m: any; t: number }[] = [];
      const markerGeo = new THREE.SphereGeometry(0.014, 16, 16);
      const markerMat = new THREE.MeshBasicMaterial({ color: 0x9fd0ff });
      const ringGeo = new THREE.RingGeometry(0.018, 0.024, 40);
      SERVED.forEach((s, i) => {
        const p = ll(s.lat, s.lon, 1.01);
        const m = new THREE.Mesh(markerGeo, markerMat);
        m.position.copy(p);
        globe.add(m);
        const rm = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0x3d9bff, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
        rm.position.copy(p);
        rm.lookAt(p.clone().multiplyScalar(2));
        globe.add(rm);
        rings.push({ m: rm, t: i * 0.37 });
      });
      const hub = SERVED[0];
      const arcs: { line: any; n: number; off: number }[] = [];
      SERVED.slice(1).forEach((s, i) => {
        const a = ll(hub.lat, hub.lon), b = ll(s.lat, s.lon);
        const mid = a.clone().add(b).multiplyScalar(0.5);
        const lift = 1 + a.angleTo(b) * 0.42;
        const ctrl = mid.normalize().multiplyScalar(lift);
        const pts = new THREE.QuadraticBezierCurve3(a.multiplyScalar(1.01), ctrl, b.multiplyScalar(1.01)).getPoints(64);
        const g = new THREE.BufferGeometry().setFromPoints(pts);
        const line = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x6db4ff, transparent: true, opacity: 0.85, depthWrite: false }));
        g.setDrawRange(0, 0);
        globe.add(line);
        arcs.push({ line, n: pts.length, off: i * 0.55 });
      });

      // start with India facing the camera, slight axial tilt
      const startRot = -((hub.lon * Math.PI) / 180);
      globe.rotation.x = 0.38;
      globe.rotation.y = startRot;
      let spin = startRot;

      const resize = () => {
        const w = host.clientWidth || 1, h = host.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        dotMat.uniforms.uSize.value = Math.max(1.6, (w / 520) * 2.5);
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(host);

      let visible = true;
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: "100px" });
      io.observe(wrap.current!);

      const clock = new THREE.Clock();
      const loop = () => {
        raf = requestAnimationFrame(loop);
        if (!visible) return;
        const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
        if (!reduce) spin += dt * 0.22;
        globe.rotation.y = spin;
        dotMat.uniforms.uTime.value = t;
        rings.forEach((r) => {
          const k = ((t * 0.55 + r.t) % 1);
          r.m.scale.setScalar(1 + k * 3.2);
          r.m.material.opacity = (1 - k) * 0.9;
        });
        arcs.forEach((a) => {
          const k = ((t * 0.18 + a.off) % 1.6);
          const grow = clamp(k / 0.8), fade = clamp((1.6 - k) / 0.8);
          a.line.geometry.setDrawRange(0, Math.floor(a.n * grow));
          a.line.material.opacity = 0.85 * fade;
        });
        renderer.render(scene, camera);
      };
      loop();

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect(); io.disconnect();
        geo.dispose(); dotMat.dispose(); body.geometry.dispose(); (body.material as any).dispose();
        halo.geometry.dispose(); (halo.material as any).dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
      if (disposed) cleanup();
    })();

    // scroll → progress, eased over a few frames so wheel steps don't look jumpy
    let glide = 0, last = 0;
    const frame = (now: number) => {
      readProgress();
      const dt = last ? Math.min(now - last, 50) : 16;
      last = now;
      shown += (progress - shown) * (1 - Math.exp(-dt / 110));
      if (Math.abs(progress - shown) < 0.001) shown = progress;
      applyScroll();
      if (shown === progress) { glide = 0; last = 0; } else glide = requestAnimationFrame(frame);
    };
    const onScroll = () => { if (!glide) glide = requestAnimationFrame(frame); };
    readProgress(); shown = progress; applyScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      disposed = true;
      cancelAnimationFrame(glide);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cleanup();
    };
  }, []);

  return (
    <div ref={wrap} className="relative" style={{ height: "200vh" }}>
      <div ref={stage} className="sticky top-0 h-screen w-full overflow-hidden">
        <div ref={copy} className="relative z-10 mx-auto max-w-2xl px-5 pt-24 text-center will-change-transform sm:pt-28">
          <h2 className="hero-title text-3xl font-semibold sm:text-5xl">We Have A Global Reach</h2>
          <p className="mx-auto mt-4 max-w-xl [@media(max-height:680px)]:hidden text-sm leading-relaxed text-copy">
            Ccentrik&apos;s SAP implementations and enterprise solutions help organisations across continents streamline operations, decide faster and grow with confidence.
          </p>
          <Link href="/contact-us" className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand/30 transition hover:-translate-y-0.5">
            Know More <span aria-hidden>›</span>
          </Link>
        </div>

        <div ref={globeBox} className="absolute bottom-3 left-1/2 will-change-transform sm:bottom-3">
          <div ref={canvasHost} className="h-full w-full" />
        </div>

        {STATS.map((s, i) => (
          <div key={s.label} ref={(el) => { circles.current[i] = el; }}
            className={`absolute left-0 top-0 z-20 grid place-items-center rounded-full text-center will-change-transform ${s.tone === "lav" ? "bg-[#efeaff]" : "bg-[#e1eeff]"} shadow-[0_18px_50px_rgba(10,27,51,.12)]`}
            style={{ opacity: 0 }}>
            <div className="px-3">
              <span ref={(el) => { nums.current[i] = el; }} className="block text-3xl font-bold tracking-tight text-ink sm:text-4xl">0{s.suffix}</span>
              <span className="mt-1 block whitespace-pre-line text-xs font-semibold leading-tight text-ink sm:text-sm [@media(max-height:680px)]:text-[9px]">{s.label}</span>
            </div>
          </div>
        ))}

        <div ref={tags} className="pointer-events-none absolute inset-x-0 bottom-1 z-10 hidden text-center text-[11px] font-medium tracking-wide text-copy sm:block" style={{ opacity: 0 }}>
          {SERVED.map((s) => s.name).join("  ·  ")}
        </div>
      </div>
    </div>
  );
}
