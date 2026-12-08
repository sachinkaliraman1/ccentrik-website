"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import AayraAvatar, { type AayraState } from "@/components/AayraAvatar";

type Msg = { role: "user" | "assistant"; content: string };
const GREETING: Msg = { role: "assistant", content: "Hi! I'm Aayra, your Ccentrik assistant. Ask me about our SAP services, industries or products." };
const chips = ["Explore RISE with SAP", "Discover SAP BTP", "Talk to our experts"];

export default function HeroAsk() {
  const [text, setText] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([GREETING]);
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [closing, setClosing] = useState(false);
  const [reply, setReply] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const msgsRef = useRef(msgs);
  msgsRef.current = msgs;
  const busyRef = useRef(false);
  const [talking, setTalking] = useState(false);

  // Aayra "speaks" for a moment, scaled to the reply length, whenever a new answer arrives
  useEffect(() => {
    const last = msgs[msgs.length - 1];
    if (msgs.length < 2 || last.role !== "assistant") return;
    setTalking(true);
    const t = setTimeout(() => setTalking(false), Math.min(last.content.length * 40, 6000));
    return () => { clearTimeout(t); setTalking(false); };
  }, [msgs]);

  const mood: AayraState = busy || text.trim() || reply.trim() ? "listening" : talking ? "speaking" : "idle";

  function open() { setClosing(false); setShow(true); }

  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [msgs, busy, show]);

  function close() {
    if (closing) return;
    setClosing(true);
    setTimeout(() => { setShow(false); setClosing(false); }, 450);
  }

  async function ask(q: string, fromWindow = false) {
    q = q.trim();
    if (!q || busyRef.current) return;
    if (!fromWindow) { setText(""); setClosing(false); setShow(true); } else setReply("");
    busyRef.current = true;
    const next = [...msgsRef.current, { role: "user" as const, content: q }];
    setMsgs(next);
    setBusy(true);
    try {
      const r = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const d = await r.json().catch(() => ({}));
      setMsgs([...next, { role: "assistant", content: d.reply ?? d.error ?? `Server error (${r.status}).` }]);
    } catch {
      setMsgs([...next, { role: "assistant", content: "Network error. Please try again." }]);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  const keys = (v: string, set: (s: string) => void, submit: () => void) => ({
    value: v,
    onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => set(e.target.value),
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } },
  });

  return (
    <>
      <button type="button" onClick={open} aria-label="Chat with Aayra"
        className="absolute -top-16 left-1/2 z-10 -translate-x-1/2 rounded-full transition hover:scale-105">
        <AayraAvatar state={mood} className="h-20 w-20 shadow-md ring-4 ring-white" />
        <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-brand px-2.5 py-0.5 text-[11px] font-semibold text-white shadow">Aayra</span>
      </button>
      <div className="ai-card">
      <div className="ai-card-inner relative p-5 pt-12 text-left">
      <textarea aria-label="Ask Aayra about Ccentrik services" rows={2} {...keys(text, setText, () => ask(text))} placeholder="What would you like to solve with SAP?"
        className="w-full resize-none rounded-2xl border-0 bg-mist/80 p-4 text-sm outline-none transition placeholder:text-copy focus:bg-white focus:ring-4 focus:ring-brand/10" />
      <div className="mt-3 flex flex-wrap gap-2">
        {chips.map((c) => (
          <button key={c} type="button" onClick={() => ask(c)} className="rounded-full bg-mist px-3.5 py-1.5 text-xs text-copy transition hover:bg-brand-soft hover:text-brand">{c}</button>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between">
        <span className="text-xs italic text-copy">Outcome is our language</span>
        <button type="button" onClick={() => ask(text)} aria-label="Send" disabled={!text.trim()}
          className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-brand to-sky-500 text-white shadow-[0_6px_18px_-4px_rgba(10,108,216,.6)] transition hover:scale-105 disabled:opacity-50 disabled:shadow-none">→</button>
      </div>
      </div>
      </div>

      {show && createPortal(
        <div style={{ transformOrigin: "50% 60%" }}
          className={`fixed inset-0 z-[100] flex flex-col overflow-hidden bg-white/20 text-left backdrop-blur-2xl backdrop-saturate-150 ${closing ? "chat-burst" : "chat-bloom"}`}>
          <div className="chat-ambient" aria-hidden>
            <div className="chat-aurora" />
            <div className="chat-orb" style={{ left: "10%", width: "9rem", height: "9rem" }} />
            <div className="chat-orb" style={{ left: "45%", width: "12rem", height: "12rem", animationDelay: "6s" }} />
            <div className="chat-orb" style={{ left: "75%", width: "8rem", height: "8rem", animationDelay: "11s" }} />
          </div>
          <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col overflow-hidden p-3 sm:p-6">
            <div className="flex items-center justify-between rounded-t-2xl border border-white/40 bg-white/30 px-5 py-3 text-ink backdrop-blur-xl">
              <span className="text-sm font-semibold">Aayra<span className="block text-xs font-normal text-copy">Ccentrik Assistant</span></span>
              <button type="button" onClick={close} aria-label="Close chat" className="grid h-8 w-8 place-items-center rounded-full bg-white/50 text-xl leading-none hover:bg-white/80">×</button>
            </div>
            <div className="flex justify-center border-x border-white/40 bg-white/10 pt-4">
              {/* sized by viewport height too, so messages keep room on short screens */}
              <AayraAvatar state={mood} className="h-[min(36vh,70vw,18rem)] w-[min(36vh,70vw,18rem)] shadow-xl ring-4 ring-white" />
            </div>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto border-x border-white/40 bg-white/10 p-5 text-sm">
              {msgs.map((m, i) => (
                <div key={i} className={m.role === "user" ? "flex justify-end" : "flex"}>
                  <div className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 shadow-sm backdrop-blur-md ${m.role === "user" ? "border border-white/30 bg-brand/80 text-white" : "border border-white/50 bg-white/60 text-ink"}`}>{m.content}</div>
                </div>
              ))}
              {busy && <div className="flex"><div className="rounded-2xl border border-white/50 bg-white/60 px-4 py-2.5 text-copy">Typing…</div></div>}
              <div ref={end} />
            </div>
            <div className="flex gap-2 rounded-b-2xl border border-white/40 bg-white/30 p-3 backdrop-blur-xl">
              <textarea rows={1} maxLength={500} autoFocus {...keys(reply, setReply, () => ask(reply, true))} placeholder="Type your question…"
                className="flex-1 resize-none rounded-xl border border-white/50 bg-white/60 px-4 py-2.5 text-sm outline-none placeholder:text-copy focus:border-brand" />
              <button type="button" onClick={() => ask(reply, true)} disabled={busy || !reply.trim()}
                className="rounded-xl bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-50">Send</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
