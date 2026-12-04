import { useEffect, useState } from "react";
import {
  browserQuizStorage,
  readStoredAttempts,
  storeAttempt,
  writeStoredAttempts,
  type StoredAttempt,
} from "../../quizzes/store.ts";

export function useQuizAttempts() {
  const [attempts, setAttempts] = useState<StoredAttempt[]>(() => readStoredAttempts(browserQuizStorage()));

  useEffect(() => {
    writeStoredAttempts(browserQuizStorage(), attempts);
  }, [attempts]);

  function saveAttempt(attempt: StoredAttempt) {
    setAttempts((current) => storeAttempt(current, attempt));
  }

  return { attempts, saveAttempt };
}
