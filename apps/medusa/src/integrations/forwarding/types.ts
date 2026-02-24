export type ForwardingTaskStatus =
  | "pending"
  | "processing"
  | "forwarded"
  | "retry_scheduled"
  | "failed";

export type ForwardingPayloadItem = {
  sku: string;
  title: string;
  quantity: number;
  unit_price: number;
};

export type ForwardingPayload = {
  order_id: string;
  email?: string;
  shipping: Record<string, unknown>;
  currency_code: string;
  total: number;
  items: ForwardingPayloadItem[];
};

export type ForwardingTask = {
  id: string;
  order_id: string;
  status: ForwardingTaskStatus;
  attempt_count: number;
  last_error?: string;
  supplier_ref?: string;
  export_path?: string;
  payload: ForwardingPayload;
  next_retry_at?: string;
  created_at: string;
  updated_at: string;
};
