import { useCallback, useEffect, useState } from "react";
import { friendly } from "../lib/errors";

/** Runs an async loader; exposes loading / error / data / reload. */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<{ status: "loading" | "ready" | "error"; data: T | null; error: string }>({ status: "loading", data: null, error: "" });
  const load = useCallback(() => {
    setState((s) => ({ ...s, status: s.data ? "ready" : "loading" }));
    fn().then((data) => setState({ status: "ready", data, error: "" }))
      .catch((e) => setState({ status: "error", data: null, error: friendly(e) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(load, [load]);
  return { ...state, reload: load };
}
