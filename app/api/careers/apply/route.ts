import { MAX_RESUME_BYTES, RESUME_TYPES } from "@/lib/careers";
import { careersRequest } from "@/lib/careers-server";

const MAX_BODY_BYTES = 7 * 1024 * 1024;
const badRequest = (error: string, status = 400) => Response.json({ error }, { status });
const invalidField = (name: string, message: string) => Response.json({ error: "Please check the highlighted fields.", fields: { [name]: message } }, { status: 422 });

// Bound the stream itself, including requests without Content-Length.
async function readBody(request: Request): Promise<string> {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) { await reader.cancel(); throw new Error("TOO_LARGE"); }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return badRequest("Request not allowed.", 403);
  if (!request.headers.get("content-type")?.includes("application/json")) return badRequest("Expected JSON.", 415);
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) return badRequest("Resume is too large. Maximum size is 5 MB.", 413);
  let payload;
  try { payload = JSON.parse(await readBody(request)); }
  catch (error) { return badRequest(error instanceof Error && error.message === "TOO_LARGE" ? "Resume is too large. Maximum size is 5 MB." : "Invalid application.", error instanceof Error && error.message === "TOO_LARGE" ? 413 : 400); }
  if (!payload || typeof payload !== "object") return badRequest("Invalid application.");
  const personal: Record<string, string> = {};
  const fields: Record<string, string> = {};
  for (const name of ["firstName", "lastName", "email", "mobile", "currentLocation"]) {
    const value = payload.personal?.[name];
    personal[name] = typeof value === "string" ? value.trim() : "";
    if (!personal[name] || personal[name].length > 254) fields[name] = "Please complete this field (maximum 254 characters).";
  }
  for (const name of ["firstName", "lastName"]) {
    if (!/^[\p{L} .'-]+$/u.test(personal[name]) || personal[name].length > 60) fields[name] = "Use letters, spaces, periods, apostrophes or hyphens, up to 60 characters.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personal.email)) fields.email = "Please enter a valid email address.";
  if (!/^(?:[6-9]\d{9}|\+[1-9]\d{7,14})$/.test(personal.mobile)) fields.mobile = "Enter an Indian 10-digit mobile number or an international number starting with + and country code.";
  const professional: Record<string, string | string[]> = {};
  for (const name of ["currentJobTitle", "currentCompany"]) {
    const value = payload.professional?.[name];
    if (value !== undefined && (typeof value !== "string" || value.length > 254)) fields[name] = "Use up to 254 characters.";
    else if (value?.trim()) professional[name] = value.trim();
  }
  for (const name of ["totalExperience", "noticePeriod"]) {
    const value = payload.professional?.[name];
    if (value === undefined || value === "") continue;
    if (typeof value !== "string" || value.length > 20 || !(name === "noticePeriod" ? /^\d+$/ : /^\d+(?:\.\d+)?$/).test(value)) fields[name] = "Enter a valid non-negative number.";
    else professional[name] = value;
  }
  if (payload.professional?.skills !== undefined) {
    const skills = payload.professional.skills;
    if (!Array.isArray(skills) || skills.length > 100 || skills.some((skill: unknown) => typeof skill !== "string" || skill.length > 254)) fields.skills = "Enter skills separated by commas (up to 100 skills).";
    else professional.skills = [...new Set<string>(skills.map((skill: string) => skill.trim()).filter(Boolean))];
  }
  const education: Record<string, string>[] = [];
  if (payload.education !== undefined) {
    if (!Array.isArray(payload.education) || payload.education.length > 20) fields.education = "Please provide up to 20 education entries.";
    else payload.education.forEach((item: unknown, index: number) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) { fields.education = "Please check your education entries."; return; }
      const entry: Record<string, string> = {};
      for (const name of ["qualification", "university", "specialization", "year", "grade"]) {
        const value = (item as Record<string, unknown>)[name];
        if (value === undefined || value === "") continue;
        if (typeof value !== "string" || value.length > 254) fields[`education.${index}.${name}`] = "Use up to 254 characters.";
        else entry[name] = value.trim();
      }
      education.push(entry);
    });
  }
  const additional: Record<string, string> = {};
  for (const name of ["linkedin", "portfolio"]) {
    const value = payload.additional?.[name];
    if (value === undefined || value === "") continue;
    try {
      if (typeof value !== "string" || value.length > 2048) throw new Error();
      const url = new URL(value);
      if (!["https:", "http:"].includes(url.protocol)) throw new Error();
      additional[name] = url.toString();
    } catch { fields[name] = "Enter a full URL starting with https:// or http://."; }
  }
  if (Object.keys(fields).length) return Response.json({ error: "Please check the highlighted fields.", fields }, { status: 422 });
  if (payload.jobId !== undefined && (typeof payload.jobId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(payload.jobId))) return invalidField("jobId", "Please select a valid opportunity.");
  const resume = payload.resume;
  if (!resume || typeof resume.fileName !== "string" || resume.fileName.length > 255 || typeof resume.base64 !== "string") return invalidField("resume", "Please attach your resume.");
  const extension = resume.fileName.split(".").pop()?.toLowerCase() || "";
  if (!RESUME_TYPES[extension] || resume.mimeType !== RESUME_TYPES[extension]) return invalidField("resume", "Please upload a PDF, DOC or DOCX resume.");
  if (!resume.base64 || resume.base64.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(resume.base64)) return invalidField("resume", "The resume could not be read. Please upload it again.");
  const bytes = Buffer.from(resume.base64, "base64");
  if (bytes.length > MAX_RESUME_BYTES) return badRequest("Resume is too large. Maximum size is 5 MB.", 413);
  const signatureValid = extension === "pdf" ? bytes.subarray(0, 5).toString() === "%PDF-" : extension === "doc" ? bytes.subarray(0, 8).toString("hex") === "d0cf11e0a1b11ae1" : bytes.subarray(0, 4).toString("hex") === "504b0304";
  if (!signatureValid) return invalidField("resume", "The file doesn't match its format. Please upload a valid PDF, DOC or DOCX.");
  try {
    const response = await careersRequest("careers-apply", { ...(payload.jobId ? { jobId: payload.jobId } : {}), personal, ...(Object.keys(professional).length ? { professional } : {}), ...(education.length ? { education } : {}), ...(Object.keys(additional).length ? { additional } : {}), resume: { fileName: resume.fileName, mimeType: resume.mimeType, base64: resume.base64 } });
    const result = await response.json();
    if (!response.ok || result.success !== true) {
      if (response.status === 422 && result.error?.fields && typeof result.error.fields === "object") {
        const allowed = new Set(["firstName", "lastName", "email", "mobile", "currentLocation", "resume", "jobId", "currentJobTitle", "currentCompany", "totalExperience", "noticePeriod", "skills", "linkedin", "portfolio"]);
        const fieldErrors: Record<string, string> = {};
        for (const [key, message] of Object.entries(result.error.fields)) {
          const name = /^education\.\d+\.(qualification|university|specialization|year|grade)$/.test(key) ? key : key.split(".").pop() || key;
          if ((allowed.has(name) || name.startsWith("education.")) && typeof message === "string") fieldErrors[name] = message.slice(0, 300);
        }
        return Response.json({ error: "Please check your application details.", fields: fieldErrors }, { status: 422 });
      }
      // Do not expose upstream internals or claim success for rejected submissions.
      return badRequest(response.status === 429 ? "Too many attempts. Please wait a few minutes before trying again." : "Your application wasn't accepted. Please check your details or try again later.", response.status === 429 ? 429 : 502);
    }
    return Response.json({ success: true });
  } catch {
    return badRequest("We couldn't confirm your application. Please contact reachus@ccentrik.com before submitting again.", 503);
  }
}
