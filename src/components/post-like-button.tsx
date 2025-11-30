"use client";

import { useEffect, useState, useTransition } from "react";
import { signIn, useSession } from "next-auth/react";

type Props = {
  postId: string;
  initialLikes: number;
};

export function LikeButton({ postId, initialLikes }: Props) {
  const { status } = useSession();
  const [likes, setLikes] = useState(initialLikes);
  const [liked, setLiked] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status !== "authenticated") {
      setLiked(false);
      return;
    }

    let isActive = true;
    fetch(`/api/posts/${postId}/like`)
      .then((res) => (res.ok ? res.json() : Promise.reject(res)))
      .then((data) => {
        if (isActive && typeof data.liked === "boolean") {
          setLiked(data.liked);
        }
      })
      .catch(() => {
        if (isActive) {
          setError("Failed to load like status.");
        }
      });

    return () => {
      isActive = false;
    };
  }, [postId, status]);

  const handleClick = () => {
    if (status !== "authenticated") {
      signIn();
      return;
    }

    startTransition(async () => {
      setError(null);
      try {
        const response = await fetch(`/api/posts/${postId}/like`, {
          method: "POST",
        });
        if (!response.ok) {
          throw new Error("Request failed");
        }
        const data = await response.json();
        setLiked(Boolean(data.liked));
        if (typeof data.likes === "number") {
          setLikes(data.likes);
        }
      } catch (err) {
        console.error(err);
        setError("Could not update like. Please try again.");
      }
    });
  };

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
          liked
            ? "border-rose-500 bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 dark:border-rose-400 dark:text-rose-300"
            : "border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:border-slate-500"
        } ${isPending ? "opacity-75" : ""}`}
      >
        <span aria-hidden>♥</span>
        {isPending ? "Working..." : liked ? "Liked" : "Like"}
      </button>
      <span className="text-sm text-slate-500 dark:text-slate-400">{likes} {likes === 1 ? "like" : "likes"}</span>
      {error && <span className="text-xs text-rose-500">{error}</span>}
    </div>
  );
}

