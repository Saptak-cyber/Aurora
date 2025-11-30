"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

type Props = {
  postId: string;
};

export function DeletePostButton({ postId }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    startTransition(async () => {
      const response = await fetch(`/api/posts/${postId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        console.error(await response.text());
        return;
      }

      router.refresh();
    });
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isPending}
      className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/10 disabled:opacity-70 dark:border-rose-900/40 dark:text-rose-300 dark:hover:bg-rose-900/30"
    >
      {isPending ? "Deleting..." : "Delete"}
    </button>
  );
}

