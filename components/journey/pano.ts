// Minimal 360° equirectangular viewer: drag / touch to look, ctrl+wheel / trackpad pinch to zoom, idle auto-rotate,
// tweened camera moves ("dive" into a door) and screen projection for DOM hotspots.
// Directions use image fractions (s across, t down) — see lib/journeyTower.ts.
import * as THREE from "three";
import type { Spot } from "@/lib/journeyTower";

const TAU = Math.PI * 2;
const BASE_FOV = 95;
const MAX_FOV = 115;
const MIN_FOV = 50;
// Keep a useful horizontal view on portrait screens without an extreme fisheye.
const overviewFov = (aspect: number) => Math.min(MAX_FOV, Math.max(BASE_FOV,
  THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(50)) / aspect))));
const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const wrapPi = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

type Tween = { from: number[]; to: number[]; t0: number; ms: number; set: (v: number[]) => void; done: () => void };
export type Projected = { x: number; y: number; on: boolean; side: -1 | 1 };

export class Pano {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(BASE_FOV, 1, 1, 1100);
  private mat = new THREE.MeshBasicMaterial({ side: THREE.FrontSide });
  private cache = new Map<string, Promise<THREE.Texture>>();
  private tweens: Tween[] = [];
  private raf = 0;
  private running = false;
  private yaw = Math.PI; // radians, = TAU * s
  private polar = Math.PI / 2; // radians, = PI * t
  private lastInput = 0;
  private drag: { x: number; y: number; yaw: number; polar: number } | null = null;
  private hover: { x: number; y: number } | null = null; // mouse position over the canvas, -1..1
  private v = new THREE.Vector3();
  private fwd = new THREE.Vector3();
  private ro: ResizeObserver;
  autoRotate = true;
  reading = false;
  locked = false; // ignores input during transitions

