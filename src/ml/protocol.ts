export interface EmbedRequest {
  id: number;
  text: string;
}

export interface EmbedSuccess {
  id: number;
  ok: true;
  embedding: number[];
  dimensions: number;
  loadMs: number;
  inferenceMs: number;
  heapBytes: number | null;
  crossOriginIsolated: boolean;
  workerScope: string;
}

export interface EmbedFailure {
  id: number;
  ok: false;
  error: string;
}

export type EmbedResponse = EmbedSuccess | EmbedFailure;
