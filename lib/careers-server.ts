import "server-only";

const BASE_URL = "https://krkprggumyglcdsnanvh.supabase.co/functions/v1/";

export async function careersRequest(endpoint: "careers-jobs" | "careers-apply", body?: unknown) {
  const key = process.env.CAREERS_API_KEY?.trim();
  if (!key) throw new Error("Careers API is not configured");
  return fetch(`${BASE_URL}${endpoint}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { "X-Careers-Api-Key": key, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    cache: "no-store",
    signal: AbortSignal.timeout(30000),
  });
}
