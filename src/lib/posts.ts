import { ObjectId } from "mongodb";

import { getDb } from "@/lib/db";

export type PostDocument = {
  _id?: ObjectId;
  title: string;
  content: string;
  excerpt: string;
  tags: string[];
  coverImage?: string;
  authorId: ObjectId;
  authorName: string;
  createdAt: Date;
  updatedAt: Date;
  likes: number;
};

type LikeDocument = {
  postId: ObjectId;
  userId: ObjectId;
  createdAt: Date;
};

export type PostSummary = {
  id: string;
  title: string;
  excerpt: string;
  tags: string[];
  coverImage?: string;
  authorName: string;
  createdAt: Date;
  updatedAt: Date;
  likes: number;
};

export type PostDetail = PostSummary & {
  content: string;
  authorId: string;
};

export type TagSummary = {
  tag: string;
  count: number;
};

export async function getPostsCollection() {
  const db = await getDb();
  const collection = db.collection<PostDocument>("posts");

  await Promise.all([
    collection.createIndex({ title: "text", content: "text" }, { name: "posts_text_search" }),
    collection.createIndex({ tags: 1 }, { name: "posts_tags_idx" }),
  ]);

  return collection;
}

export async function listRecentPosts(limit = 20): Promise<PostSummary[]> {
  const posts = await getPostsCollection();
  const data = await posts
    .find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();

  return data.map(mapPostSummary);
}

export async function findPosts({
  limit = 20,
  tag,
  search,
}: {
  limit?: number;
  tag?: string | null;
  search?: string | null;
}): Promise<PostSummary[]> {
  const posts = await getPostsCollection();
  const filter: Record<string, unknown> = {};

  if (tag) {
    filter.tags = tag;
  }

  const searchTerm = search?.trim();

  if (!searchTerm) {
    const data = await posts
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();

    return data.map(mapPostSummary);
  }

  const sanitized = escapeRegex(searchTerm);
  const regex = new RegExp(sanitized, "i");

  if (searchTerm.length > 2) {
    const textResults = await posts
      .find({
        ...filter,
        $text: { $search: searchTerm },
      }, {
        projection: { score: { $meta: "textScore" } },
      })
      .sort({ score: { $meta: "textScore" } })
      .limit(limit)
      .toArray();

    if (textResults.length > 0) {
      return textResults.map(mapPostSummary);
    }
  }

  const fallback = await posts
    .find({
      ...filter,
      $or: [
        { title: regex },
        { excerpt: regex },
        { tags: { $regex: regex } },
      ],
    })
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();

  return fallback.map(mapPostSummary);
}

export async function listTrendingPosts(limit = 5): Promise<PostSummary[]> {
  const posts = await getPostsCollection();
  const data = await posts
    .find()
    .sort({ likes: -1, createdAt: -1 })
    .limit(limit)
    .toArray();

  return data.map(mapPostSummary);
}

export async function listPopularTags(limit = 12): Promise<TagSummary[]> {
  const posts = await getPostsCollection();
  const data = await posts
    .aggregate<{ _id: string; count: number }>([
      { $unwind: { path: "$tags", preserveNullAndEmptyArrays: false } },
      { $group: { _id: "$tags", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: limit },
    ])
    .toArray();

  return data.map((item) => ({
    tag: item._id,
    count: item.count,
  }));
}

export async function listPostsByAuthor(authorId: string): Promise<PostSummary[]> {
  const posts = await getPostsCollection();
  const data = await posts
    .find({ authorId: new ObjectId(authorId) })
    .sort({ createdAt: -1 })
    .toArray();

  return data.map(mapPostSummary);
}

export async function getPostById(id: string): Promise<PostDetail | null> {
  const posts = await getPostsCollection();
  const document = await posts.findOne({ _id: new ObjectId(id) });
  return document ? mapPostDetail(document) : null;
}

export async function createPost({
  title,
  content,
  tags,
  coverImage,
  authorId,
  authorName,
}: {
  title: string;
  content: string;
  tags: string[];
  coverImage?: string;
  authorId: string;
  authorName: string;
}) {
  const posts = await getPostsCollection();
  const now = new Date();
  const excerpt = content.replace(/<[^>]+>/g, "").slice(0, 180).concat(content.length > 180 ? "…" : "");

  const result = await posts.insertOne({
    title,
    content,
    excerpt,
    tags,
    coverImage,
    authorId: new ObjectId(authorId),
    authorName,
    createdAt: now,
    updatedAt: now,
    likes: 0,
  });

  return result.insertedId;
}

export async function toggleLike(postId: string, userId: string) {
  const posts = await getPostsCollection();
  const likes = await getDb().then((db) => db.collection<LikeDocument>("post_likes"));
  const likeFilter = { postId: new ObjectId(postId), userId: new ObjectId(userId) };
  const existing = await likes.findOne(likeFilter);

  if (existing) {
    await likes.deleteOne({ _id: existing._id });
    // Avoid negative like counts by checking the current value first
    const current = await posts.findOne({ _id: new ObjectId(postId) });
    if ((current?.likes ?? 0) > 0) {
      await posts.updateOne({ _id: new ObjectId(postId) }, { $inc: { likes: -1 } });
    }
    const updated = await posts.findOne({ _id: new ObjectId(postId) });
    return { liked: false, likes: updated?.likes ?? 0 };
  }

  await likes.insertOne({
    ...likeFilter,
    createdAt: new Date(),
  });
  await posts.updateOne({ _id: new ObjectId(postId) }, { $inc: { likes: 1 } });
  const updated = await posts.findOne({ _id: new ObjectId(postId) });
  return { liked: true, likes: updated?.likes ?? 0 };
}

export async function hasUserLiked(postId: string, userId: string) {
  const likes = await getDb().then((db) => db.collection<LikeDocument>("post_likes"));
  const result = await likes.findOne({
    postId: new ObjectId(postId),
    userId: new ObjectId(userId),
  });
  return Boolean(result);
}

function mapPostSummary(document: PostDocument): PostSummary {
  return {
    id: document._id!.toHexString(),
    title: document.title,
    excerpt: document.excerpt,
    tags: document.tags,
    coverImage: document.coverImage,
    authorName: document.authorName,
    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
    likes: document.likes,
  };
}

function mapPostDetail(document: PostDocument): PostDetail {
  return {
    ...mapPostSummary(document),
    content: document.content,
    authorId: document.authorId.toHexString(),
  };
}

function escapeRegex(input: string) {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

