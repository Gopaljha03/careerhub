import { ApplicationStatus, UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/http";

const statusSchema = z.object({
  status: z.enum(["IN_REVIEW", "INTERVIEW", "OFFER", "REJECTED"]),
});

export async function PATCH(request: Request, context: { params: Promise<{ applicationId: string }> }) {
  const user = await getSession();
  if (!user) return errorResponse("Sign in to update applications.", 401);
  if (user.role !== UserRole.RECRUITER) return errorResponse("Recruiter accounts only.", 403);
  const { applicationId } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Request body must be valid JSON.");
  }
  const parsed = statusSchema.safeParse(body);
  if (!parsed.success) return errorResponse("Choose a valid application status.");
  const application = await db.application.findFirst({
    where: { id: applicationId, job: { recruiterId: user.id } },
    select: { id: true },
  });
  if (!application) return errorResponse("Application not found.", 404);
  const updated = await db.application.update({
    where: { id: applicationId },
    data: { status: parsed.data.status as ApplicationStatus },
  });
  return NextResponse.json({ application: updated });
}
