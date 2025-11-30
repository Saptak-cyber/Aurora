import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

import { DashboardPostForm } from "@/components/dashboard-post-form";
import { DeletePostButton } from "@/components/delete-post-button";
import { formatDate } from "@/lib/format";
import { authOptions } from "@/lib/auth-options";
import { listPostsByAuthor } from "@/lib/posts";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  const posts = await listPostsByAuthor(session.user.id);

  return (
    <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr]">
      <section className="space-y-6">
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-widest text-slate-500">Creator Studio</p>
          <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">
            Write something insightful today, {session.user.name ?? "friend"}.
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Draft in Markdown, add optional cover imagery, and publish instantly. Posts go live to the homepage and the explore feed.
          </p>
        </div>
        <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900/60">
          <DashboardPostForm />
        </div>
      </section>

      <aside className="space-y-6">
        <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900/60">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Your recent posts</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Manage drafts and delete outdated entries.</p>
          <div className="mt-4 space-y-4">
            {posts.map((post) => (
              <article
                key={post.id}
                className="rounded-2xl border border-slate-200/70 bg-white/60 p-4 shadow-sm transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/40 dark:hover:border-slate-700"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">{post.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Published {formatDate(post.createdAt)} · {post.likes} {post.likes === 1 ? "like" : "likes"}
                    </p>
                    <div className="flex items-center gap-2 text-xs">
                      <Link
                        className="rounded-lg border border-slate-300 px-2.5 py-1 font-semibold text-slate-600 transition hover:border-slate-400 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:border-slate-500"
                        href={`/dashboard/posts/${post.id}/edit`}
                      >
                        Edit
                      </Link>
                      <DeletePostButton postId={post.id} />
                    </div>
                  </div>
                </div>
              </article>
            ))}

            {posts.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300/70 bg-white/60 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-950/40 dark:text-slate-300">
                Your published posts will appear here. Share your first story to see it in the list.
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

