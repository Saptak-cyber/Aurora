import Link from "next/link";

import { PostCard } from "@/components/post-card";
import { findPosts, listPopularTags } from "@/lib/posts";

type SearchParams = {
  q?: string;
  tag?: string;
};

type PageProps = {
  searchParams?: SearchParams | Promise<SearchParams>;
};

export default async function PostsPage({ searchParams }: PageProps) {
  const resolved = searchParams instanceof Promise ? await searchParams : searchParams ?? {};

  const [posts, tags] = await Promise.all([
    findPosts({ search: resolved.q ?? null, tag: resolved.tag ?? null, limit: 24 }),
    listPopularTags(),
  ]);

  return (
    <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
      <section className="space-y-6">
        <header className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-widest text-slate-500">Community Feed</p>
          <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">All posts</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Browse the latest updates from Aurora community members. Use the search bar above or filter by tags.
          </p>
        </header>

        {resolved.tag && (
          <div className="flex items-center gap-2 text-sm">
            <span className="rounded-full bg-slate-900 px-3 py-1 font-semibold text-white dark:bg-slate-200 dark:text-slate-900">
              #{resolved.tag}
            </span>
            <Link className="text-slate-600 underline transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white" href="/posts">
              Clear filter
            </Link>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>

        {posts.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-12 text-center text-slate-500 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300">
            <p className="text-lg font-semibold">We couldn&apos;t find anything.</p>
            <p className="mt-2 text-sm">Try a different keyword or remove your filters.</p>
          </div>
        )}
      </section>

      <aside className="space-y-6">
        <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Trending tags</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">See what the community is writing about.</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {tags.map((tag) => {
              const params = new URLSearchParams();
              if (resolved.q) params.set("q", resolved.q);
              params.set("tag", tag.tag);

              return (
                <li key={tag.tag}>
                  <Link
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-900 hover:text-slate-900 dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-500"
                    href={`/posts?${params.toString()}`}
                  >
                    #{tag.tag}
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                      {tag.count}
                    </span>
                  </Link>
                </li>
              );
            })}
            {tags.length === 0 && <li className="text-sm text-slate-500 dark:text-slate-400">Tags will appear once posts include them.</li>}
          </ul>
        </div>
      </aside>
    </div>
  );
}

