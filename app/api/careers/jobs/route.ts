import { careersRequest } from "@/lib/careers-server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const response = await careersRequest("careers-jobs");
    const result = await response.json();
    if (!response.ok || result.success !== true || !Array.isArray(result.data?.jobs)) throw new Error("Jobs unavailable");
    return Response.json({ jobs: result.data.jobs }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "We couldn't load opportunities right now. Please try again shortly." }, { status: 503 });
  }
}
