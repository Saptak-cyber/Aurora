import Link from "next/link";

export default function PostNotFound() {
  return (
    <div className="mx-auto max-w-lg space-y-4 rounded-3xl border border-slate-200/70 bg-white/70 p-10 text-center shadow-lg dark:border-slate-800 dark:bg-slate-900/60">
      <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Post not found</h1>
      <p className="text-sm text-slate-600 dark:text-slate-300">
        The article you&apos;re looking for might have been removed or it never existed. Explore other community stories instead.
      </p>
      <Link
        className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
        href="/posts"
      >
        Go back to posts
      </Link>
    </div>
  );
}

