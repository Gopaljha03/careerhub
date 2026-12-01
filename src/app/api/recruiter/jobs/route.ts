import { UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/http";

export async function GET() {
  const user = await getSession();
  if (!user) return errorResponse("Sign in to view your jobs.", 401);
  if (user.role !== UserRole.RECRUITER) return errorResponse("Recruiter accounts only.", 403);
  const jobs = await db.job.findMany({
    where: { recruiterId: user.id },
    include: { _count: { select: { applications: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ jobs });
}
