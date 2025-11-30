/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LikeButton } from "@/components/post-like-button";
import { formatDate } from "@/lib/format";
import { getPostById, listTrendingPosts } from "@/lib/posts";
import { MarkdownRenderer } from "@/components/markdown-renderer";

type PageProps = {
  params: Promise<{ id: string }> | { id: string };
};

export default async function PostDetailPage({ params }: PageProps) {
  const { id } = params instanceof Promise ? await params : params;
  const [post, trending] = await Promise.all([getPostById(id), listTrendingPosts(4)]);

  if (!post) {
    notFound();
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[3fr_1fr]">
      <article className="space-y-6">
        <header className="space-y-3">
          <p className="text-sm uppercase tracking-widest text-slate-500">Aurora Blog</p>
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white">{post.title}</h1>
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
            <span className="font-semibold text-slate-700 dark:text-slate-300">{post.authorName}</span>
            <span>•</span>
            <time dateTime={post.createdAt.toISOString()}>{formatDate(post.createdAt)}</time>
            {post.tags.length > 0 && (
              <ul className="flex flex-wrap gap-2 text-xs uppercase tracking-wide">
                {post.tags.map((tag) => (
                  <li key={tag} className="rounded-full bg-slate-100 px-2 py-1 font-medium text-slate-600 dark:bg-slate-800/80 dark:text-slate-300">
                    #{tag}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </header>

        {post.coverImage && (
          <div className="overflow-hidden rounded-3xl border border-slate-200/70 shadow-sm dark:border-slate-800">
            <img alt="Post cover" src={post.coverImage} className="h-64 w-full object-cover" />
          </div>
        )}

        <MarkdownRenderer content={post.content} />

        <div className="flex items-center justify-between rounded-2xl border border-slate-200/70 bg-white/60 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/50">
          <LikeButton postId={post.id} initialLikes={post.likes} />
          <span className="text-xs text-slate-500">Enjoyed this? Share it with your friends.</span>
        </div>
      </article>

      <aside className="space-y-6">
        <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Related reads</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
            {trending
              .filter((item) => item.id !== post.id)
              .map((item) => (
                <li key={item.id} className="border-b border-slate-100 pb-3 last:border-0 dark:border-slate-800">
                  <a className="font-semibold text-slate-900 transition hover:text-slate-700 dark:text-white" href={`/posts/${item.id}`}>
                    {item.title}
                  </a>
                  <p className="text-xs uppercase tracking-wide text-slate-400">{item.authorName}</p>
                </li>
              ))}
            {trending.length <= 1 && <li className="text-xs text-slate-500">More posts will appear as the community grows.</li>}
          </ul>
        </div>
      </aside>
    </div>
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = params instanceof Promise ? await params : params;
  const post = await getPostById(id);

  if (!post) {
    return {
      title: "Post not found | Aurora Blog",
    };
  }

  return {
    title: `${post.title} | Aurora Blog`,
    description: post.excerpt,
  };
}

