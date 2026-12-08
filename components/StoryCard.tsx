import Link from "next/link";
import { posts } from "@/lib/content";
import Img from "./Img";

export default function StoryCard({ post }: { post: (typeof posts)[number] }) {
  return (
    <Link href={`/insights/${post.slug}`} className="ins-card group">
      <div className="ins-image"><Img src={post.img} alt={post.imageAlt} /></div>
      <div className="ins-content">
        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="font-semibold text-copy">{post.tag}</span>
          <time dateTime={post.publishedAt} className="text-copy">{post.date}</time>
        </div>
        <h3 className="hero-title mt-4 text-xl font-semibold leading-snug">{post.title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-copy">{post.summary}</p>
        <div className="ins-read text-sm font-semibold"><span>Read story</span><span className="ins-read-arrow" aria-hidden="true">↗</span></div>
      </div>
    </Link>
  );
}
