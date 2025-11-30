import Link from "next/link";
import type { Session } from "next-auth";

import { SearchBar } from "@/components/search-bar";
import { SignOutButton } from "@/components/sign-out-button";

type Props = {
  session: Session | null;
};

export function Navbar({ session }: Props) {
  return (
    <header className="border-b border-slate-200/60 bg-white/70 backdrop-blur dark:border-slate-900/60 dark:bg-slate-950/70">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex flex-1 items-center justify-between gap-4 sm:justify-start">
          <Link href="/" className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Aurora
          </Link>
          <nav className="hidden items-center gap-4 text-sm font-medium text-slate-600 sm:flex dark:text-slate-300">
            <Link className="transition hover:text-slate-900 dark:hover:text-white" href="/">Home</Link>
            <Link className="transition hover:text-slate-900 dark:hover:text-white" href="/dashboard">Dashboard</Link>
            <Link className="transition hover:text-slate-900 dark:hover:text-white" href="/posts">Explore</Link>
          </nav>
        </div>
        <div className="flex flex-1 items-center gap-4 sm:justify-end flex-nowrap">
          <SearchBar />
          {session?.user ? (
            <div className="flex items-center gap-2 flex-nowrap">
              <Link
                className="hidden whitespace-nowrap rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 sm:inline-flex"
                href="/dashboard"
              >
                Write
              </Link>
              <SignOutButton />
            </div>
          ) : (
            <div className="flex items-center gap-2 flex-nowrap">
              <Link
                className="whitespace-nowrap rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:text-slate-900 dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-500"
                href="/login"
              >
                Log in
              </Link>
              <Link
                className="whitespace-nowrap rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
                href="/register"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

