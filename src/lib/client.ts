export async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body && !(init.body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const responseBody = await response.text();
  let payload: T & { error?: string };
  try {
    payload = JSON.parse(responseBody) as T & { error?: string };
  } catch {
    if (!response.ok) throw new Error("The server could not complete the request. Check the database and service configuration.");
    throw new Error("The server returned an invalid response.");
  }
  if (!response.ok) throw new Error(payload.error || "Something went wrong. Please try again.");
  return payload;
}

export type AppUser = { id: string; name: string; email: string; role: "CANDIDATE" | "RECRUITER" };
export type Job = {
  id: string;
  title: string;
  company: string;
  description: string;
  location: string;
  category: string;
  employment: string;
  remote: boolean;
  salaryMin: number | null;
  salaryMax: number | null;
  status?: "OPEN" | "CLOSED";
  createdAt: string;
  _count?: { applications: number };
};
export type CandidateProfile = {
  headline: string | null;
  bio: string | null;
  location: string | null;
  skills: string[];
  resumeKey: string | null;
};
export type CandidateApplication = {
  id: string;
  status: string;
  createdAt: string;
  job: Pick<Job, "id" | "title" | "company" | "location" | "category">;
};
export type RecruiterApplication = {
  id: string;
  status: string;
  createdAt: string;
  candidate: { id: string; name: string; email: string; profile: CandidateProfile | null };
  job: Pick<Job, "id" | "title" | "company">;
};
