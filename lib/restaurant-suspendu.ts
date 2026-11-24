import { createAdminClient } from "@/lib/supabase/admin";

export const MESSAGE_COMMANDES_INDISPONIBLES = "Les commandes en ligne sont momentanément indisponibles.";

// Restaurant suspendu par le super admin (ex. mensualité impayée) : plus de
// commande en ligne. En cas d'erreur de lecture on ne bloque pas les clients
// (fail-open) mais on la trace.
export async function restaurantSuspendu(restaurantId: string): Promise<boolean> {
  const { data, error } = await createAdminClient()
    .from("restaurants")
    .select("suspendu")
    .eq("id", restaurantId)
    .maybeSingle();
  if (error) {
    console.error("[restaurantSuspendu]", error.message);
    return false;
  }
  return !!data?.suspendu;
}
