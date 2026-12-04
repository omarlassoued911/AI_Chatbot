import type { EmbedRequest, EmbedResponse } from "./protocol.ts";
import { configureLocalEmbedder, embedQuery } from "./runtime.ts";

configureLocalEmbedder();

globalThis.onmessage = (event: MessageEvent<EmbedRequest>) => {
  const request = event.data;
  void embedQuery(request.text)
    .then((result) => {
      const response: EmbedResponse = { id: request.id, ok: true, ...result };
      globalThis.postMessage(response);
    })
    .catch((error: unknown) => {
      const response: EmbedResponse = {
        id: request.id,
        ok: false,
        error: error instanceof Error ? error.message : "The local embedder failed.",
      };
      globalThis.postMessage(response);
    });
};
