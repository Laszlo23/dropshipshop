import fs from "node:fs/promises";
import path from "node:path";
import Client from "ssh2-sftp-client";
import { logger } from "../../lib/logger.ts";

type UploadResult = {
  remotePath: string;
  supplierRef: string;
};

function nowStamp() {
  return new Date().toISOString().replaceAll(":", "-");
}

export async function uploadOrderCsv(orderId: string, csv: string): Promise<UploadResult> {
  const remoteDir = process.env.SUPPLIER_SFTP_REMOTE_DIR ?? "/incoming";
  const fileName = `order-${orderId}-${nowStamp()}.csv`;
  const remotePath = `${remoteDir}/${fileName}`;

  const host = process.env.SUPPLIER_SFTP_HOST;
  const username = process.env.SUPPLIER_SFTP_USERNAME;
  const privateKeyPath = process.env.SUPPLIER_SFTP_PRIVATE_KEY_PATH;
  const password = process.env.SUPPLIER_SFTP_PASSWORD;
  const port = Number(process.env.SUPPLIER_SFTP_PORT ?? "22");

  if (!host || !username || (!privateKeyPath && !password)) {
    // Local fallback keeps queue flow testable in dev.
    const localDir = path.resolve(process.cwd(), ".forwarding-outbox");
    await fs.mkdir(localDir, { recursive: true });
    const localPath = path.join(localDir, fileName);
    await fs.writeFile(localPath, csv, "utf8");
    return {
      remotePath: localPath,
      supplierRef: `local:${fileName}`
    };
  }

  const client = new Client();
  try {
    await client.connect({
      host,
      port,
      username,
      privateKey: privateKeyPath ? await fs.readFile(privateKeyPath, "utf8") : undefined,
      password
    });
    await client.put(Buffer.from(csv, "utf8"), remotePath);
    return {
      remotePath,
      supplierRef: fileName
    };
  } catch (error) {
    logger.error("sftp upload failed", {
      order_id: orderId,
      error: error instanceof Error ? error.message : String(error)
    });
    throw error;
  } finally {
    await client.end().catch(() => undefined);
  }
}
