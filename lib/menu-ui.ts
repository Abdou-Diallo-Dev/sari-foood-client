import type { ProduitMenu } from "./types";

export type CategoryMeta = {
  emoji: string;
  displayTitle: string;
  subtitle: string;
  accentBg: string;
};

function normalize(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function getCategoryMeta(nomCategorie: string, pole?: string): CategoryMeta {
  const n = normalize(nomCategorie || pole || "");

  if (n.includes("burger") || n.includes("snack")) {
    return {
      emoji: "🍔",
      displayTitle: nomCategorie || "Snacks & Burgers",
      subtitle: "Généreux, juteux et grillés à la minute",
      accentBg: "bg-orange/10 text-orange",
    };
  }
  if (n.includes("taco") || n.includes("shawarma") || n.includes("chawarma")) {
    return {
      emoji: "🌮",
      displayTitle: nomCategorie || "Tacos & Shawarmas",
      subtitle: "Galettes dorées, viandes marinées et sauces maison",
      accentBg: "bg-gold/15 text-amber-700",
    };
  }
  if (n.includes("pizza")) {
    return {
      emoji: "🍕",
      displayTitle: nomCategorie || "Pizzas",
      subtitle: "Pâte artisanale, fromage fondant et garnitures fraîches",
      accentBg: "bg-red-500/10 text-red-600",
    };
  }
  if (n.includes("poulet") || n.includes("frit") || n.includes("nugget")) {
    return {
      emoji: "🍗",
      displayTitle: nomCategorie || "Poulet & Fritures",
      subtitle: "Croustillant à l'extérieur, tendre et parfumé à cœur",
      accentBg: "bg-amber-500/15 text-amber-700",
    };
  }
  if (n.includes("crepe")) {
    return {
      emoji: "🥞",
      displayTitle: nomCategorie || "Crêpes",
      subtitle: "Légères, dorées et garnies selon vos envies",
      accentBg: "bg-gold/15 text-amber-700",
    };
  }
  if (n.includes("patisser") || n.includes("gateau")) {
    return {
      emoji: "🍰",
      displayTitle: "Pâtisserie & Douceurs",
      subtitle: "Nos délices fraîchement préparés chaque matin",
      accentBg: "bg-orange/10 text-orange",
    };
  }
  if (n.includes("glace") || n.includes("dessert") || n.includes("sorbet")) {
    return {
      emoji: "🍨",
      displayTitle: nomCategorie || "Glaces & Desserts",
      subtitle: "Douceurs glacées et onctueuses pour vous rafraîchir",
      accentBg: "bg-sky-500/10 text-sky-600",
    };
  }
  if (n.includes("jus") || n.includes("soda") || n.includes("boisson fraiche")) {
    return {
      emoji: "🥤",
      displayTitle: nomCategorie || "Jus Naturels & Sodas",
      subtitle: "Jus locaux pressés et boissons glacées",
      accentBg: "bg-green/10 text-green",
    };
  }
  if (n.includes("cafe") || n.includes("chaud") || n.includes("the") || n.includes("touba")) {
    return {
      emoji: "☕",
      displayTitle: nomCategorie || "Boissons Chaudes",
      subtitle: "Café Touba artisanal, espressos et infusions réconfortantes",
      accentBg: "bg-amber-900/10 text-amber-900",
    };
  }
  if (n.includes("boulang") || n.includes("pain") || n.includes("viennois")) {
    return {
      emoji: "🥐",
      displayTitle: nomCategorie || "Boulangerie Artisanale",
      subtitle: "Pains chauds, croissants dorés et brioches moelleuses",
      accentBg: "bg-gold/15 text-amber-700",
    };
  }
  if (n.includes("fast")) {
    return {
      emoji: "🍔",
      displayTitle: nomCategorie || "Fast-Food & Grillades",
      subtitle: "Recettes généreuses préparées chaudes sur commande",
      accentBg: "bg-orange/10 text-orange",
    };
  }

  return {
    emoji: "🍽️",
    displayTitle: nomCategorie || "Nos Spécialités",
    subtitle: "Préparés avec soin et passion par l'équipe Sari Food",
    accentBg: "bg-orange/10 text-orange",
  };
}

export function getProductDescription(p: ProduitMenu): string {
  const n = normalize(p.nom);
  const cat = normalize(p.categorie);

  if (n.includes("barquette") && n.includes("sale")) {
    return "Assortiment salé croustillant prêt à savourer, servi avec sa sauce.";
  }
  if (n.includes("beignet") && n.includes("creme")) {
    return "Beignet doré et moelleux garni d'une généreuse crème pâtissière.";
  }
  if (n.includes("beignet")) {
    return "Beignet artisanal léger et saupoudré de sucre fin, cuit du jour.";
  }
  if (n.includes("rouleau") || n.includes("buche")) {
    return "Gâteau roulé moelleux à la crème onctueuse et copeaux gourmands.";
  }
  if (n.includes("touba")) {
    return "Café Touba torréfié aux épices traditionnelles, arôme intense.";
  }
  if (n.includes("croissant")) {
    return "Feuilletage pur beurre doré au four, croustillant et fondant.";
  }
  if (n.includes("pain")) {
    return "Cuit au four sur pierre, mie aérée et croûte bien dorée.";
  }
  if (n.includes("burger")) {
    return "Pain brioché moelleux, steak savoureux, fromage fondant et sauce chef.";
  }
  if (n.includes("taco")) {
    return "Galette grillée généreusement garnie, frites dorées et sauce fromagère.";
  }
  if (n.includes("shawarma") || n.includes("chawarma")) {
    return "Viande marinée aux épices, crudités fraîches et sauce ail maison.";
  }
  if (n.includes("pizza")) {
    return "Pâte fraîche étalée à la main, sauce tomate cuisinée et mozzarella.";
  }
  if (n.includes("poulet")) {
    return "Pièces de poulet marinées et panées, dorées à la perfection.";
  }
  if (n.includes("crepe")) {
    return "Crêpe tiède préparée à la minute avec nappage généreux.";
  }
  if (n.includes("glace")) {
    return "Crème glacée onctueuse préparée avec des ingrédients sélectionnés.";
  }
  if (n.includes("jus") || n.includes("bissap") || n.includes("bouye") || n.includes("gingembre")) {
    return "Boisson fraîche maison, 100% naturelle et désaltérante.";
  }

  if (cat.includes("patisser") || p.pole === "patisserie") {
    return "Douceur pâtissière préparée fraîchement chaque jour chez Sari Food.";
  }
  if (cat.includes("boulang") || p.pole === "boulangerie") {
    return "Préparation boulangère artisanale sortie tout droit du fournil.";
  }
  return "Préparé à la commande avec des ingrédients frais de qualité.";
}

export function getProductBadge(
  p: ProduitMenu,
  index: number,
): { label: string; className: string } | null {
  if (p.coutPoints) {
    return {
      label: `🎁 ${p.coutPoints} pts`,
      className: "bg-green text-white shadow-sm",
    };
  }
  const n = normalize(p.nom);
  if (n.includes("creme") || n.includes("burger") || n.includes("taco") || index === 0) {
    return {
      label: "🔥 Populaire",
      className: "bg-gradient-to-r from-[#FF6B00] to-[#F59E0B] text-white shadow-sm",
    };
  }
  if (index % 3 === 1) {
    return {
      label: "✨ Fait maison",
      className: "bg-white/95 text-ink shadow-sm backdrop-blur",
    };
  }
  if (index % 4 === 2) {
    return {
      label: "⭐ Coup de cœur",
      className: "bg-amber-400/95 text-amber-950 shadow-sm",
    };
  }
  return null;
}
