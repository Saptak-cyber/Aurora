import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

import { DashboardPostForm } from "@/components/dashboard-post-form";
import { authOptions } from "@/lib/auth-options";
import { getPostById } from "@/lib/posts";

type PageParams = Promise<{ id: string }> | { id: string };

type PageProps = {
  params: PageParams;
};

export default async function EditPostPage({ params }: PageProps) {
  const { id } = params instanceof Promise ? await params : params;
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  const post = await getPostById(id);
  if (!post || post.authorId !== session.user.id) {
    redirect("/dashboard");
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-widest text-slate-500">Edit post</p>
        <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">Update “{post.title}”</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Make changes to your story. Your readers will see the updated version instantly.
        </p>
      </div>
      <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900/60">
        <DashboardPostForm
          mode="edit"
          initialPost={{
            id: post.id,
            title: post.title,
            content: post.content,
            tags: post.tags,
            coverImage: post.coverImage,
          }}
          submitLabel="Save changes"
        />
      </div>
    </div>
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = params instanceof Promise ? await params : params;
  const post = await getPostById(id);

  if (!post) {
    return { title: "Edit post" };
  }

  return {
    title: `Edit ${post.title} | Aurora Blog`,
  };
}

