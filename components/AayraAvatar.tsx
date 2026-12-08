"use client";
import { useEffect, useState } from "react";

export type AayraState = "idle" | "listening" | "speaking";
const FRAMES = ["idle", "listening", "speaking", "blink"] as const;

/* All frames are stacked and toggled by opacity, so swapping never flickers. Size comes from className. */
export default function AayraAvatar({ state = "idle", className = "" }: { state?: AayraState; className?: string }) {
  const [blink, setBlink] = useState(false);
  const [mouth, setMouth] = useState(false);

  useEffect(() => {
    if (state === "speaking" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let t: ReturnType<typeof setTimeout>;
    const loop = () => {
      t = setTimeout(() => {
        setBlink(true);
        t = setTimeout(() => { setBlink(false); loop(); }, 140);
      }, 2500 + Math.random() * 3000);
    };
    loop();
    return () => { clearTimeout(t); setBlink(false); };
  }, [state]);

  useEffect(() => {
    if (state !== "speaking" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setMouth((m) => !m), 180);
    return () => { clearInterval(t); setMouth(false); };
  }, [state]);

  const frame = blink ? "blink" : state === "speaking" ? (mouth ? "speaking" : "idle") : state;

  return (
    <span className={`relative block overflow-hidden rounded-full bg-gradient-to-b from-sky-100 to-blue-300 ${className}`}>
      {FRAMES.map((f) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={f} src={`/img/aayra/${f}.webp`} alt="" draggable={false}
          className={`absolute inset-0 h-full w-full ${f === frame ? "opacity-100" : "opacity-0"}`} />
      ))}
    </span>
  );
}
