import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/integrations/supabase/client";
import { errorMessage } from "@/lib/format";
import type { PublicSetting } from "@/hooks/use-store-info";

interface ActionOptions<V> {
  run: (vars: V) => Promise<unknown>;
  /** Query keys to refresh once it has worked. */
  refresh?: string[];
  success?: string | ((vars: V) => string);
  onDone?: () => void;
}

/** A mutation that always tells the person whether it worked. */
export function useAction<V = void>({ run, refresh = [], success, onDone }: ActionOptions<V>) {
  const queryClient = useQueryClient();
  return useMutation<unknown, unknown, V>({
    mutationFn: run,
    onSuccess: async (_, vars) => {
      await Promise.all(refresh.map((key) => queryClient.invalidateQueries({ queryKey: [key] })));
      if (success) toast.success(typeof success === "function" ? success(vars) : success);
      onDone?.();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
}

export function useApi<T>(key: string, path: string, enabled = true) {
  return useQuery({ queryKey: [key, path], queryFn: async () => (await api.get(path)) as T, enabled });
}

export function useSettings() {
  const query = useQuery({
    queryKey: ["crm-settings"],
    queryFn: async () => (await api.get("/settings")) as PublicSetting[],
  });
  const get = <T,>(key: string, fallback: T): T => (query.data?.find((s) => s.key === key)?.value ?? fallback) as T;
  return { query, get };
}

export function useSaveSetting<T>(key: string, success = "Saved", onDone?: () => void) {
  return useAction<T>({
    run: (value) => api.put(`/settings/${key}`, { value }),
    refresh: ["crm-settings", "public-settings"],
    success,
    onDone,
  });
}

export function useLowStockLimit(): number {
  const { get } = useSettings();
  return get("inventory_config", { low_stock_threshold: 5 }).low_stock_threshold;
}
