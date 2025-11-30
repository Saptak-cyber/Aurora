import Link from "next/link";

import { PostCard } from "@/components/post-card";
import { findPosts, listRecentPosts, listTrendingPosts } from "@/lib/posts";

type SearchParams = {
  q?: string;
  tag?: string;
};

type HomeProps = {
  searchParams?: SearchParams | Promise<SearchParams>;
};

export default async function Home({ searchParams }: HomeProps) {
  const resolvedParams = searchParams instanceof Promise ? await searchParams : searchParams ?? {};

  const [posts, recent, trending] = await Promise.all([
    findPosts({ search: resolvedParams.q ?? null, tag: resolvedParams.tag ?? null, limit: 15 }),
    listRecentPosts(6),
    listTrendingPosts(5),
  ]);

  return (
    <div className="flex w-full flex-1 flex-col gap-12">
      <section className="rounded-3xl px-8 py-12 text-white">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-4">
            <p className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-slate-200">
              Aurora Blog Community
            </p>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              Discover stories from builders, learners, and creators.
            </h1>
            <p className="text-lg text-slate-200">
              Share your learning journey, publish tutorials, and explore what others are building. Aurora is a collaborative space for curious minds powered by Next.js, Tailwind CSS, and MongoDB.
            </p>
            <div className="flex flex-wrap gap-3 text-sm">
              <Link
                className="inline-flex items-center gap-2 rounded-md bg-white px-4 py-2 font-semibold text-slate-900 transition hover:bg-slate-200"
                href="/register"
              >
                Start writing
              </Link>
              <Link
                className="inline-flex items-center gap-2 rounded-md border border-white/40 px-4 py-2 font-semibold text-white transition hover:border-white hover:bg-white/10"
                href="#featured"
              >
                Explore posts
              </Link>
            </div>
          </div>
          <div className="rounded-2xl border border-white/20 bg-white/10 p-6 text-sm text-slate-200 backdrop-blur">
            <h2 className="text-lg font-semibold text-white">What&apos;s trending</h2>
            <ul className="mt-4 space-y-3">
              {trending.map((post) => (
                <li key={post.id} className="space-y-1">
                  <Link className="font-medium text-white/90 transition hover:text-white" href={`/posts/${post.id}`}>
                    {post.title}
                  </Link>
                  <p className="text-xs uppercase tracking-wide text-white/70">{post.authorName}</p>
                </li>
              ))}
              {trending.length === 0 && (
                <li className="text-sm text-white/70">No posts yet. Be the first to publish!</li>
              )}
            </ul>
          </div>
        </div>
      </section>

      <section id="featured" className="grid gap-8 lg:grid-cols-[2fr_1fr] lg:gap-10">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Featured posts</h2>
            <Link className="text-sm font-semibold text-slate-600 transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white" href="/posts">
              View all
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
            {posts.length === 0 && (
              <p className="rounded-2xl border border-dashed border-slate-300/70 bg-white/70 p-10 text-center text-slate-500 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300">
                No posts yet. Use the Dashboard to publish your first story.
              </p>
            )}
          </div>
        </div>

        <aside className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Latest from the community</h3>
          <ul className="space-y-4 text-sm text-slate-600 dark:text-slate-300">
            {recent.map((post) => (
              <li key={post.id} className="rounded-xl border border-slate-200/70 bg-white/70 p-4 transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-slate-700">
                <Link className="font-semibold text-slate-900 transition hover:text-slate-700 dark:text-white" href={`/posts/${post.id}`}>
                  {post.title}
                </Link>
                <p className="text-xs uppercase tracking-wide text-slate-400">{post.authorName}</p>
              </li>
            ))}
            {recent.length === 0 && (
              <li className="rounded-xl border border-dashed border-slate-300/70 p-4 text-slate-500 dark:border-slate-700 dark:text-slate-300">
                We&apos;ll highlight new posts here once the community starts publishing.
              </li>
            )}
          </ul>
        </aside>
      </section>
    </div>
  );
}
