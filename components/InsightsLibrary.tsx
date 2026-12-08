"use client";
import { useState } from "react";
import StoryCard from "./StoryCard";
import { posts } from "@/lib/content";

export default function InsightsLibrary() {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("All stories");
  const topics = ["All stories", ...new Set(posts.map(p => p.tag))];
  const filtered = [...posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).filter(p => (topic === "All stories" || p.tag === topic) && `${p.title} ${p.summary} ${p.tag}`.toLowerCase().includes(query.toLowerCase()));
  return <div>
    <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
      <div role="group" aria-label="Filter stories by topic" className="flex flex-wrap gap-2">{topics.map(t => <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)} className={`rounded-full border px-4 py-2.5 text-sm transition ${topic === t ? "border-brand bg-brand text-white" : "border-ink/15 bg-white hover:border-brand"}`}>{t}</button>)}</div>
      <label className="text-sm font-medium">Search insights<input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a story" className="mt-2 block w-full rounded-xl border border-ink/15 px-4 py-3 sm:w-64" /></label>
    </div>
    <p role="status" className="mb-6 text-sm text-copy">{filtered.length} {filtered.length === 1 ? "story" : "stories"}</p>
    {filtered.length ? <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{filtered.map(p => <StoryCard key={p.slug} post={p} />)}</div> : <div className="rounded-2xl bg-mist p-8"><h2 className="text-xl font-semibold">No stories match your search.</h2><p className="mt-3 text-sm text-copy">Try another phrase or explore all our stories.</p><button type="button" className="button-secondary mt-5" onClick={() => { setQuery(""); setTopic("All stories"); }}>Clear filters</button></div>}
  </div>;
}
