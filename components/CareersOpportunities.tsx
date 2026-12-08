"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { type CareerJob, MAX_RESUME_BYTES, RESUME_TYPES } from "@/lib/careers";

const field = "mt-2 w-full rounded-xl border border-ink/15 bg-mist/30 px-4 py-3 text-sm font-normal outline-none transition focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/10";
const JOBS_PER_PAGE = 8;

function ApplicationField({ name, label, error, ...props }: { name: string; label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return <label className="text-sm font-medium">{label}<input {...props} name={name} aria-invalid={!!error} aria-describedby={error ? `${name}-error` : undefined} className={field} />{error && <span id={`${name}-error`} className="mt-2 block text-xs text-red-700">{error}</span>}</label>;
}

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.onerror = () => reject(new Error("Your resume could not be read. Please choose the file again."));
    reader.readAsDataURL(file);
  });
}

function ApplicationForm({ job, onClose }: { job: CareerJob | null; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [educationRows, setEducationRows] = useState<number[]>([]);
  const nextEducationId = useRef(0);
  const submitting = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const errorSummary = useRef<HTMLParagraphElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  useEffect(() => { if (error) errorSummary.current?.focus(); }, [error, fieldErrors]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const data = new FormData(event.currentTarget);
    const resume = data.get("resume");
    setError("");
    setFieldErrors({});
    if (!(resume instanceof File) || !resume.size) { setError("Please attach your resume."); return; }
    const extension = resume.name.split(".").pop()?.toLowerCase() || "";
    if (!RESUME_TYPES[extension]) { setError("Please choose a PDF, DOC or DOCX resume."); return; }
    if (resume.size > MAX_RESUME_BYTES) { setError("Please choose a resume smaller than 5 MB."); return; }
    submitting.current = true;
    setBusy(true);
    try {
      const personal = Object.fromEntries(["firstName", "lastName", "email", "mobile", "currentLocation"].map(name => [name, String(data.get(name) || "").trim()]));
      const professional: Record<string, string | string[]> = {};
      for (const name of ["currentJobTitle", "currentCompany", "totalExperience", "noticePeriod"]) {
        const value = String(data.get(name) || "").trim();
        if (value) professional[name] = value;
      }
      const skills = [...new Set(String(data.get("skills") || "").split(",").map(skill => skill.trim()).filter(Boolean))];
      if (skills.length) professional.skills = skills;
      const education = educationRows.map((_, index) => Object.fromEntries(["qualification", "university", "specialization", "year", "grade"].map(name => [name, String(data.get(`education.${index}.${name}`) || "").trim()])));
      const additional = Object.fromEntries(["linkedin", "portfolio"].map(name => [name, String(data.get(name) || "").trim()]).filter(([, value]) => value));
      const response = await fetch("/api/careers/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...(job ? { jobId: job.id } : {}), personal, professional, education, additional, resume: { fileName: resume.name, mimeType: RESUME_TYPES[extension], base64: await toBase64(resume) } }),
      });
      const result = await response.json();
      if (!response.ok || result.success !== true) {
        setFieldErrors(result.fields || {});
        throw new Error(result.error || "We couldn't confirm your application. Please contact reachus@ccentrik.com before submitting again.");
      }
      setSent(true);
      heading.current?.focus();
    } catch (err) { setError(err instanceof Error ? err.message : "We couldn't confirm your application. Please contact reachus@ccentrik.com before submitting again."); }
    finally { setBusy(false); submitting.current = false; }
  }

  return <div className="mt-10 rounded-2xl border border-ink/10 bg-white p-5 sm:p-8" id="career-application">
    <h3 ref={heading} tabIndex={-1} className="text-2xl font-semibold text-heading">{sent ? "Thank you for applying." : job ? `Apply for ${job.title}` : "Introduce yourself"}</h3>
    {sent ? <div role="status"><p className="mt-3 text-sm leading-7 text-copy">Your application has been received by our recruitment team. We'll be in touch if your profile matches an opportunity.</p><button type="button" className="button-secondary mt-5" onClick={onClose}>Back to opportunities</button></div> : <>
      <p className="mt-3 mb-6 text-sm leading-6 text-copy">Share your details and resume with our recruitment team. Fields marked * are required.</p>
      <form onSubmit={submit} aria-busy={busy}>
        <fieldset disabled={busy} className="grid min-w-0 gap-5 sm:grid-cols-2">
          <ApplicationField label="First name *" name="firstName" required maxLength={60} autoComplete="given-name" error={fieldErrors.firstName} />
          <ApplicationField label="Last name *" name="lastName" required maxLength={60} autoComplete="family-name" error={fieldErrors.lastName} />
          <ApplicationField label="Email address *" name="email" type="email" required maxLength={254} autoComplete="email" error={fieldErrors.email} />
          <ApplicationField label="Phone number *" name="mobile" type="tel" required maxLength={16} autoComplete="tel" placeholder="9876543210 or +919876543210" error={fieldErrors.mobile} />
          <ApplicationField label="Current location *" name="currentLocation" required maxLength={254} autoComplete="address-level2" placeholder="City, country" error={fieldErrors.currentLocation} />
          <label className="text-sm font-medium sm:col-span-2">Resume *<input name="resume" type="file" required accept=".pdf,.doc,.docx" aria-invalid={!!fieldErrors.resume} aria-describedby="resume-help resume-error" className={`${field} file:mr-4 file:rounded-md file:border-0 file:bg-brand-soft file:px-3 file:py-2 file:text-brand`} /><span id="resume-help" className="mt-2 block text-xs font-normal text-copy">PDF, DOC or DOCX. Maximum 5 MB.</span><span id="resume-error" className="mt-2 block text-xs text-red-700">{fieldErrors.resume}</span></label>
          <h4 className="mt-3 text-lg font-semibold text-heading sm:col-span-2">Experience and profiles <span className="text-sm font-normal text-copy">(optional)</span></h4>
          <ApplicationField label="Current job title" name="currentJobTitle" maxLength={254} autoComplete="organization-title" error={fieldErrors.currentJobTitle} />
          <ApplicationField label="Current company" name="currentCompany" maxLength={254} autoComplete="organization" error={fieldErrors.currentCompany} />
          <ApplicationField label="Total experience (years)" name="totalExperience" type="number" min={0} step="0.1" error={fieldErrors.totalExperience} />
          <ApplicationField label="Notice period (days)" name="noticePeriod" type="number" min={0} step="1" error={fieldErrors.noticePeriod} />
          <div className="sm:col-span-2"><ApplicationField label="Key skills" name="skills" maxLength={5000} placeholder="React, Node.js, SQL" error={fieldErrors.skills} /><p className="mt-2 text-xs text-copy">Separate each skill with a comma.</p></div>
          <ApplicationField label="LinkedIn URL" name="linkedin" type="url" maxLength={2048} placeholder="https://www.linkedin.com/in/…" error={fieldErrors.linkedin} />
          <ApplicationField label="Portfolio URL" name="portfolio" type="url" maxLength={2048} placeholder="https://…" error={fieldErrors.portfolio} />
          <div className="sm:col-span-2">
            <h4 className="mt-3 text-lg font-semibold text-heading">Education <span className="text-sm font-normal text-copy">(optional)</span></h4>
            {educationRows.map((id, index) => <div key={id} className="mt-4 grid gap-4 rounded-xl border border-ink/10 p-4 sm:grid-cols-2">
              <h5 className="text-sm font-semibold sm:col-span-2">Education {index + 1}</h5>
              {([['qualification', 'Qualification', 'B.Tech Computer Science'], ['university', 'University / institution', 'Delhi University'], ['specialization', 'Specialization', 'Computer Science'], ['year', 'Year', '2022'], ['grade', 'Grade', '8.2 CGPA']] as const).map(([name, label, placeholder]) => <ApplicationField key={name} name={`education.${index}.${name}`} label={label} placeholder={placeholder} maxLength={254} error={fieldErrors[`education.${index}.${name}`]} />)}
              <div className="sm:col-span-2"><button type="button" className="text-sm text-brand underline" onClick={() => { setEducationRows(rows => rows.filter(row => row !== id)); setFieldErrors({}); }} aria-label={`Remove education ${index + 1}`}>Remove entry</button></div>
            </div>)}
            {fieldErrors.education && <p className="mt-2 text-xs text-red-700">{fieldErrors.education}</p>}
            {educationRows.length < 20 && <button type="button" className="button-secondary mt-4" onClick={() => { const id = nextEducationId.current++; setEducationRows(rows => [...rows, id]); }}>Add education</button>}
          </div>
          <label className="flex items-start gap-3 text-xs leading-6 text-copy sm:col-span-2"><input type="checkbox" required className="mt-1.5" />I agree that Ccentrik may use my details and resume to assess my application and contact me about recruitment opportunities.</label>
          <div className="flex flex-wrap gap-3 sm:col-span-2"><button type="submit" className="button-primary disabled:opacity-60">{busy ? "Submitting application…" : "Submit application"}</button><button type="button" className="button-secondary" onClick={onClose}>Cancel</button></div>
        </fieldset>
        {error && <p ref={errorSummary} tabIndex={-1} role="alert" className="mt-5 text-sm leading-6 text-red-700">{error}</p>}
      </form>
    </>}
  </div>;
}

