export type ConnectionPhase = "online" | "offline";

export function connectionPhase(online: boolean): ConnectionPhase {
  return online ? "online" : "offline";
}

export function connectionAfter(phase: ConnectionPhase, event: "online" | "offline"): ConnectionPhase {
  const next: ConnectionPhase = event === "online" ? "online" : "offline";
  return next === phase ? phase : next;
}
