export type CareerJob = {
  id: string;
  job_code: string;
  title: string;
  department: string | null;
  location: string | null;
  work_mode: string | null;
  employment_type: string | null;
  experience: string | null;
  description: string | null;
  responsibilities: string[];
  required_skills: string[];
  preferred_skills: string[];
  qualifications: string[];
  benefits: string[];
  deadline: string | null;
};

// Website upload limit; keep client and server validation aligned.
export const MAX_RESUME_BYTES = 5 * 1024 * 1024;
export const RESUME_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};
