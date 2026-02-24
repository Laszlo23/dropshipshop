const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ?? "http://localhost:9000";
const apiKey = process.env.MEDUSA_ADMIN_API_KEY;

async function adminFetch<T>(path: string, init?: RequestInit): Promise<T> {
  if (!apiKey) {
    throw new Error("MEDUSA_ADMIN_API_KEY is missing for ops dashboard.");
  }

  const response = await fetch(`${backendUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "x-medusa-access-token": apiKey,
      ...(init?.headers ?? {})
    },
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`Admin API ${response.status}: ${await response.text()}`);
  }

  return (await response.json()) as T;
}

export async function fetchForwardingTasks() {
  const data = await adminFetch<{ tasks: any[] }>("/admin/ops/forwarding");
  return data.tasks;
}

export async function fetchFeedRuns() {
  const data = await adminFetch<{ runs: any[] }>("/admin/ops/feeds");
  return data.runs;
}
