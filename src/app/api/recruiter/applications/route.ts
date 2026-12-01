import { UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/http";

export async function GET() {
  const user = await getSession();
  if (!user) return errorResponse("Sign in to view your candidates.", 401);
  if (user.role !== UserRole.RECRUITER) return errorResponse("Recruiter accounts only.", 403);
  const applications = await db.application.findMany({
    where: { job: { recruiterId: user.id } },
    include: {
      candidate: { select: { id: true, name: true, email: true, profile: true } },
      job: { select: { id: true, title: true, company: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ applications });
}
