export type SupplierAck = {
  supplierRef: string;
  accepted: boolean;
  message?: string;
};

// Placeholder parser for supplier ACK files. Adjust to wholesaler format when contract arrives.
export function parseSupplierAckFile(content: string): SupplierAck[] {
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return lines.map((line) => {
    const [supplierRef, status, ...rest] = line.split(",");
    return {
      supplierRef: (supplierRef ?? "").trim(),
      accepted: (status ?? "").trim().toLowerCase() === "ok",
      message: rest.join(",").trim() || undefined
    };
  });
}
