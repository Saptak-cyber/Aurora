"use client";

import { useTransition } from "react";
import { signOut } from "next-auth/react";

type Props = {
  className?: string;
};

export function SignOutButton({ className }: Props) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      className={
        className ??
        "whitespace-nowrap rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-400 hover:text-slate-900 dark:border-slate-700 dark:text-slate-100 dark:hover:border-slate-500"
      }
      onClick={() => startTransition(() => signOut({ callbackUrl: "/" }))}
      disabled={isPending}
    >
      {isPending ? "Signing out..." : "Sign out"}
    </button>
  );
}

