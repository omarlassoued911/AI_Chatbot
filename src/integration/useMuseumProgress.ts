import { useEffect, useRef, useState } from "react";
import type { GenerationId } from "../engines/types.ts";
import {
  evolveProgressResult,
  evolveReadyMessage,
  evolveStateMessage,
  postToParent,
  replyOrigin,
} from "./channel.ts";
import { evaluateMuseumMessage, readTrustedOrigins, type RejectReason } from "./protocol.ts";
import { initialProgressState } from "./progressState.ts";

const silentReject = new Set<RejectReason>(["source", "origin", "unconfigured"]);

export function useMuseumProgress() {
  const [state, setState] = useState(initialProgressState);
  const [notice, setNotice] = useState<GenerationId | null>(null);
  const stateRef = useRef(initialProgressState);
  const instanceId = useRef(crypto.randomUUID());
  const [trustedOrigins] = useState(() => readTrustedOrigins());

  useEffect(() => {
    const origins = trustedOrigins;
    if (import.meta.env.DEV && origins.length === 0) {
      console.warn(
        "EVOLVE parent messaging is disabled. Set VITE_MUSEUM_ORIGIN to the embedding page's exact origin. No museum origin is configured.",
      );
    }
    for (const origin of origins) {
      postToParent(window.parent, origin, evolveReadyMessage(instanceId.current));
    }

    function onMessage(event: MessageEvent) {
      const decision = evaluateMuseumMessage({
        data: event.data,
        origin: event.origin,
        source: event.source,
        parent: window.parent,
        self: window,
        trustedOrigins: origins,
        state: stateRef.current,
      });
      if (decision.status === "ignore") return;
      if (decision.status === "reject") {
        if (import.meta.env.DEV && !silentReject.has(decision.reason)) {
          console.warn(`EVOLVE rejected a museum progress message (${decision.reason}).`);
        }
        const destination = replyOrigin(origins, event.origin);
        if (!destination || silentReject.has(decision.reason)) return;
        postToParent(
          window.parent,
          destination,
          evolveProgressResult({
            instanceId: instanceId.current,
            accepted: false,
            reason: decision.reason,
            currentGeneration: stateRef.current.unlockedGeneration,
            evolved: false,
          }),
        );
        return;
      }

      stateRef.current = decision.state;
      setState(decision.state);
      if (decision.evolved) setNotice(decision.state.unlockedGeneration);
      if (import.meta.env.DEV && decision.unknownGameIds.length > 0) {
        console.warn(
          `EVOLVE ignored unknown game ids: ${decision.unknownGameIds.join(", ")}. They did not change the unlocked generation.`,
        );
      }
      const destination = replyOrigin(origins, event.origin);
      if (!destination) return;
      postToParent(
        window.parent,
        destination,
        evolveProgressResult({
          instanceId: instanceId.current,
          accepted: true,
          reason: null,
          currentGeneration: decision.state.unlockedGeneration,
          evolved: decision.evolved,
        }),
      );
      postToParent(
        window.parent,
        destination,
        evolveStateMessage(
          instanceId.current,
          decision.state.unlockedGeneration,
          decision.state.completedGameIds,
          decision.state.completedGames,
        ),
      );
    }

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [trustedOrigins]);

  return {
    unlockedGeneration: state.unlockedGeneration,
    notice,
    dismissNotice() {
      setNotice(null);
    },
    messagingConfigured: trustedOrigins.length > 0,
  };
}
