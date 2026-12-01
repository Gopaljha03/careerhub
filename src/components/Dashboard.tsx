"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { requestJson, type AppUser, type CandidateApplication, type CandidateProfile, type Job, type RecruiterApplication } from "@/lib/client";

type DashboardData = {
  user: AppUser | null;
  profile: CandidateProfile | null;
  applications: CandidateApplication[];
  jobs: Job[];
  candidates: RecruiterApplication[];
};

const initialData: DashboardData = { user: null, profile: null, applications: [], jobs: [], candidates: [] };
const applicationStatuses = ["IN_REVIEW", "INTERVIEW", "OFFER", "REJECTED"] as const;

function displayStatus(status: string) {
  return status.replaceAll("_", " ").toLowerCase().replace(/^\w/, (letter) => letter.toUpperCase());
}

export function Dashboard() {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const { user } = await requestJson<{ user: AppUser | null }>("/api/auth/me");
      if (!user) {
        window.location.href = "/login?next=/dashboard";
        return;
      }
      if (user.role === "CANDIDATE") {
        const [profileResult, applicationResult] = await Promise.all([
          requestJson<{ profile: CandidateProfile | null }>("/api/profile"),
          requestJson<{ applications: CandidateApplication[] }>("/api/applications"),
        ]);
        setData({ ...initialData, user, profile: profileResult.profile, applications: applicationResult.applications });
      } else {
        const [jobsResult, applicationResult] = await Promise.all([
          requestJson<{ jobs: Job[] }>("/api/recruiter/jobs"),
          requestJson<{ applications: RecruiterApplication[] }>("/api/recruiter/applications"),
        ]);
        setData({ ...initialData, user, jobs: jobsResult.jobs, candidates: applicationResult.applications });
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to load the dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const skills = String(form.get("skills") || "").split(",").map((skill) => skill.trim()).filter(Boolean);
    try {
      const result = await requestJson<{ profile: CandidateProfile }>("/api/profile", {
        method: "PATCH",
        body: JSON.stringify({ headline: form.get("headline"), location: form.get("location"), bio: form.get("bio"), skills }),
      });
      setData((current) => ({ ...current, profile: result.profile }));
      setNotice("Your profile has been updated.");
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "Unable to save your profile.");
    } finally {
      setBusy(false);
    }
  }

  async function uploadResume(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setNotice("");
    const form = new FormData();
    form.append("resume", file);
    try {
      await requestJson("/api/profile/resume", { method: "POST", body: form });
      setNotice("Resume uploaded securely.");
      await load();
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "Unable to upload your resume.");
    } finally {
      event.target.value = "";
    }
  }

  async function updateApplication(applicationId: string, status: string) {
    try {
      await requestJson(`/api/recruiter/applications/${applicationId}`, { method: "PATCH", body: JSON.stringify({ status }) });
      setData((current) => ({ ...current, candidates: current.candidates.map((item) => item.id === applicationId ? { ...item, status } : item) }));
      setNotice("Candidate stage updated.");
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "Unable to update application.");
    }
  }

  async function toggleJob(job: Job) {
    try {
      const { job: updated } = await requestJson<{ job: Job }>(`/api/recruiter/jobs/${job.id}`, { method: "PATCH" });
      setData((current) => ({ ...current, jobs: current.jobs.map((item) => item.id === job.id ? updated : item) }));
      setNotice(updated.status === "OPEN" ? "Job listing reopened." : "Job listing closed.");
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "Unable to update job.");
    }
  }

  async function createJob(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const salaryMin = Number(form.get("salaryMin")) || null;
    const salaryMax = Number(form.get("salaryMax")) || null;
    try {
      await requestJson("/api/jobs", {
        method: "POST",
        body: JSON.stringify({
          company: form.get("company"),
          title: form.get("title"),
          description: form.get("description"),
          location: form.get("location"),
          category: form.get("category"),
          employment: form.get("employment"),
          remote: form.get("remote") === "on",
          salaryMin,
          salaryMax,
        }),
      });
      formElement.reset();
      setNotice("Your new job is live.");
      await load();
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "Unable to publish job.");
    }
  }

  async function viewResume(candidateId?: string) {
    try {
      const query = candidateId ? `?candidateId=${encodeURIComponent(candidateId)}` : "";
      const { url } = await requestJson<{ url: string }>(`/api/profile/resume${query}`);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "Unable to open resume.");
    }
  }

  if (loading) return <main className="dashboard-page"><div className="container"><p className="empty-state">Loading your dashboard…</p></div></main>;
  if (error) return <main className="dashboard-page"><div className="container"><p className="empty-state error-message">{error}</p><Link className="button button-outline" href="/login">Sign in</Link></div></main>;
  if (!data.user) return null;

  return (
    <main className="dashboard-page">
      <div className="container">
        <div className="dashboard-welcome">
          <div><span className="section-kicker">{data.user.role === "CANDIDATE" ? "Candidate workspace" : "Recruiter workspace"}</span><h1>Good to see you, <span>{data.user.name.split(" ")[0]}.</span></h1><p>{data.user.role === "CANDIDATE" ? "Your next opportunity is taking shape." : "Here’s what’s happening with your hiring pipeline."}</p></div>
          {data.user.role === "RECRUITER" && <a className="button button-primary" href="#publish-job">+ Post a job</a>}
        </div>
        {notice && <p className="inline-notice" role="status">{notice}</p>}
        {data.user.role === "CANDIDATE" ? (
          <div className="dashboard-columns">
            <section className="dashboard-panel profile-panel">
              <div className="panel-heading"><div><span className="section-kicker">Your profile</span><h2>Make a good first impression.</h2></div><span className="profile-badge">Private until you apply</span></div>
              <form className="profile-form" onSubmit={saveProfile}>
                <label>Professional headline<input name="headline" maxLength={120} defaultValue={data.profile?.headline || ""} placeholder="Product designer who loves solving complex problems" /></label>
                <label>Location<input name="location" maxLength={120} defaultValue={data.profile?.location || ""} placeholder="City, state, or remote" /></label>
                <label>About you<textarea name="bio" maxLength={3000} rows={4} defaultValue={data.profile?.bio || ""} placeholder="Tell employers a little about your experience and what you're looking for." /></label>
                <label>Skills <span className="field-hint">Separate skills with commas</span><input name="skills" defaultValue={data.profile?.skills.join(", ") || ""} placeholder="Research, Figma, prototyping" /></label>
                <div className="resume-upload"><div><strong>Resume</strong><small>{data.profile?.resumeKey ? "Resume uploaded and stored securely." : "PDF or DOCX, up to 10 MB."}</small></div><label className="button button-outline file-button">{data.profile?.resumeKey ? "Replace resume" : "Upload resume"}<input type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={uploadResume} /></label>{data.profile?.resumeKey && <button className="text-button" type="button" onClick={() => void viewResume()}>View</button>}</div>
                <button className="button button-dark" disabled={busy}>{busy ? "Saving…" : "Save profile"} <span>→</span></button>
              </form>
            </section>
            <section className="dashboard-panel">
              <div className="panel-heading"><div><span className="section-kicker">Application tracker</span><h2>Your applications</h2></div><span className="count-pill">{data.applications.length}</span></div>
              {data.applications.length ? <div className="application-list">{data.applications.map((application) => <article className="application-card" key={application.id}><div className="application-initial">{application.job.company.slice(0, 1)}</div><div className="application-info"><strong>{application.job.title}</strong><span>{application.job.company} · {application.job.location}</span><small>Applied {new Date(application.createdAt).toLocaleDateString()}</small></div><span className={`status-pill status-${application.status.toLowerCase()}`}>{displayStatus(application.status)}</span></article>)}</div> : <div className="empty-panel"><p>No applications yet. Your next great role is out there.</p><Link href="/#jobs" className="text-link">Explore open jobs →</Link></div>}
            </section>
          </div>
        ) : (
          <div className="recruiter-layout">
            <section className="dashboard-panel" id="publish-job">
              <div className="panel-heading"><div><span className="section-kicker">Add an opportunity</span><h2>Publish a job</h2></div></div>
              <form className="profile-form" onSubmit={createJob}>
                <label>Company name<input name="company" required minLength={2} maxLength={120} placeholder="Company" /></label>
                <label>Job title<input name="title" required minLength={3} maxLength={120} placeholder="Senior Product Designer" /></label>
                <div className="form-row"><label>Category<select name="category" defaultValue="Engineering"><option>Engineering</option><option>Design</option><option>Marketing</option><option>Product</option><option>Operations</option><option>Sales</option></select></label><label>Employment<select name="employment"><option value="FULL_TIME">Full-time</option><option value="PART_TIME">Part-time</option><option value="CONTRACT">Contract</option><option value="INTERNSHIP">Internship</option></select></label></div>
                <label>Location<input name="location" required minLength={2} maxLength={120} placeholder="City, state or Remote" /></label>
                <div className="form-row"><label>Minimum salary<input name="salaryMin" type="number" min="1" placeholder="90000" /></label><label>Maximum salary<input name="salaryMax" type="number" min="1" placeholder="120000" /></label></div>
                <label className="checkbox-label"><input name="remote" type="checkbox" /> This role is remote</label>
                <label>Role description<textarea name="description" rows={5} required minLength={30} maxLength={12000} placeholder="Describe the role, responsibilities, and what you're looking for." /></label>
                <button className="button button-primary">Publish job <span>→</span></button>
              </form>
            </section>
            <div className="recruiter-right">
              <section className="dashboard-panel"><div className="panel-heading"><div><span className="section-kicker">Your listings</span><h2>Open roles</h2></div><span className="count-pill">{data.jobs.length}</span></div>
                {data.jobs.length ? <div className="application-list">{data.jobs.map((job) => <article className="job-manage-row" key={job.id}><div><strong>{job.title}</strong><span>{job.company} · {job._count?.applications ?? 0} applicants</span></div><button className={`small-action${job.status === "CLOSED" ? " reopen-action" : ""}`} onClick={() => void toggleJob(job)}>{job.status === "CLOSED" ? "Reopen" : "Close role"}</button></article>)}</div> : <div className="empty-panel"><p>Your published jobs will show up here.</p></div>}
              </section>
              <section className="dashboard-panel"><div className="panel-heading"><div><span className="section-kicker">Candidate pipeline</span><h2>Recent applicants</h2></div><span className="count-pill">{data.candidates.length}</span></div>
                {data.candidates.length ? <div className="application-list">{data.candidates.map((application) => <article className="candidate-row" key={application.id}><div className="candidate-summary"><div className="application-initial">{application.candidate.name.slice(0, 1)}</div><div><strong>{application.candidate.name}</strong><span>{application.job.title}</span><small>{application.candidate.profile?.headline || application.candidate.email}</small></div></div><div className="candidate-actions"><select aria-label={`Update status for ${application.candidate.name}`} value={application.status} onChange={(event) => void updateApplication(application.id, event.target.value)}><option value="SUBMITTED">Submitted</option>{applicationStatuses.map((status) => <option value={status} key={status}>{displayStatus(status)}</option>)}</select>{application.candidate.profile?.resumeKey && <button className="text-button" onClick={() => void viewResume(application.candidate.id)}>Resume ↗</button>}</div></article>)}</div> : <div className="empty-panel"><p>Applicants will appear as people apply to your roles.</p></div>}
              </section>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
