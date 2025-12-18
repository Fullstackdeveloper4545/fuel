import { appConfig, AppConfig } from "@/lib/env";

type EventPayload = {
  type: string;
  ts?: number;
  meta?: Record<string, unknown>;
};

const sendWithBeacon = (url: string, body: string) => {
  if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
    return navigator.sendBeacon(url, new Blob([body], { type: "application/json" }));
  }
  return false;
};

const pickConfig = (config?: AppConfig) => config ?? appConfig;

export const emitEvent = async ({ type, meta = {} }: EventPayload, config?: AppConfig) => {
  const cfg = pickConfig(config);
  const payload = {
    type,
    ts: Date.now(),
    meta,
  };

  if (!cfg.backend.enabled || !cfg.backend.url) {
    // eslint-disable-next-line no-console
    console.log("[event]", payload);
    return;
  }

  const url = `${cfg.backend.url}/api/events`;
  const body = JSON.stringify(payload);

  const beaconSent = sendWithBeacon(url, body);
  if (beaconSent) return;

  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Failed to emit event", error);
  }
};
