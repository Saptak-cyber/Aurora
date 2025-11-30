import { z } from "zod";

export const registerSchema = z
  .object({
    name: z
      .string()
      .min(2, "Name must be at least 2 characters"),
    email: z
      .string()
      .email("Email must be valid")
      .transform((value) => value.toLowerCase()),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters"),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z
      .string()
      .email("Email must be valid"),
    password: z
      .string()
      .min(1, "Password is required"),
  })
  .strict();

export const postSchema = z
  .object({
    title: z
      .string()
      .min(5, "Keep writing, the title is too short")
      .max(120, "Title must be 120 characters or fewer"),
    content: z
      .string()
      .min(40, "Content must be at least 40 characters"),
    tags: z
      .array(z.string().min(1).max(24))
      .max(6, "Use up to 6 tags")
      .default([]),
    coverImage: z
      .string()
      .url("Cover image must be a valid URL")
      .or(z.literal(""))
      .optional()
      .transform((value) => (value ? value : undefined)),
  })
  .strict();

export function parseTags(raw: string): string[] {
  return raw
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 6);
}

export const postEditorSchema = z
  .object({
    title: postSchema.shape.title,
    content: postSchema.shape.content,
    tags: z.string().optional(),
    coverImage: z
      .string()
      .url("Cover image must be a valid URL")
      .or(z.literal(""))
      .optional(),
  })
  .strict();

