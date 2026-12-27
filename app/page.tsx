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
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-4 py-12 text-center">
        <div className="rounded-3xl border border-line bg-surface p-8 shadow-warm">
          <p className="font-display text-lg font-bold text-ink">
            Configuration manquante (NEXT_PUBLIC_RESTAURANT_ID).
          </p>
        </div>
      </div>
    );
  }

  if (await restaurantSuspendu(restaurantId)) {
    return (
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-4 py-12 text-center">
        <div className="rounded-3xl border border-line bg-surface p-8 shadow-warm">
          <h1 className="font-display text-2xl font-black text-ink">
            Sari <span className="text-orange">Food</span>
          </h1>
          <p className="mt-3 text-sm font-medium text-ink-soft">
            {MESSAGE_COMMANDES_INDISPONIBLES}
          </p>
        </div>
      </div>
    );
  }

  const supabase = createPublicClient();
  const [{ data: produits }, { data: zonesLivraison }] = await Promise.all([
    supabase
      .from("produits")
      .select(
        "id, nom, prix, actif, categorie_id, image_url, cout_points, categories_produits(nom, pole)",
      )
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

  if (produitsMenu.length === 0) {
    return (
      <div className="mx-auto flex min-h-screen max-w-4xl flex-col gap-6 px-4 py-10">
        <header className="flex items-center justify-between rounded-3xl border border-line bg-surface px-5 py-4 shadow-warm">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/sari-logo.png" alt="Sari Food" className="h-9 w-auto object-contain" />
            <span className="font-display text-xl font-black text-ink">
              Sari <span className="text-orange">Food</span>
            </span>
          </div>
          <Link
            href="/mes-commandes"
            className="rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8A00] px-4 py-2 text-sm font-bold text-white shadow-glow"
          >
            Mes Commandes 🛍️
          </Link>
        </header>
        <div className="rounded-3xl border border-line bg-surface p-10 text-center shadow-warm">
          <p className="font-display text-lg font-bold text-ink">
            Le menu est en cours de préparation 🍽️
          </p>
          <p className="mt-1 text-sm text-ink-soft">
            Revenez dans quelques instants pour découvrir nos délices du jour !
          </p>
        </div>
      </div>
    );
  }

  return <MenuClient produits={produitsMenu} zonesLivraison={zones} />;
}
