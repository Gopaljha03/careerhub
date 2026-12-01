import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/http";
import { getStorageClient } from "@/lib/storage";

const resumeSchema = z.object({
  fileName: z.string().trim().min(1).max(180),
  contentType: z.enum(["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]),
  size: z.number().int().positive().max(10 * 1024 * 1024),
});

export async function POST(request: Request) {
  const user = await getSession();
  if (!user) return errorResponse("Sign in to upload a resume.", 401);
  if (user.role !== UserRole.CANDIDATE) return errorResponse("Candidate accounts only.", 403);
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return errorResponse("Upload a PDF or DOCX resume.");
  }
  const file = form.get("resume");
  if (!(file instanceof File)) return errorResponse("Select a resume file.");
  const parsed = resumeSchema.safeParse({
    fileName: file.name,
    contentType: file.type,
    size: file.size,
  });
  if (!parsed.success) return errorResponse("Use a PDF or DOCX file smaller than 10 MB.");
  let storage: ReturnType<typeof getStorageClient>;
  try {
    storage = getStorageClient();
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Cloud storage is not configured.")) {
      return errorResponse(error.message, 503);
    }
    throw error;
  }
  const { bucket, client } = storage;
  const extension = parsed.data.contentType === "application/pdf" ? "pdf" : "docx";
  const key = `resumes/${user.id}/${crypto.randomUUID()}.${extension}`;
  await client.send(new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: new Uint8Array(await file.arrayBuffer()),
    ContentType: parsed.data.contentType,
    ContentLength: parsed.data.size,
    Metadata: { owner: user.id },
  }));
  const profile = await db.candidateProfile.upsert({
    where: { userId: user.id },
    create: { userId: user.id, resumeKey: key },
    update: { resumeKey: key },
  });
  return NextResponse.json({ resumeKey: profile.resumeKey });
}

export async function GET(request: Request) {
  const user = await getSession();
  if (!user) return errorResponse("Sign in to view resumes.", 401);
  const candidateId = new URL(request.url).searchParams.get("candidateId") || user.id;
  if (user.id !== candidateId) {
    if (user.role !== UserRole.RECRUITER) return errorResponse("You cannot access this resume.", 403);
    const application = await db.application.findFirst({
      where: { candidateId, job: { recruiterId: user.id } },
      select: { id: true },
    });
    if (!application) return errorResponse("You cannot access this resume.", 403);
  }
  const profile = await db.candidateProfile.findUnique({
    where: { userId: candidateId },
    select: { resumeKey: true },
  });
  if (!profile?.resumeKey) return errorResponse("Resume not found.", 404);
  let storage: ReturnType<typeof getStorageClient>;
  try {
    storage = getStorageClient();
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Cloud storage is not configured.")) {
      return errorResponse(error.message, 503);
    }
    throw error;
  }
  const { bucket, client } = storage;
  const url = await getSignedUrl(
    client,
    new GetObjectCommand({ Bucket: bucket, Key: profile.resumeKey }),
    { expiresIn: 300 },
  );
  return NextResponse.json({ url, expiresIn: 300 });
}
