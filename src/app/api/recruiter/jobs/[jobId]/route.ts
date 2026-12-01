import { JobStatus, UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/http";

export async function PATCH(_request: Request, context: { params: Promise<{ jobId: string }> }) {
  const user = await getSession();
  if (!user) return errorResponse("Sign in to manage your jobs.", 401);
  if (user.role !== UserRole.RECRUITER) return errorResponse("Recruiter accounts only.", 403);
  const { jobId } = await context.params;
  const job = await db.job.findFirst({ where: { id: jobId, recruiterId: user.id } });
  if (!job) return errorResponse("Job not found.", 404);
  const updated = await db.job.update({
    where: { id: jobId },
    data: { status: job.status === JobStatus.OPEN ? JobStatus.CLOSED : JobStatus.OPEN },
  });
  return NextResponse.json({ job: updated });
}
