import { useEffect, useState } from "react";
import { connectionAfter, connectionPhase, type ConnectionPhase } from "./connection.ts";

export function useConnection(): ConnectionPhase {
  const [phase, setPhase] = useState<ConnectionPhase>(() =>
    connectionPhase(typeof navigator === "undefined" ? true : navigator.onLine),
  );

  useEffect(() => {
    function online() {
      setPhase((current) => connectionAfter(current, "online"));
    }
    function offline() {
      setPhase((current) => connectionAfter(current, "offline"));
    }
    window.addEventListener("online", online);
    window.addEventListener("offline", offline);
    return () => {
      window.removeEventListener("online", online);
      window.removeEventListener("offline", offline);
    };
  }, []);

  return phase;
}
