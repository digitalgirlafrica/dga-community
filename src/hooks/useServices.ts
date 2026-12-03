import { listServices } from "../services/api";
import { useAsync } from "./useAsync";

export function useServices() {
  const { status, data, error, reload } = useAsync(listServices, []);
  return { status, data: data ?? [], error, reload };
}
