import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/http";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(128),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Request body must be valid JSON.");
  }
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return errorResponse("Enter a valid email and password.");

  const user = await db.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    return errorResponse("Email or password is incorrect.", 401);
  }
  const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role };
  await createSession(safeUser);
  return NextResponse.json({ user: safeUser });
}
