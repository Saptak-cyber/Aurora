"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { parseTags, postEditorSchema, postSchema } from "@/lib/validators";

type PostFormValues = z.infer<typeof postEditorSchema>;

type DashboardPostFormProps = {
  mode?: "create" | "edit";
  initialPost?: {
    id: string;
    title: string;
    content: string;
    tags: string[];
    coverImage?: string;
  };
  submitLabel?: string;
  onSuccess?: () => void;
};

export function DashboardPostForm({
  mode = "create",
  initialPost,
  submitLabel,
  onSuccess,
}: DashboardPostFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isEditMode = mode === "edit" && Boolean(initialPost);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PostFormValues>({
    resolver: zodResolver(postEditorSchema),
    defaultValues: {
      title: initialPost?.title ?? "",
      content: initialPost?.content ?? "",
      tags: initialPost?.tags?.join(", ") ?? "",
      coverImage: initialPost?.coverImage ?? "",
    },
  });

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    startTransition(async () => {
      const payload = {
        title: values.title,
        content: values.content,
        coverImage: values.coverImage || undefined,
        tags: parseTags(values.tags ?? ""),
      };

      const validation = postSchema.safeParse(payload);
      if (!validation.success) {
        setServerError(validation.error.issues[0]?.message ?? "Invalid data");
        return;
      }

      try {
        const endpoint = isEditMode ? `/api/posts/${initialPost!.id}` : "/api/posts";
        const method = isEditMode ? "PUT" : "POST";

        const response = await fetch(endpoint, {
          method,
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(validation.data),
        });

        const data = await response.json();
        if (!response.ok) {
          setServerError(data.error ?? "Unable to publish your post.");
          return;
        }

        if (isEditMode) {
          if (onSuccess) {
            onSuccess();
          } else {
            router.push(`/posts/${initialPost!.id}`);
            router.refresh();
          }
        } else {
          reset();
          router.refresh();
        }
      } catch (error) {
        console.error(error);
        setServerError("Something went wrong. Please try again.");
      }
    });
  });

  return (
    <form className="space-y-5" onSubmit={onSubmit}>
      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-200" htmlFor="title">
          Title
        </label>
        <input
          id="title"
          type="text"
          placeholder="Give your story a compelling title"
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-800 shadow-sm transition focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-600"
          {...register("title")}
        />
        {errors.title && <p className="text-xs text-rose-500">{errors.title.message}</p>}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-200" htmlFor="content">
          Content
        </label>
        <textarea
          id="content"
          rows={10}
          placeholder="Write your post in Markdown..."
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 shadow-sm transition focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-600"
          {...register("content")}
        />
        {errors.content && <p className="text-xs text-rose-500">{errors.content.message}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-200" htmlFor="tags">
            Tags
          </label>
          <input
            id="tags"
            type="text"
            placeholder="javascript, nextjs, tailwind"
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-800 shadow-sm transition focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-600"
            {...register("tags")}
          />
          <p className="text-xs text-slate-500 dark:text-slate-400">Separate with commas — up to 6 tags.</p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-200" htmlFor="coverImage">
            Cover image URL
          </label>
          <input
            id="coverImage"
            type="url"
            placeholder="https://images.unsplash.com/..."
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-800 shadow-sm transition focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-600"
            {...register("coverImage")}
          />
          {errors.coverImage && <p className="text-xs text-rose-500">{errors.coverImage.message}</p>}
        </div>
      </div>

      {serverError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-medium text-rose-600 dark:border-rose-900/40 dark:bg-rose-900/20 dark:text-rose-200">
          {serverError}
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
      >
        {isPending
          ? isEditMode
            ? "Saving..."
            : "Publishing..."
          : submitLabel ?? (isEditMode ? "Save changes" : "Publish post")}
      </button>
    </form>
  );
}