export default function CareersOpportunities() {
  const [jobs, setJobs] = useState<CareerJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [application, setApplication] = useState<{ job: CareerJob | null } | null>(null);
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("");
  const [location, setLocation] = useState("");
  const [page, setPage] = useState(1);
  const listHeading = useRef<HTMLHeadingElement>(null);
  const resultsTop = useRef<HTMLDivElement>(null);
  const departments = useMemo(() => [...new Set(jobs.map(job => job.department).filter((value): value is string => !!value))].sort(), [jobs]);
  const locations = useMemo(() => [...new Set(jobs.map(job => job.location).filter((value): value is string => !!value))].sort(), [jobs]);
  const filteredJobs = useMemo(() => {
    const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return jobs.filter(job => {
      const searchable = [job.title, job.job_code, job.department, job.location, job.work_mode, job.employment_type, job.description, ...(job.required_skills || []), ...(job.preferred_skills || [])].join(" ").toLowerCase();
      return (!department || job.department === department) && (!location || job.location === location) && terms.every(term => searchable.includes(term));
    });
  }, [jobs, query, department, location]);
  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / JOBS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * JOBS_PER_PAGE;
  const visibleJobs = filteredJobs.slice(start, start + JOBS_PER_PAGE);
  const hasFilters = !!(query || department || location);
  function resetFilters() { setQuery(""); setDepartment(""); setLocation(""); setPage(1); }
  function changePage(nextPage: number) {
    setPage(nextPage);
    resultsTop.current?.scrollIntoView({ block: "start" });
    listHeading.current?.focus({ preventScroll: true });
  }
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError("");
    fetch("/api/careers/jobs", { signal: controller.signal, cache: "no-store" })
      .then(async response => { const result = await response.json(); if (!response.ok) throw new Error(result.error); return result.jobs as CareerJob[]; })
      .then(setJobs)
      .catch(err => { if (!controller.signal.aborted) setError(err.message || "We couldn't load opportunities. Please try again."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [attempt]);

  function closeForm() { setApplication(null); listHeading.current?.focus(); }
  return <>
    <div ref={resultsTop} className="job-search-anchor">
      <h3 ref={listHeading} tabIndex={-1} className="sr-only">Current opportunities</h3>
      {!loading && !error && jobs.length > 0 && <div className="job-search-panel">
        <div className="job-search-fields">
          <label className="job-search-input">Search opportunities
            <div className="job-search-control"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" /></svg><input type="search" value={query} onChange={event => { setQuery(event.target.value); setPage(1); }} placeholder="Job title, skill or keyword" /></div>
          </label>
          <label>Department<select value={department} onChange={event => { setDepartment(event.target.value); setPage(1); }}><option value="">All departments</option>{departments.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
          <label>Location<select value={location} onChange={event => { setLocation(event.target.value); setPage(1); }}><option value="">All locations</option>{locations.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
        </div>
        <div className="job-results-summary"><p role="status" aria-live="polite">{filteredJobs.length ? <>Showing <strong>{start + 1}–{Math.min(start + JOBS_PER_PAGE, filteredJobs.length)}</strong> of <strong>{filteredJobs.length}</strong> {hasFilters ? "matching opportunities" : "opportunities"}</> : "No matching opportunities"}</p>{hasFilters && <button type="button" onClick={resetFilters}>Clear filters</button>}</div>
      </div>}
    </div>
    {loading ? <p role="status" className="py-8 text-sm text-copy">Loading current opportunities…</p> : error ? <div role="alert" className="py-8"><p className="text-sm text-copy">{error}</p><button type="button" className="button-secondary mt-4" onClick={() => setAttempt(value => value + 1)}>Try again</button></div> : jobs.length === 0 ? <p className="py-8 text-sm text-copy">We don't have any published opportunities at the moment. You're welcome to share your resume below.</p> : filteredJobs.length === 0 ? <div className="job-empty"><h3>No roles match your search.</h3><p>Try a different keyword or clear the filters to explore all opportunities.</p><button type="button" className="button-secondary mt-5" onClick={resetFilters}>View all opportunities</button></div> : <div className="job-results" key={`${query}-${department}-${location}-${currentPage}`}>{visibleJobs.map(job => <details name="career-opportunity" className="job-row" key={job.id}>
      <summary><div className="job-summary-content">{job.department && <span className="job-department">{job.department}</span>}<h3>{job.title}</h3><div className="job-meta">{[job.location, job.work_mode, job.employment_type, job.experience ? `${job.experience} years experience` : null].filter(Boolean).map((value, index) => <span key={index}>{value}</span>)}</div></div><span className="job-view">View role <span aria-hidden="true">+</span></span></summary>
      <div className="job-body">
        {job.description && <div className="mb-6 whitespace-pre-wrap text-sm leading-7 text-copy">{job.description}</div>}
        {([['Responsibilities', job.responsibilities], ['Required skills', job.required_skills], ['Preferred skills', job.preferred_skills], ['Qualifications', job.qualifications], ['Benefits', job.benefits]] as const).map(([title, items]) => items?.length ? <div key={title}><h4 className="mb-2 text-base font-semibold text-heading">{title}</h4><ul>{items.map((item, index) => <li key={index}>{item}</li>)}</ul></div> : null)}
        {job.deadline && <p className="!mb-5">Apply by {new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(job.deadline))}</p>}
        <button type="button" className="button-primary" onClick={() => setApplication({ job })}>Apply for this role</button>
      </div>
    </details>)}</div>}
    {!loading && !error && totalPages > 1 && <nav aria-label="Opportunity pages" className="job-pagination">
      <p>Page {currentPage} of {totalPages}</p>
      <div><button type="button" disabled={currentPage === 1} onClick={() => changePage(currentPage - 1)} aria-label="Previous page">Previous</button>
        {Array.from({ length: totalPages }, (_, index) => index + 1).filter(number => number === 1 || number === totalPages || Math.abs(number - currentPage) <= 1).map((number, index, pages) => <span key={number} className="job-page-item">{index > 0 && number - pages[index - 1] > 1 && <span className="job-page-gap" aria-hidden="true">…</span>}<button type="button" aria-label={`Page ${number}`} aria-current={currentPage === number ? "page" : undefined} onClick={() => changePage(number)}>{number}</button></span>)}
        <button type="button" disabled={currentPage === totalPages} onClick={() => changePage(currentPage + 1)} aria-label="Next page">Next</button></div>
    </nav>}
    <div className="mt-10 border-t border-ink/10 pt-8"><h3 className="text-2xl font-semibold text-heading">Don't see your role?</h3><p className="mt-3 mb-5 text-sm leading-7 text-copy">Share your resume so our team can consider you for future opportunities.</p><button type="button" className="button-secondary" onClick={() => setApplication({ job: null })}>Introduce yourself</button></div>
    {application && <ApplicationForm key={application.job?.id || "general"} job={application.job} onClose={closeForm} />}
  </>;
}
