"use client";

import { useCallback, useEffect, useState } from "react";
import { requestJson, type Job } from "@/lib/client";

const categories = ["All", "Design", "Engineering", "Marketing", "Product"];
const companyColors: Record<string, string> = {
  Design: "icon-lilac",
  Engineering: "icon-blue",
  Marketing: "icon-mint",
  Product: "icon-peach",
};

function salaryLabel(job: Job) {
  if (!job.salaryMin && !job.salaryMax) return "Salary not listed";
  const format = (amount: number) => `$${Math.round(amount / 1000)}k`;
  if (job.salaryMin && job.salaryMax) return `${format(job.salaryMin)}–${format(job.salaryMax)}`;
  return format((job.salaryMin || job.salaryMax)!);
}

export function JobBrowser() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [category, setCategory] = useState("All");
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [sort, setSort] = useState("recent");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saved, setSaved] = useState<string[]>([]);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("q", keyword.trim());
    if (location.trim()) params.set("location", location.trim());
    if (category !== "All") params.set("category", category);
    try {
      const { jobs: found } = await requestJson<{ jobs: Job[] }>(`/api/jobs?${params.toString()}`);
      setJobs(found);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to load jobs.");
    } finally {
      setLoading(false);
    }
  }, [category, keyword, location]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setKeyword(params.get("q") || "");
    setLocation(params.get("location") || "");
  }, []);

  useEffect(() => { void loadJobs(); }, [loadJobs]);

  async function apply(jobId: string) {
    setNotice("");
    try {
      await requestJson(`/api/jobs/${jobId}/applications`, { method: "POST", body: JSON.stringify({}) });
      setNotice("Application submitted. Track it from your dashboard.");
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "Unable to submit your application.");
      if (reason instanceof Error && reason.message.toLowerCase().includes("sign in")) {
        window.location.href = "/login?next=/dashboard";
      }
    }
  }

  function toggleSaved(jobId: string) {
    setSaved((current) => current.includes(jobId) ? current.filter((id) => id !== jobId) : [...current, jobId]);
    setNotice(saved.includes(jobId) ? "Removed from your saved jobs." : "Saved on this device.");
  }

  const sortedJobs = sort === "salary"
    ? [...jobs].sort((a, b) => (b.salaryMax ?? b.salaryMin ?? 0) - (a.salaryMax ?? a.salaryMin ?? 0))
    : jobs;

  return (
    <section className="jobs-section section-space" id="jobs">
      <div className="container">
        <div className="section-heading">
          <div><span className="section-kicker">A good place to start</span><h2>Opportunities with <span>potential.</span></h2></div>
          <span className="job-total">{jobs.length} open roles</span>
        </div>
        <form className="job-toolbar" onSubmit={(event) => { event.preventDefault(); void loadJobs(); }}>
          <div className="filter-tabs" role="group" aria-label="Filter jobs by category">
            {categories.map((item) => (
              <button type="button" className={`filter-tab${category === item ? " selected" : ""}`} key={item} onClick={() => setCategory(item)}>{item === "All" ? "All opportunities" : item}</button>
            ))}
          </div>
          <label className="sort-control">Sort by <select value={sort} onChange={(event) => setSort(event.target.value)}><option value="recent">Most recent</option><option value="salary">Salary: high to low</option></select></label>
        </form>
        <div className="job-grid">
          {sortedJobs.map((job) => (
            <article className="job-card" key={job.id}>
              <div className="job-card-top"><div className={`company-icon ${companyColors[job.category] || "icon-lilac"}`}>{job.company.slice(0, 1).toUpperCase()}</div><button className={`save-job${saved.includes(job.id) ? " saved" : ""}`} aria-label={saved.includes(job.id) ? "Unsave job" : "Save job"} aria-pressed={saved.includes(job.id)} onClick={() => toggleSaved(job.id)}>{saved.includes(job.id) ? "♥" : "♡"}</button></div>
              <span className="job-category">{job.category.toUpperCase()} <span>·</span> {job.employment.replaceAll("_", " ")}</span>
              <h3>{job.title}</h3><p className="company-name">{job.company}</p>
              <p className="job-description">{job.description}</p>
              <div className="job-meta"><span>⌖ {job.location}</span><span>{new Date(job.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span></div>
              <div className="job-card-bottom"><p><strong>{salaryLabel(job)}</strong> {job.salaryMax || job.salaryMin ? <span>/ year</span> : null}</p><button className="apply-button" onClick={() => void apply(job.id)}>Apply <span>↗</span></button></div>
            </article>
          ))}
        </div>
        {loading && <p className="empty-state">Finding opportunities for you…</p>}
        {!loading && error && <p className="empty-state error-message">{error}</p>}
        {!loading && !error && jobs.length === 0 && <p className="empty-state">No roles match your search. Try another keyword or location.</p>}
        {notice && <p className="inline-notice" role="status">{notice}</p>}
      </div>
    </section>
  );
}

export function HeroSearch() {
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  function search(event: React.FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("q", keyword.trim());
    if (location.trim()) params.set("location", location.trim());
    window.location.href = `/${params.size ? `?${params.toString()}` : ""}#jobs`;
  }
  return (
    <form className="search-panel" role="search" onSubmit={search}>
      <label className="search-field"><span className="search-icon" aria-hidden="true">⌕</span><span className="sr-only">Job title or keyword</span><input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="Job title or keyword" /></label>
      <span className="search-divider" />
      <label className="search-field"><span className="location-icon" aria-hidden="true">⌖</span><span className="sr-only">Location</span><input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="City or remote" /></label>
      <button className="button button-primary" type="submit">Search jobs <span aria-hidden="true">→</span></button>
    </form>
  );
}
