import { ObjectId } from "mongodb";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

import { authOptions } from "@/lib/auth-options";
import { getPostsCollection, getPostById } from "@/lib/posts";
import { parseTags, postSchema } from "@/lib/validators";

type Params = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;
  try {
    const post = await getPostById(id);
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    return NextResponse.json({ post });
  } catch (error) {
    console.error("Failed to fetch post", error);
    return NextResponse.json(
      { error: "Unable to fetch post. Please try again." },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "You must be signed in to delete a post." },
      { status: 401 },
    );
  }

  try {
    const postObjectId = new ObjectId(id);
    const posts = await getPostsCollection();
    const existing = await posts.findOne({ _id: postObjectId });

    if (!existing) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    if (existing.authorId.toHexString() !== session.user.id) {
      return NextResponse.json(
        { error: "You do not have permission to delete this post." },
        { status: 403 },
      );
    }

    await posts.deleteOne({ _id: postObjectId });
    revalidatePath("/");
    revalidatePath("/dashboard");

    return NextResponse.json({ message: "Post deleted." }, { status: 200 });
  } catch (error) {
    console.error("Failed to delete post", error);
    return NextResponse.json(
      { error: "Unable to delete post. Please try again." },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request, { params }: Params) {
  const { id } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "You must be signed in to update a post." },
      { status: 401 },
    );
  }

  try {
    const postObjectId = new ObjectId(id);
    const posts = await getPostsCollection();
    const existing = await posts.findOne({ _id: postObjectId });

    if (!existing) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    if (existing.authorId.toHexString() !== session.user.id) {
      return NextResponse.json(
        { error: "You do not have permission to update this post." },
        { status: 403 },
      );
    }

    const payload = await request.json();
    const tagsInput = Array.isArray(payload.tags)
      ? payload.tags
      : typeof payload.tags === "string"
        ? parseTags(payload.tags)
        : [];

    const parsed = postSchema.safeParse({ ...payload, tags: tagsInput });

    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Invalid post data";
      return NextResponse.json({ error: message }, { status: 400 });
    }

    const updatedAt = new Date();
    const excerpt = parsed.data.content
      .replace(/<[^>]+>/g, "")
      .slice(0, 180)
      .concat(parsed.data.content.length > 180 ? "…" : "");

    await posts.updateOne(
      { _id: postObjectId },
      {
        $set: {
          title: parsed.data.title,
          content: parsed.data.content,
          excerpt,
          tags: parsed.data.tags,
          coverImage: parsed.data.coverImage,
          updatedAt,
        },
      },
    );

    revalidatePath("/");
    revalidatePath("/dashboard");
    revalidatePath(`/posts/${id}`);

    return NextResponse.json({ message: "Post updated successfully." }, { status: 200 });
  } catch (error) {
    console.error("Failed to update post", error);
    return NextResponse.json(
      { error: "Unable to update post. Please try again." },
      { status: 500 },
    );
  }
}

