import { useEffect, useState } from "react";
import { subscribeAppUpdate } from "./updates.ts";

export function useAppUpdate() {
  const [apply, setApply] = useState<(() => Promise<void>) | null>(null);

  useEffect(() => subscribeAppUpdate(setApply), []);

  return apply;
}
