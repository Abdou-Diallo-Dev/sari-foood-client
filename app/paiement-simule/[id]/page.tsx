import { notFound } from "next/navigation";
import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { StatutPolling } from "@/app/commande/[id]/statut-polling";
import { WAVE_PAYMENT_URL } from "@/lib/types";

export default async function ConfirmationCommandePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = createAdminClient();

  const { data: commande } = await supabase
    .from("commandes_en_ligne")
    .select("total, mode_paiement, statut, client_nom, panier, commande_id")
    .eq("id", id)
    .maybeSingle();

  if (!commande) notFound();

  const estEnAttente = commande.statut === "en_attente";
  const estPayee = commande.statut === "payee";
  const estOrangeMoney = commande.mode_paiement === "orange_money";

  let numeroCommande: number | null = null;
  if (commande.commande_id) {
    const { data: c } = await supabase
      .from("commandes")
      .select("numero")
      .eq("id", commande.commande_id)
      .maybeSingle();
    numeroCommande = c?.numero ?? null;
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-6 px-4 py-12 text-center">
      {/* Polling automatique du statut : s'actualise dès que la caisse valide la commande */}
      <StatutPolling enAttente={estEnAttente} />

      <div className="flex w-full flex-col items-center gap-5 rounded-3xl border border-line bg-surface p-6 shadow-warm-lg">
        {estPayee ? (
          <>
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green/15 text-green">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                className="h-8 w-8"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </div>
            <div>
              <h1 className="font-display text-2xl font-black text-ink">Paiement confirmé !</h1>
              <p className="mt-1.5 text-sm text-ink-soft">
                {numeroCommande
                  ? `Votre commande n°${numeroCommande} a été validée et transmise en cuisine.`
                  : "Votre commande a été validée. Merci pour votre achat chez Sari Food."}
              </p>
            </div>

            <div className="mt-1 flex w-full flex-col gap-3 sm:flex-row">
              <a
                href={`/commande/${id}/ticket`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8A00] py-3 font-bold text-white shadow-glow transition hover:brightness-105"
              >
                Télécharger le ticket
              </a>
              <Link
                href="/"
                className="flex-1 rounded-2xl border border-line bg-paper py-3 font-bold text-ink-soft transition hover:border-orange hover:text-orange"
              >
                Retour au menu
              </Link>
            </div>
          </>
        ) : estEnAttente ? (
          <>
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-orange/10 text-orange">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                className="h-8 w-8"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" />
              </svg>
            </div>
            <div>
              <h1 className="font-display text-2xl font-black text-ink">Commande enregistrée</h1>
              <p className="mt-1 text-xs font-medium text-ink-soft">
                Finalisez votre paiement via{" "}
                <strong className="text-ink">
                  {estOrangeMoney ? "Orange Money" : "Wave"}
                </strong>{" "}
                pour lancer la préparation.
              </p>
            </div>

            <div className="w-full rounded-2xl border border-orange/25 bg-gradient-to-br from-orange/10 to-amber-50/60 p-5 text-left">
              <p className="mb-1 text-xs font-extrabold uppercase tracking-wider text-orange">
                Montant à régler
              </p>
              <p className="font-display text-3xl font-black text-ink">
                {Number(commande.total).toLocaleString("fr-FR")} F CFA
              </p>
              <p className="mt-2 text-xs text-ink-soft">
                Bénéficiaire : <strong className="text-ink">Sari Food</strong> ·{" "}
                <span className="font-semibold text-orange">77 956 10 10</span>
              </p>
            </div>

            {estOrangeMoney ? (
              <div className="w-full space-y-2.5 rounded-2xl border border-orange/30 bg-paper p-4 text-left text-xs text-ink-soft">
                <p className="font-display text-sm font-extrabold text-ink">
                  📱 Régler avec Orange Money
                </p>
                <ol className="list-decimal space-y-1.5 pl-4">
                  <li>
                    Effectuez un transfert Orange Money du montant exact vers le{" "}
                    <strong className="text-ink">77 956 10 10</strong> (Sari Food).
                  </li>
                  <li>
                    Restez sur cette page : elle s&apos;actualisera automatiquement dès confirmation
                    par notre caisse.
                  </li>
                </ol>
              </div>
            ) : (
              <>
                <a
                  href={WAVE_PAYMENT_URL}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1DC8FF] py-3.5 text-base font-extrabold text-white shadow-md transition hover:opacity-95 active:scale-[0.98]"
                >
                  <span>Ouvrir l&apos;application Wave</span>
                  <span aria-hidden="true">→</span>
                </a>

                <div className="w-full space-y-2 rounded-2xl bg-paper p-4 text-left text-xs text-ink-soft">
                  <p className="font-bold text-ink">💡 Comment ça se passe ?</p>
                  <ol className="list-decimal space-y-1 pl-4">
                    <li>
                      Cliquez sur le bouton ci-dessus pour ouvrir Wave et payer le montant exact.
                    </li>
                    <li>
                      Revenez sur cette page : elle s&apos;actualisera automatiquement dès
                      confirmation par le restaurant.
                    </li>
                  </ol>
                  <p className="border-t border-line pt-2 text-[11px] text-ink-soft/80">
                    <strong className="text-ink-soft">Sur iPhone :</strong> Si l&apos;App Store
                    s&apos;ouvre au lieu de l&apos;application, faites un{" "}
                    <strong>appui long</strong> sur le bouton ci-dessus et choisissez{" "}
                    <em>« Ouvrir dans Wave »</em>.
                  </p>
                </div>
              </>
            )}
          </>
        ) : (
          <>
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                className="h-8 w-8"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="m15 9-6 6M9 9l6 6" />
              </svg>
            </div>
            <div>
              <h1 className="font-display text-2xl font-black text-ink">Commande non finalisée</h1>
              <p className="mt-1 text-sm text-ink-soft">
                Cette commande n&apos;a pas pu être validée. Vous pouvez passer une nouvelle
                commande.
              </p>
            </div>
            <Link
              href="/"
              className="w-full rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8A00] py-3 font-bold text-white shadow-glow transition hover:brightness-105"
            >
              Retour au menu
            </Link>
          </>
        )}

        {estEnAttente && (
          <Link href="/" className="text-xs font-bold text-ink-soft transition hover:text-orange">
            ← Revenir à l&apos;accueil
          </Link>
        )}
      </div>
    </div>
  );
}