  constructor(private canvas: HTMLCanvasElement, private onFrame: (p: Pano) => void) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    const geo = new THREE.SphereGeometry(500, 96, 64);
    geo.scale(-1, 1, 1); // view from inside, unmirrored
    this.scene.add(new THREE.Mesh(geo, this.mat));
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
    this.resize();
    canvas.addEventListener("pointerdown", this.onDown);
    canvas.addEventListener("pointermove", this.onHover);
    canvas.addEventListener("pointerleave", this.onLeave);
    window.addEventListener("pointermove", this.onMove);
    window.addEventListener("pointerup", this.onUp);
    window.addEventListener("pointercancel", this.onUp);
    canvas.addEventListener("wheel", this.onWheel, { passive: false });
  }

  load(url: string) {
    let p = this.cache.get(url);
    if (!p) {
      p = new THREE.TextureLoader().loadAsync(url).then((tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
        return tex;
      });
      p.catch(() => this.cache.delete(url));
      this.cache.set(url, p);
    }
    return p;
  }

  /** Open on a wide overview, with only a subtle settling movement. */
  async show(url: string, view: Spot) {
    const tex = await this.load(url);
    this.tweens = [];
    this.mat.map = tex;
    this.mat.needsUpdate = true;
    this.yaw = TAU * view.s;
    this.polar = Math.PI * view.t;
    const targetFov = overviewFov(this.camera.aspect);
    const fovFrom = Math.min(MAX_FOV, targetFov + 5);
    this.camera.fov = fovFrom;
    this.camera.updateProjectionMatrix();
    this.lastInput = performance.now();
    this.renderer.compile(this.scene, this.camera);
    return this.tween([fovFrom], [targetFov], 700, ([f]) => this.setFov(f));
  }

  /** Turn toward a spot and push in, like walking up to a door. */
  dive(to: Spot, ms = 850) {
    const dy = wrapPi(TAU * to.s - this.yaw);
    return this.tween(
      [this.yaw, this.polar, this.camera.fov],
      [this.yaw + dy, Math.PI * to.t, 55],
      ms,
      ([y, p, f]) => { this.yaw = y; this.polar = p; this.setFov(f); }
    );
  }

  /** Where a spot lands on screen (CSS px). Off-screen spots report which side to point to. */
  project(sp: Spot): Projected {
    const th = TAU * sp.s, ph = Math.PI * sp.t;
    this.v.set(Math.cos(th) * Math.sin(ph), Math.cos(ph), Math.sin(th) * Math.sin(ph));
    const { clientWidth: w, clientHeight: h } = this.canvas;
    const dyaw = wrapPi(th - this.yaw);
    const side = dyaw >= 0 ? 1 : -1;
    const ahead = this.v.dot(this.camera.getWorldDirection(this.fwd)) > 0.15;
    const p = this.v.clone().project(this.camera);
    const on = ahead && Math.abs(p.x) < 1.02 && Math.abs(p.y) < 1.02;
    const vfov = (this.camera.fov * Math.PI) / 180;
    const y = on ? (1 - p.y) * 0.5 * h : Math.min(h * 0.8, Math.max(h * 0.2, h / 2 + ((ph - this.polar) / vfov) * h));
    return { x: on ? (p.x + 1) * 0.5 * w : side > 0 ? w : 0, y, on, side };
  }

  start() {
    if (this.running) return;
    this.running = true;
    const loop = (now: number) => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      this.step(now);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  dispose() {
    this.stop();
    this.ro.disconnect();
    this.canvas.removeEventListener("pointerdown", this.onDown);
    this.canvas.removeEventListener("pointermove", this.onHover);
    this.canvas.removeEventListener("pointerleave", this.onLeave);
    window.removeEventListener("pointermove", this.onMove);
    window.removeEventListener("pointerup", this.onUp);
    window.removeEventListener("pointercancel", this.onUp);
    this.canvas.removeEventListener("wheel", this.onWheel);
    this.cache.forEach((p) => p.then((t) => t.dispose(), () => {}));
    this.mat.dispose();
    this.renderer.dispose();
  }

  private step(now: number) {
    this.tweens = this.tweens.filter((tw) => {
      const k = Math.min(1, (now - tw.t0) / tw.ms), e = ease(k);
      tw.set(tw.from.map((f, i) => f + (tw.to[i] - f) * e));
      if (k >= 1) tw.done();
      return k < 1;
    });
    if (this.autoRotate && !this.reading && !this.drag && !this.locked && !this.tweens.length && now - this.lastInput > 4000) this.yaw += 0.0006;
    // mouse hover looks around: the further from the centre, the faster the turn; the middle is still
    if (this.hover && !this.reading && !this.drag && !this.locked && !this.tweens.length) {
      const { x, y } = this.hover;
      const push = Math.max(0, Math.abs(x) - 0.2) / 0.8;
      this.yaw += Math.sign(x) * push * push * 0.022;
      this.polar += (Math.PI / 2 + y * 0.45 - this.polar) * 0.04;
      this.lastInput = now;
    }
    this.polar = Math.min(Math.PI * 0.86, Math.max(Math.PI * 0.14, this.polar));
    const st = Math.sin(this.polar);
    this.camera.lookAt(Math.cos(this.yaw) * st, Math.cos(this.polar), Math.sin(this.yaw) * st);
    this.renderer.render(this.scene, this.camera);
    this.onFrame(this);
  }

  private tween(from: number[], to: number[], ms: number, set: (v: number[]) => void) {
    return new Promise<void>((done) => this.tweens.push({ from, to, t0: performance.now(), ms, set, done }));
  }

  private setFov(f: number) {
    this.camera.fov = f;
    this.camera.updateProjectionMatrix();
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    const previousOverview = overviewFov(this.camera.aspect);
    this.camera.aspect = w / h;
    this.camera.fov = Math.min(MAX_FOV, Math.max(MIN_FOV,
      this.camera.fov + overviewFov(this.camera.aspect) - previousOverview));
    this.camera.updateProjectionMatrix();
  }

  private onDown = (e: PointerEvent) => {
    if (this.locked || (e.pointerType === "mouse" && e.button !== 0)) return;
    this.drag = { x: e.clientX, y: e.clientY, yaw: this.yaw, polar: this.polar };
    this.lastInput = performance.now();
    this.canvas.style.cursor = "grabbing";
  };

  private onMove = (e: PointerEvent) => {
    if (!this.drag) return;
    const k = ((this.camera.fov * Math.PI) / 180) / this.canvas.clientHeight; // drag follows the finger
    this.yaw = this.drag.yaw - (e.clientX - this.drag.x) * k;
    this.polar = this.drag.polar - (e.clientY - this.drag.y) * k;
    this.lastInput = performance.now();
  };

  private onHover = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = this.canvas.getBoundingClientRect();
    this.hover = { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1 };
  };

  // also fires when the pointer moves onto a door card or button, so they hold still to be clicked
  private onLeave = () => {
    this.hover = null;
  };

  private onUp = () => {
    this.drag = null;
    this.canvas.style.cursor = "";
  };

  private onWheel = (e: WheelEvent) => {
    if (this.locked || !e.ctrlKey) return; // a plain wheel keeps scrolling the page
    e.preventDefault();
    this.setFov(Math.min(MAX_FOV, Math.max(MIN_FOV, this.camera.fov + e.deltaY * 0.04)));
    this.lastInput = performance.now();
  };
}
