import type { Metadata, Viewport } from "next";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
  variable: "--font-outfit",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sari Food — Le goût magique ✨ | Commander en ligne à Mbour",
  description:
    "Commandez vos pâtisseries, burgers, tacos, glaces et boissons fraîches chez Sari Food à Mbour. Livraison rapide et paiement Wave / Orange Money.",
};

export const viewport: Viewport = {
  themeColor: "#FF6B00",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" data-scroll-behavior="smooth" className={`${outfit.variable} ${jakarta.variable}`}>
      <body
        suppressHydrationWarning
        className="min-h-screen overflow-x-clip font-body antialiased selection:bg-orange/20 selection:text-orange"
      >
        {children}
      </body>
    </html>
  );
}
