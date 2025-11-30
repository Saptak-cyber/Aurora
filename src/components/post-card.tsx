import Link from "next/link";

import type { PostSummary } from "@/lib/posts";
import { formatDate } from "@/lib/format";

type Props = {
  post: PostSummary;
};

export function PostCard({ post }: Props) {
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white/70 p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg backdrop-blur dark:border-slate-800 dark:bg-slate-900/60">
      <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-wide text-slate-500">
        <time dateTime={post.createdAt.toISOString()}>{formatDate(post.createdAt)}</time>
        <span className="font-semibold text-slate-700 dark:text-slate-300">•</span>
        <span className="text-slate-600 dark:text-slate-300">{post.authorName}</span>
      </div>
      <h2 className="mt-3 text-2xl font-semibold text-slate-900 transition group-hover:text-slate-700 dark:text-white">
        <Link href={`/posts/${post.id}`}>{post.title}</Link>
      </h2>
      <p className="mt-3 line-clamp-3 text-sm text-slate-600 dark:text-slate-300">{post.excerpt}</p>
      {post.tags.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 transition group-hover:bg-slate-900 group-hover:text-white dark:bg-slate-800/80 dark:text-slate-300 dark:group-hover:bg-slate-700"
            >
              #{tag}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-6 flex items-center justify-between text-xs text-slate-500">
        <span className="rounded-full border border-slate-200 px-2.5 py-1 font-medium dark:border-slate-700">
          {post.likes} {post.likes === 1 ? "like" : "likes"}
        </span>
        <Link
          className="text-sm font-semibold text-slate-900 transition hover:text-slate-700 dark:text-slate-200 dark:hover:text-white"
          href={`/posts/${post.id}`}
        >
          Read more →
        </Link>
      </div>
    </article>
  );
}

