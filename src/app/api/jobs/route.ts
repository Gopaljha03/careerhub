import { JobStatus, UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/http";

const createJobSchema = z.object({
  company: z.string().trim().min(2).max(120),
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(30).max(12000),
  location: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(60),
  employment: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP"]).default("FULL_TIME"),
  remote: z.boolean().default(false),
  salaryMin: z.number().int().positive().nullable().optional(),
  salaryMax: z.number().int().positive().nullable().optional(),
});

export async function GET(request: Request) {
  const url = new URL(request.url);
  const search = url.searchParams.get("q")?.trim();
  const location = url.searchParams.get("location")?.trim();
  const category = url.searchParams.get("category")?.trim();
  const jobs = await db.job.findMany({
    where: {
      status: JobStatus.OPEN,
      ...(category && category !== "All" ? { category: { equals: category, mode: "insensitive" } } : {}),
      ...(search ? {
        OR: [
          { title: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
          { company: { contains: search, mode: "insensitive" } },
          { category: { contains: search, mode: "insensitive" } },
        ],
      } : {}),
      ...(location ? { location: { contains: location, mode: "insensitive" } } : {}),
    },
    include: { recruiter: { select: { name: true } }, _count: { select: { applications: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ jobs });
}

export async function POST(request: Request) {
  const user = await getSession();
  if (!user) return errorResponse("Sign in to post a job.", 401);
  if (user.role !== UserRole.RECRUITER) return errorResponse("Only recruiter accounts can post jobs.", 403);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Request body must be valid JSON.");
  }
  const parsed = createJobSchema.safeParse(body);
  if (!parsed.success) return errorResponse(parsed.error.issues[0]?.message ?? "Invalid job details.");
  if (parsed.data.salaryMin && parsed.data.salaryMax && parsed.data.salaryMin > parsed.data.salaryMax) {
    return errorResponse("Minimum salary cannot exceed maximum salary.");
  }

  const job = await db.job.create({ data: { ...parsed.data, recruiterId: user.id } });
  return NextResponse.json({ job }, { status: 201 });
}
