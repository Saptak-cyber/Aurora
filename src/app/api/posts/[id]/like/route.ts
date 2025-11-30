import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

import { authOptions } from "@/lib/auth-options";
import { hasUserLiked, toggleLike } from "@/lib/posts";

type Params = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(_request: Request, { params }: Params) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "You must be signed in to like posts." },
      { status: 401 },
    );
  }

  try {
    const result = await toggleLike(id, session.user.id);
    revalidatePath(`/posts/${id}`);
    revalidatePath("/");
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Failed to toggle like", error);
    return NextResponse.json(
      { error: "Unable to update like. Please try again." },
      { status: 500 },
    );
  }
}

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ liked: false }, { status: 200 });
  }

  try {
    const liked = await hasUserLiked(id, session.user.id);
    return NextResponse.json({ liked }, { status: 200 });
  } catch (error) {
    console.error("Failed to fetch like status", error);
    return NextResponse.json(
      { error: "Unable to fetch like status." },
      { status: 500 },
    );
  }
}

