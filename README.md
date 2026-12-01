# CareerHub

CareerHub is a full-stack recruitment platform built with Next.js, TypeScript, PostgreSQL, Prisma, and S3-compatible cloud storage. Candidates can maintain a profile, upload a resume, apply for jobs, and track application status. Recruiters can publish and close jobs and review applicants through a hiring pipeline.

## Requirements

- Node.js 20+
- PostgreSQL 14+
- An S3-compatible bucket (AWS S3, Cloudflare R2, or another compatible service) for resume uploads

## Run locally

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and set `DATABASE_URL`, a random `AUTH_SECRET` (at least 32 characters), and your S3 credentials.
3. Generate Prisma Client and create the database tables: `npm run db:migrate`
4. Add sample job listings: `npm run db:seed`
5. Start the app: `npm run dev`
6. Open [http://localhost:3000](http://localhost:3000).

The seed creates six sample listings and a demo recruiter account:

- Email: `recruiter@careerhub.demo`
- Password: `CareerHubDemo123!`

Create a separate candidate account using the registration page to test applications and profile uploads. Change the demo password before using any shared or deployed environment.

## Storage configuration

Resume uploads are sent to the server and written to a private S3-compatible bucket. The bucket name, region, access key, and secret are required. Set `S3_ENDPOINT` for compatible providers such as R2; leave it empty for AWS S3. Resumes are limited to PDF/DOCX files up to 10 MB. Recruiters can view a candidate's resume only after the candidate has applied to one of their jobs; signed download URLs expire after five minutes.

## Main routes

- `/` — searchable, filterable open jobs
- `/register` and `/login` — candidate/recruiter accounts
- `/dashboard` — candidate profile and application tracking, or recruiter job and candidate pipeline management
- `/api/jobs` — public job search and recruiter job publishing
- `/api/applications` — candidate's applications
- `/api/recruiter/applications` — recruiter applicant pipeline

Authentication uses an HTTP-only, same-site session cookie. Passwords are bcrypt-hashed. Apply the database migration and configure cloud storage before using the corresponding features.
