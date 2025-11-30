import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

import { authOptions } from "@/lib/auth-options";
import { createPost, findPosts } from "@/lib/posts";
import { getUserById } from "@/lib/users";
import { parseTags, postSchema } from "@/lib/validators";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get("q");
  const tag = searchParams.get("tag");
  const limit = Number(searchParams.get("limit")) || 20;

  try {
    const posts = await findPosts({ search, tag, limit });
    return NextResponse.json({ posts });
  } catch (error) {
    console.error("Failed to fetch posts", error);
    return NextResponse.json(
      { error: "Unable to load posts at the moment." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "You must be signed in to create a post." },
      { status: 401 },
    );
  }

  try {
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

    const user = await getUserById(session.user.id);
    if (!user) {
      return NextResponse.json(
        { error: "Unable to find your user record." },
        { status: 404 },
      );
    }

    const postId = await createPost({
      title: parsed.data.title,
      content: parsed.data.content,
      tags: parsed.data.tags,
      coverImage: parsed.data.coverImage,
      authorId: session.user.id,
      authorName: user.name,
    });

    revalidatePath("/");
    revalidatePath("/dashboard");

    return NextResponse.json(
      { id: postId.toHexString(), message: "Post published successfully." },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to create post", error);
    // return NextResponse.json(
    //   { error: "Unable to create post. Please try again." },
    //   { status: 500 },
    // );
    const message =
      process.env.NODE_ENV === "development" && error instanceof Error
      ? error.message
      : "Unable to create post. Please try again.";
      return NextResponse.json({ error: message }, { status: 500 });
  }
}
