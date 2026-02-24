import type { ForwardingPayload } from "./types.ts";

function escapeCsv(value: string) {
  if (value.includes(",") || value.includes("\"") || value.includes("\n")) {
    return `"${value.replaceAll("\"", "\"\"")}"`;
  }
  return value;
}

export function buildWholesalerCsv(payload: ForwardingPayload): string {
  const header = [
    "order_id",
    "customer_email",
    "currency",
    "total",
    "shipping_json",
    "sku",
    "title",
    "quantity",
    "unit_price"
  ];

  const rows = payload.items.map((item) =>
    [
      payload.order_id,
      payload.email ?? "",
      payload.currency_code,
      String(payload.total),
      JSON.stringify(payload.shipping),
      item.sku,
      item.title,
      String(item.quantity),
      String(item.unit_price)
    ]
      .map((entry) => escapeCsv(entry))
      .join(",")
  );

  return [header.join(","), ...rows].join("\n");
}
