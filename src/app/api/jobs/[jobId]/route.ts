import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/http";

export async function GET(_request: Request, context: { params: Promise<{ jobId: string }> }) {
  const { jobId } = await context.params;
  const job = await db.job.findUnique({
    where: { id: jobId },
    include: { recruiter: { select: { name: true } }, _count: { select: { applications: true } } },
  });
  if (!job || job.status !== "OPEN") return errorResponse("Job not found.", 404);
  return NextResponse.json({ job });
}
