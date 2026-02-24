type Meta = Record<string, unknown>;

function log(level: "info" | "warn" | "error", message: string, meta?: Meta) {
  const payload = {
    ts: new Date().toISOString(),
    level,
    message,
    ...(meta ? { meta } : {})
  };

  const formatted = JSON.stringify(payload);
  if (level === "error") {
    console.error(formatted);
    return;
  }
  if (level === "warn") {
    console.warn(formatted);
    return;
  }
  console.log(formatted);
}

export const logger = {
  info: (message: string, meta?: Meta) => log("info", message, meta),
  warn: (message: string, meta?: Meta) => log("warn", message, meta),
  error: (message: string, meta?: Meta) => log("error", message, meta)
};
