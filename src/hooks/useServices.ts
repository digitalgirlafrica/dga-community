import { useCallback, useEffect, useState } from "react";
import { listServices } from "../services/services";
import type { Service } from "../types";

export function useServices() {
  const [state, setState] = useState<{ status: "loading" | "ready" | "error"; data: Service[]; error?: string }>({ status: "loading", data: [] });
  const load = useCallback(() => {
    setState({ status: "loading", data: [] });
    listServices().then((data) => setState({ status: "ready", data }))
      .catch((e: Error) => setState({ status: "error", data: [], error: e.message }));
  }, []);
  useEffect(load, [load]);
  return { ...state, reload: load };
}
