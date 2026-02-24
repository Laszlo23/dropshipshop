import { processPendingForwardingTasks } from "../integrations/forwarding/service.ts";
import { logger } from "../lib/logger.ts";

export default async function forwardingSyncJob() {
  try {
    await processPendingForwardingTasks();
  } catch (error) {
    logger.error("forwarding sync job failed", {
      error: error instanceof Error ? error.message : String(error)
    });
  }
}

export const config = {
  name: "supplier-forwarding-sync",
  schedule: "*/5 * * * *"
};
