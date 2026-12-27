import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { StatutPolling } from "./statut-polling";

type CommandeEnLigne = {
  statut: "en_attente" | "payee" | "echouee" | "expiree";
  commande_id: string | null;
};

export default async function StatutCommandePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = createAdminClient();

  const { data: commandeEnLigne } = await supabase
    .from("commandes_en_ligne")
    .select("statut, commande_id")
    .eq("id", id)
    .maybeSingle<CommandeEnLigne>();

  let numero: number | null = null;
  if (commandeEnLigne?.commande_id) {
    const { data: commande } = await supabase
      .from("commandes")
      .select("numero")
      .eq("id", commandeEnLigne.commande_id)
      .maybeSingle();
    numero = commande?.numero ?? null;
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <StatutPolling enAttente={commandeEnLigne?.statut === "en_attente"} />

      <div className="flex w-full flex-col items-center gap-4 rounded-3xl border border-line bg-surface p-6 shadow-warm-lg">
        {!commandeEnLigne ? (
          <p className="text-sm font-medium text-ink-soft">Commande introuvable.</p>
        ) : commandeEnLigne.statut === "en_attente" ? (
          <>
            <h1 className="font-display text-xl font-black text-ink">
              Vérification du paiement...
            </h1>
            <p className="text-sm text-ink-soft">Merci de patienter quelques instants.</p>
          </>
        ) : commandeEnLigne.statut === "payee" ? (
          <>
            <h1 className="font-display text-2xl font-black text-green">Paiement confirmé !</h1>
            <p className="text-sm text-ink-soft">
              {numero
                ? `Votre commande n°${numero} a été transmise en cuisine.`
                : "Votre commande a été transmise en cuisine."}
            </p>
            <div className="mt-2 flex w-full flex-col gap-2.5 sm:flex-row">
              <a
                href={`/commande/${id}/ticket`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8A00] px-4 py-3 text-center text-sm font-bold text-white shadow-glow transition hover:brightness-105"
              >
                Télécharger le ticket
              </a>
              <Link
                href="/"
                className="flex-1 rounded-2xl border border-line bg-paper px-4 py-3 text-center text-sm font-bold text-ink-soft transition hover:border-orange hover:text-orange"
              >
                Retour à l&apos;accueil
              </Link>
            </div>
          </>
        ) : (
          <>
            <h1 className="font-display text-xl font-black text-red-600">Paiement échoué</h1>
            <p className="text-sm text-ink-soft">
              Le paiement n&apos;a pas abouti. Vous pouvez réessayer depuis l&apos;accueil.
            </p>
            <Link
              href="/"
              className="mt-2 rounded-2xl border border-line bg-paper px-5 py-2.5 text-center text-sm font-bold text-ink-soft transition hover:border-orange hover:text-orange"
            >
              Retour à l&apos;accueil
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
