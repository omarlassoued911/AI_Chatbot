import type { ChatMessage } from "../features/chat/types.ts";
import {
  parseStoredConversation,
  toConversationRecord,
} from "./conversationRecord.ts";

const DB_NAME = "evolve";
const DB_VERSION = 1;
const STORE = "conversation";
const KEY = "current";

export async function loadConversation(): Promise<ChatMessage[] | null> {
  if (typeof indexedDB === "undefined") return null;
  try {
    const database = await openDatabase();
    const stored = await requestResult(database.transaction(STORE, "readonly").objectStore(STORE).get(KEY));
    database.close();
    return parseStoredConversation(stored);
  } catch {
    return null;
  }
}

export async function saveConversation(messages: readonly ChatMessage[]): Promise<boolean> {
  if (typeof indexedDB === "undefined") return false;
  try {
    const database = await openDatabase();
    await requestResult(
      database
        .transaction(STORE, "readwrite")
        .objectStore(STORE)
        .put(toConversationRecord(messages), KEY),
    );
    database.close();
    return true;
  } catch {
    return false;
  }
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE)) database.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB open failed"));
  });
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed"));
  });
}
