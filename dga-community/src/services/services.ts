import { supabase, supabaseConfigured } from "../lib/supabase";
import type { Service } from "../types";

/** Active service listings. Returns [] when Supabase is not configured yet. */
export async function listServices(): Promise<Service[]> {
  if (!supabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from("services")
    .select("id,title,category,estimated_hours,remote,description,profiles(display_name,country)")
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw new Error(error.message);
  return (data ?? []).map((r: any) => ({
    id: r.id,
    title: r.title,
    category: r.category,
    hours: Number(r.estimated_hours),
    remote: Boolean(r.remote),
    description: r.description,
    providerName: r.profiles?.display_name ?? "DGA member",
    providerCountry: r.profiles?.country ?? null,
  }));
}
