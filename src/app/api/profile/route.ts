import { UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/http";

const profileSchema = z.object({
  headline: z.string().trim().max(120).optional(),
  bio: z.string().trim().max(3000).optional(),
  location: z.string().trim().max(120).optional(),
  skills: z.array(z.string().trim().min(1).max(40)).max(30).optional(),
});

export async function GET() {
  const user = await getSession();
  if (!user) return errorResponse("Sign in to view your profile.", 401);
  const profile = await db.candidateProfile.findUnique({ where: { userId: user.id } });
  return NextResponse.json({ profile });
}

export async function PATCH(request: Request) {
  const user = await getSession();
  if (!user) return errorResponse("Sign in to update your profile.", 401);
  if (user.role !== UserRole.CANDIDATE) return errorResponse("Candidate accounts only.", 403);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Request body must be valid JSON.");
  }
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) return errorResponse(parsed.error.issues[0]?.message ?? "Invalid profile details.");
  const profile = await db.candidateProfile.upsert({
    where: { userId: user.id },
    create: { userId: user.id, ...parsed.data },
    update: parsed.data,
  });
  return NextResponse.json({ profile });
}
