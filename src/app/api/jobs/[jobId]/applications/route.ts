import { UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/http";

const applicationSchema = z.object({ coverLetter: z.string().trim().max(4000).optional() });

export async function POST(request: Request, context: { params: Promise<{ jobId: string }> }) {
  const user = await getSession();
  if (!user) return errorResponse("Sign in to apply for this job.", 401);
  if (user.role !== UserRole.CANDIDATE) return errorResponse("Candidate accounts can apply for jobs.", 403);
  const { jobId } = await context.params;
  const job = await db.job.findFirst({ where: { id: jobId, status: "OPEN" }, select: { id: true } });
  if (!job) return errorResponse("This job is no longer available.", 404);

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    return errorResponse("Request body must be valid JSON.");
  }
  const parsed = applicationSchema.safeParse(body);
  if (!parsed.success) return errorResponse(parsed.error.issues[0]?.message ?? "Invalid application.");
  const existing = await db.application.findUnique({
    where: { candidateId_jobId: { candidateId: user.id, jobId } },
    select: { id: true },
  });
  if (existing) return errorResponse("You have already applied for this role.", 409);

  const application = await db.application.create({
    data: { candidateId: user.id, jobId, coverLetter: parsed.data.coverLetter },
  });
  return NextResponse.json({ application }, { status: 201 });
}
