import { revalidatePath } from "next/cache";
import { fetchFeedRuns, fetchForwardingTasks } from "@/lib/admin-ops";
import { Button } from "@/components/ui/button";

const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ?? "http://localhost:9000";
const apiKey = process.env.MEDUSA_ADMIN_API_KEY;

async function runForwardingQueue() {
  "use server";
  if (!apiKey) return;
  await fetch(`${backendUrl}/admin/ops/forwarding`, {
    method: "POST",
    headers: {
      "x-medusa-access-token": apiKey
    }
  });
  revalidatePath("/admin/ops");
}

async function retryForwardingTask(formData: FormData) {
  "use server";
  if (!apiKey) return;
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await fetch(`${backendUrl}/admin/ops/forwarding/${id}/retry`, {
    method: "POST",
    headers: {
      "x-medusa-access-token": apiKey
    }
  });
  revalidatePath("/admin/ops");
}

export default async function OpsPage() {
  let tasks: any[] = [];
  let runs: any[] = [];
  let loadError: string | null = null;

  try {
    [tasks, runs] = await Promise.all([fetchForwardingTasks(), fetchFeedRuns()]);
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Unable to load ops data.";
  }

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">Ops dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Forwarding queue, retries, and supplier feed run status.
        </p>
      </div>

      {loadError ? (
        <p className="rounded border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-200">
          {loadError}
        </p>
      ) : null}

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Forwarding queue</h2>
          <form action={runForwardingQueue}>
            <Button type="submit" size="sm">
              Run queue now
            </Button>
          </form>
        </div>
        <div className="overflow-x-auto rounded-lg border border-white/10">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/5 text-muted-foreground">
              <tr>
                <th className="px-3 py-2">Order</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Attempts</th>
                <th className="px-3 py-2">Last error</th>
                <th className="px-3 py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id} className="border-t border-white/10">
                  <td className="px-3 py-2 font-mono text-xs">{task.order_id}</td>
                  <td className="px-3 py-2">{task.status}</td>
                  <td className="px-3 py-2">{task.attempt_count}</td>
                  <td className="px-3 py-2 text-rose-200">{task.last_error ?? "-"}</td>
                  <td className="px-3 py-2">
                    <form action={retryForwardingTask}>
                      <input type="hidden" name="id" value={task.id} />
                      <Button type="submit" size="sm" variant="outline">
                        Retry
                      </Button>
                    </form>
                  </td>
                </tr>
              ))}
              {!tasks.length ? (
                <tr>
                  <td className="px-3 py-4 text-muted-foreground" colSpan={5}>
                    No forwarding tasks found.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Feed runs</h2>
        <div className="overflow-x-auto rounded-lg border border-white/10">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/5 text-muted-foreground">
              <tr>
                <th className="px-3 py-2">Type</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Source</th>
                <th className="px-3 py-2">Error</th>
                <th className="px-3 py-2">Updated</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((run) => (
                <tr key={run.id} className="border-t border-white/10">
                  <td className="px-3 py-2">{run.run_type}</td>
                  <td className="px-3 py-2">{run.status}</td>
                  <td className="px-3 py-2">{run.source ?? "-"}</td>
                  <td className="px-3 py-2 text-rose-200">{run.error ?? "-"}</td>
                  <td className="px-3 py-2">{String(run.updated_at ?? "")}</td>
                </tr>
              ))}
              {!runs.length ? (
                <tr>
                  <td className="px-3 py-4 text-muted-foreground" colSpan={5}>
                    No feed runs found.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
