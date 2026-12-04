type ApplyUpdate = () => Promise<void>;
type Listener = (apply: ApplyUpdate | null) => void;

let applyUpdate: ApplyUpdate | null = null;
const listeners = new Set<Listener>();

export function publishAppUpdate(apply: ApplyUpdate | null) {
  applyUpdate = apply;
  for (const listener of listeners) listener(apply);
}

export function subscribeAppUpdate(listener: Listener) {
  listeners.add(listener);
  listener(applyUpdate);
  return () => {
    listeners.delete(listener);
  };
}
