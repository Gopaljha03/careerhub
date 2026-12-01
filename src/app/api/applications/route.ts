import { UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/http";

export async function GET() {
  const user = await getSession();
  if (!user) return errorResponse("Sign in to view your applications.", 401);
  if (user.role !== UserRole.CANDIDATE) return errorResponse("Candidate accounts only.", 403);
  const applications = await db.application.findMany({
    where: { candidateId: user.id },
    include: { job: { select: { id: true, title: true, company: true, location: true, category: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ applications });
}
