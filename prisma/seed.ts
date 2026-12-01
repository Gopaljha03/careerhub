import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("CareerHubDemo123!", 12);
  const recruiter = await prisma.user.upsert({
    where: { email: "recruiter@careerhub.demo" },
    update: {},
    create: {
      name: "CareerHub Demo",
      email: "recruiter@careerhub.demo",
      passwordHash,
      role: UserRole.RECRUITER,
    },
  });
  const jobs = [
    { company: "Northstar Studio", title: "Senior Product Designer", category: "Design", location: "New York, NY · Hybrid", salaryMin: 125000, salaryMax: 145000, remote: false, description: "Shape clear, thoughtful product experiences from first sketch to final handoff. Partner with product and engineering to make tools people love." },
    { company: "Stripe", title: "Frontend Engineer", category: "Engineering", location: "Remote · US", salaryMin: 140000, salaryMax: 165000, remote: true, description: "Build reliable, accessible interfaces for products used by businesses around the world. Work across a collaborative, distributed product team." },
    { company: "Vertex Labs", title: "Growth Marketing Manager", category: "Marketing", location: "Austin, TX · Hybrid", salaryMin: 105000, salaryMax: 125000, remote: false, description: "Lead experiments across our customer journey, build measurable growth programs, and work closely with creative and product partners." },
    { company: "Lumen Health", title: "Product Manager, Platform", category: "Product", location: "San Francisco, CA", salaryMin: 150000, salaryMax: 180000, remote: false, description: "Set the platform roadmap and bring teams together to deliver dependable, human-centered healthcare experiences." },
    { company: "Waveform", title: "Brand Designer", category: "Design", location: "Remote · North America", salaryMin: 95000, salaryMax: 115000, remote: true, description: "Develop a distinctive visual identity across campaigns, product launches, and the many ways customers meet our brand." },
    { company: "Aster Financial", title: "Backend Engineer", category: "Engineering", location: "Boston, MA · Hybrid", salaryMin: 130000, salaryMax: 155000, remote: false, description: "Design secure, scalable services that power modern financial products. Help improve the reliability and performance of our platform." },
  ];

  for (const job of jobs) {
    const existing = await prisma.job.findFirst({
      where: { recruiterId: recruiter.id, title: job.title, company: job.company },
    });
    if (!existing) await prisma.job.create({ data: { ...job, recruiterId: recruiter.id } });
  }
  console.log("Seeded six sample jobs. Demo recruiter: recruiter@careerhub.demo");
}

main()
  .catch((error: unknown) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
