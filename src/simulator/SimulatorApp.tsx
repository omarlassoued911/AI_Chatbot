import { useEffect, useRef, useState } from "react";
import { evaluateChildMessage } from "../integration/childMessage.ts";
import {
  generationForCompletedIds,
  placeholderGameOrder,
} from "../integration/gameMap.ts";
import { mismatchedGenerationMessage, progressMessage } from "./messages.ts";

interface ResultView {
  accepted: boolean;
  reason: string | null;
  currentGeneration: number;
}

interface PendingSend {
  kind: "advance" | "reset" | "probe";
  sequence: number;
  ids: string[];
}

const buttonClass =
  "inline-flex min-h-11 items-center justify-center rounded-xl border border-navy/15 bg-white px-3 text-start text-sm font-semibold text-navy outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric disabled:opacity-50";

export function SimulatorApp() {
  if (!import.meta.env.DEV) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10 text-navy">
        <h1 className="text-xl font-semibold">Development simulator unavailable</h1>
        <p className="mt-3 text-sm leading-6">
          This page is a local stand-in for the museum website. It is excluded from the production experience.
        </p>
      </main>
    );
  }
  return <SimulatorSession />;
}

function SimulatorSession() {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const sessionId = useRef(`dev-session-${crypto.randomUUID()}`);
  const sequenceRef = useRef(0);
  const pendingRef = useRef<PendingSend | null>(null);
  const [sequence, setSequence] = useState(0);
  const [completed, setCompleted] = useState<string[]>([]);
  const [reportedIds, setReportedIds] = useState<string[]>([]);
  const [reportedGeneration, setReportedGeneration] = useState<number | null>(null);
  const [lastMessage, setLastMessage] = useState<object | null>(null);
  const [result, setResult] = useState<ResultView | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const configuredOrigin = import.meta.env.VITE_MUSEUM_ORIGIN ?? "";
  const pageOrigin = window.location.origin;
  const originMatches = configuredOrigin === pageOrigin;
  const expected = generationForCompletedIds(completed);

  useEffect(() => {
    function onFrameMessage(event: MessageEvent) {
      const frame = frameRef.current?.contentWindow ?? null;
      const decision = evaluateChildMessage({
        data: event.data,
        origin: event.origin,
        source: event.source,
        frame,
        expectedOrigin: pageOrigin,
      });
      if (decision.status === "ignore") return;
      if (decision.status === "reject") {
        setNote(`Ignored an EVOLVE message (${decision.reason}).`);
        return;
      }
      if (decision.status === "ready") {
        setReady(true);
        return;
      }
      if (decision.status === "state") {
        setReportedIds(decision.payload.completedGameIds);
        setReportedGeneration(decision.payload.currentGeneration);
        return;
      }

      setResult({
        accepted: decision.payload.accepted,
        reason: decision.payload.reason,
        currentGeneration: decision.payload.currentGeneration,
      });
      setReportedGeneration(decision.payload.currentGeneration);
      const pending = pendingRef.current;
      pendingRef.current = null;
      if (!decision.payload.accepted || !pending) return;
      sequenceRef.current = pending.sequence;
      setSequence(pending.sequence);
      if (pending.kind === "advance") setCompleted(pending.ids);
      if (pending.kind === "reset") setCompleted([]);
    }

    window.addEventListener("message", onFrameMessage);
    return () => window.removeEventListener("message", onFrameMessage);
  }, [pageOrigin]);

  function post(data: object) {
    const frame = frameRef.current?.contentWindow;
    if (!frame) return;
    frame.postMessage(data, pageOrigin);
    setLastMessage(data);
    setNote(null);
  }

  function sendSnapshot(
    kind: PendingSend["kind"],
    ids: readonly string[],
    nextSequence: number,
    session = sessionId.current,
  ) {
    pendingRef.current = { kind, sequence: nextSequence, ids: [...ids] };
    post(
      progressMessage({
        eventId: `dev-${crypto.randomUUID()}`,
        sessionId: session,
        sequence: nextSequence,
        completedGameIds: ids,
      }),
    );
  }

  function completeNext() {
    const nextId = placeholderGameOrder[completed.length];
    if (!nextId) return;
    sendSnapshot("advance", [...completed, nextId], sequenceRef.current + 1);
  }

  function resendLast() {
    if (!lastMessage) return;
    const frame = frameRef.current?.contentWindow;
    if (!frame) return;
    frame.postMessage(lastMessage, pageOrigin);
  }

  function sendOutOfOrder() {
    const first = placeholderGameOrder[0];
    const ids = completed.length > 0 ? completed : first ? [first] : [];
    sendSnapshot("probe", ids, Math.max(1, sequenceRef.current));
  }

  function sendBadVersion() {
    const body = progressMessage({
      eventId: `dev-${crypto.randomUUID()}`,
      sessionId: sessionId.current,
      sequence: sequenceRef.current + 1,
      completedGameIds: completed,
    });
    post({ ...body, version: 99 });
  }

  function sendMismatched() {
    const first = placeholderGameOrder[0];
    if (!first) return;
    post(
      mismatchedGenerationMessage({
        eventId: `dev-${crypto.randomUUID()}`,
        sessionId: sessionId.current,
        sequence: sequenceRef.current + 1,
        completedGameIds: [first],
      }),
    );
  }

  function sendUnknownGame() {
    sendSnapshot("probe", [...completed, "not-a-museum-game"], sequenceRef.current + 1);
  }

  function sendStaleSnapshot() {
    const first = placeholderGameOrder[0];
    if (!first) return;
    sendSnapshot("probe", [first], sequenceRef.current + 1);
  }

  function sendMalformed() {
    post({
      type: "MUSEUM_PROGRESS_UPDATE",
      version: 1,
      eventId: "bad payload",
      sessionId: sessionId.current,
      sequence: sequenceRef.current + 1,
      sentAt: "not-a-date",
      payload: { completedGameIds: "game-example-1" },
    });
  }

  function sendUnknownType() {
    post({ type: "MUSEUM_UNLOCK", version: 1 });
    setNote("Local note: EVOLVE ignores unknown message types and does not reply.");
  }

  function newVisit() {
    const session = `dev-session-${crypto.randomUUID()}`;
    sessionId.current = session;
    sendSnapshot("reset", [], 1, session);
  }

  return (
    <div className="min-h-svh bg-cloud text-navy">
      <header className="border-b border-gold/70 bg-[#f8efc0]">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-4 sm:px-6">
          <p className="font-mono text-xs font-semibold tracking-wide uppercase">
            DEVELOPMENT SIMULATION — NOT REAL MUSEUM PROGRESS
          </p>
          <h1 className="text-2xl font-semibold">Museum parent simulator</h1>
          <p className="max-w-3xl text-sm leading-6">
            This page is not the museum website. It embeds EVOLVE and sends the
            same placeholder progress messages the museum page will send. The
            ids below are examples from the configurable map, not confirmed
            museum games. No production museum URL is configured.
          </p>
        </div>
      </header>
      <div className="mx-auto grid w-full max-w-6xl items-start gap-4 px-4 py-4 sm:px-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <section className="rounded-2xl border border-navy/10 bg-white p-4" aria-label="Simulator controls">
          <p className="text-sm leading-6">
            Completed placeholder games: {completed.length}. Expected generation
            from the example map: {expected}. The count is not the generation.
          </p>
          <p className="mt-2 text-sm leading-6">
            Example ids: {placeholderGameOrder.join(", ")}.
          </p>
          <p className="mt-2 text-sm leading-6 text-slate">
            {ready ? "EVOLVE sent EVOLVE_READY." : "Waiting for EVOLVE_READY."}{" "}
            {reportedGeneration === null
              ? "EVOLVE has not reported a generation."
              : `EVOLVE reports generation ${reportedGeneration}${
                  reportedIds.length > 0 ? ` for ${reportedIds.join(", ")}` : ""
                }.`}
          </p>
          <p className="mt-2 text-sm leading-6 text-slate">
            {result
              ? `Last result: ${result.accepted ? "accepted" : "rejected"}${result.reason ? ` (${result.reason})` : ""}. Generation ${result.currentGeneration}.`
              : "No progress result yet."}{" "}
            {note}
          </p>
          {originMatches ? (
            <p className="mt-2 text-sm leading-6">
              Trusted origin matches this page: {pageOrigin}. This is the local
              dev server, not a museum origin.
            </p>
          ) : (
            <p className="mt-2 text-sm leading-6" role="alert">
              This page is {pageOrigin}. VITE_MUSEUM_ORIGIN is {configuredOrigin || "not set"}.
              EVOLVE will reject these messages until those origins are exactly the same.
            </p>
          )}
          <div className="mt-4 flex flex-col gap-2">
            <button type="button" className={buttonClass} onClick={completeNext} disabled={completed.length >= placeholderGameOrder.length}>
              Complete next placeholder game
            </button>
            <button type="button" className={buttonClass} onClick={newVisit}>
              Start a new simulated visit
            </button>
            <button type="button" className={buttonClass} onClick={resendLast} disabled={lastMessage === null}>
              Resend the last message
            </button>
            <button type="button" className={buttonClass} onClick={sendOutOfOrder} disabled={sequence < 1}>
              Send an outdated sequence
            </button>
            <button type="button" className={buttonClass} onClick={sendBadVersion}>
              Send an unsupported version
            </button>
            <button type="button" className={buttonClass} onClick={sendMismatched}>
              Send a generation that disagrees with the games
            </button>
            <button type="button" className={buttonClass} onClick={sendUnknownGame}>
              Send an unknown game id
            </button>
            <button type="button" className={buttonClass} onClick={sendStaleSnapshot} disabled={completed.length < 2}>
              Send a smaller snapshot
            </button>
            <button type="button" className={buttonClass} onClick={sendMalformed}>
              Send a malformed payload
            </button>
            <button type="button" className={buttonClass} onClick={sendUnknownType}>
              Send an unknown message type
            </button>
          </div>
        </section>
        <iframe
          ref={frameRef}
          title="EVOLVE"
          src={import.meta.env.BASE_URL}
          className="h-[min(56rem,85vh)] w-full rounded-2xl border border-navy/15 bg-white"
        />
      </div>
    </div>
  );
}
