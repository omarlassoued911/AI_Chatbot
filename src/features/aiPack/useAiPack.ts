import { useEffect, useRef, useState } from "react";
import type { GenerationId } from "../../engines/types.ts";
import { getAiPackStatus, installAiPack, removeAiPack, type AiPackError } from "../../ml/aiPack.ts";
import {
  semanticState,
  setSemanticRetrievalEnabled,
  subscribeSemanticState,
  warmSemanticRetrieval,
  type SemanticState,
} from "../../ml/retrieve.ts";

export type AiPackPhase =
  | { kind: "checking" }
  | { kind: "unsupported" }
  | { kind: "missing"; error?: AiPackError }
  | { kind: "downloading"; percent: number }
  | { kind: "installed" };

export function useAiPack(generation: GenerationId) {
  const [phase, setPhase] = useState<AiPackPhase>({ kind: "checking" });
  const [semantic, setSemantic] = useState<SemanticState>(semanticState());
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => subscribeSemanticState(setSemantic), []);

  useEffect(() => {
    let cancelled = false;
    void getAiPackStatus().then((status) => {
      if (cancelled) return;
      setPhase(status === "installed" ? { kind: "installed" } : { kind: status });
      setSemanticRetrievalEnabled(status === "installed");
    });
    return () => {
      cancelled = true;
      abortRef.current?.abort();
    };
  }, []);

  // Load the model in the background only where it is used, so the first question does not wait.
  useEffect(() => {
    if (phase.kind === "installed" && generation >= 3 && semantic === "idle") warmSemanticRetrieval();
  }, [phase.kind, generation, semantic]);

  async function download() {
    if (abortRef.current) return;
    const controller = new AbortController();
    abortRef.current = controller;
    setPhase({ kind: "downloading", percent: 0 });
    const result = await installAiPack({
      signal: controller.signal,
      onProgress(loaded, total) {
        setPhase({ kind: "downloading", percent: Math.min(100, Math.floor((loaded / total) * 100)) });
      },
    });
    abortRef.current = null;
    if (result.ok) {
      setPhase({ kind: "installed" });
      setSemanticRetrievalEnabled(true);
      return;
    }
    setPhase(result.error === "unsupported" ? { kind: "unsupported" } : { kind: "missing", error: result.error });
  }

  function cancel() {
    abortRef.current?.abort();
  }

  async function remove() {
    setSemanticRetrievalEnabled(false);
    await removeAiPack();
    setPhase({ kind: "missing" });
  }

  function retry() {
    setSemanticRetrievalEnabled(true);
  }

  return { phase, semantic, download, cancel, remove, retry };
}
