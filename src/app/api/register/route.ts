import { hash } from "bcryptjs";
import { NextResponse } from "next/server";

import { createUser, getUserByEmail } from "@/lib/users";
import { registerSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const parsed = registerSchema.safeParse(payload);

    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Invalid request";
      return NextResponse.json({ error: message }, { status: 400 });
    }

    const { email, name, password } = parsed.data;
    const existing = await getUserByEmail(email);

    if (existing) {
      return NextResponse.json(
        { error: "A user with that email already exists." },
        { status: 409 },
      );
    }

    const hashedPassword = await hash(password, 12);
    const insertedId = await createUser({ email, name, hashedPassword });

    return NextResponse.json(
      { id: insertedId.toHexString(), message: "Account created successfully." },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to register user", error);
    return NextResponse.json(
      { error: "Unable to create account. Please try again." },
      { status: 500 },
    );
  }
}

