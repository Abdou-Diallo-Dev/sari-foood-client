import Link from "next/link";
import { createPublicClient } from "@/lib/supabase/public";
import { MenuClient } from "./menu-client";
import { MESSAGE_COMMANDES_INDISPONIBLES, restaurantSuspendu } from "@/lib/restaurant-suspendu";
import type { ProduitMenu, ZoneLivraison } from "@/lib/types";

// Désactive le cache statique de Next.js : le menu (produits, images) doit
// toujours refléter l'état courant de la base, sinon les ajouts/modifs
// côté admin ne s'affichent pas ici avant un redéploiement.
export const dynamic = "force-dynamic";

export default async function AccueilPage() {
  const restaurantId = process.env.NEXT_PUBLIC_RESTAURANT_ID;

  if (!restaurantId) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <p className="text-ink-soft">Configuration manquante (NEXT_PUBLIC_RESTAURANT_ID).</p>
      </div>
    );
  }

  if (await restaurantSuspendu(restaurantId)) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="font-display text-2xl font-extrabold text-ink">Sari Food</h1>
        <p className="mt-3 text-ink-soft">{MESSAGE_COMMANDES_INDISPONIBLES}</p>
      </div>
    );
  }

  const supabase = createPublicClient();
  const [{ data: produits }, { data: zonesLivraison }] = await Promise.all([
    supabase
      .from("produits")
      .select("id, nom, prix, actif, categorie_id, image_url, cout_points, categories_produits(nom, pole)")
      .eq("restaurant_id", restaurantId)
      .eq("actif", true)
      .order("nom"),
    supabase
      .from("zones_livraison")
      .select("id, nom, frais")
      .eq("restaurant_id", restaurantId)
      .eq("actif", true)
      .order("nom"),
  ]);

  const zones: ZoneLivraison[] = (zonesLivraison ?? []).map((z) => ({
    id: z.id,
    nom: z.nom,
    frais: Number(z.frais),
  }));

  const produitsMenu: ProduitMenu[] = (produits ?? []).map((p) => ({
    id: p.id,
    nom: p.nom,
    prix: Number(p.prix),
    imageUrl: p.image_url,
    coutPoints: p.cout_points,
    categorie: (p.categories_produits as unknown as { nom: string; pole: string } | null)?.nom ?? "",
    pole: (p.categories_produits as unknown as { nom: string; pole: string } | null)?.pole as
      | "patisserie"
      | "boulangerie"
      | "fastfood",
  }));

  return (
    <div className="mx-auto flex min-w-0 max-w-5xl flex-col gap-6 px-4 py-6">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-2xl font-extrabold text-ink">Sari Food</h1>
          <span className="text-sm text-ink-soft">Commander en ligne</span>
        </div>
        <Link href="/mes-commandes" className="text-sm font-bold text-orange hover:underline">
          Mes commandes
        </Link>
      </header>

      {produitsMenu.length === 0 ? (
        <p className="text-sm text-ink-soft opacity-70">
          Le menu n&apos;est pas disponible pour le moment.
        </p>
      ) : (
        <MenuClient produits={produitsMenu} zonesLivraison={zones} />
      )}
    </div>
  );
}
