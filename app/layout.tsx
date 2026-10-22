import type { Metadata } from "next";
import {
  Baloo_2,
  DM_Serif_Display,
  Fredoka,
  Grandstander,
  Inter,
  Libre_Baskerville,
  Lilita_One,
  Nanum_Pen_Script,
  Outfit,
  Rozha_One,
} from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/lib/session/SessionProvider";

// Only for the handwritten word "perfect" in the entry heading (product owner, 2026-10-16).
const hand = Nanum_Pen_Script({ subsets: ["latin"], weight: "400", variable: "--font-hand" });

const baloo = Baloo_2({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-baloo" });
const inter = Inter({ subsets: ["latin"], weight: ["400", "500"], style: ["normal", "italic"], variable: "--font-inter" });

// Faces for the business names on the cards. Each name gets one that suits the business and the kind of name
// (sample choices for now; the real ones would come with the generated names). Only used for the name, never for the domain.
const brandSoft = Fredoka({ subsets: ["latin"], weight: ["600"], variable: "--font-brand-soft" });
const brandPlay = Grandstander({ subsets: ["latin"], weight: ["700"], variable: "--font-brand-play" });
const brandSign = Rozha_One({ subsets: ["latin"], weight: "400", variable: "--font-brand-sign" });
const brandGeo = Outfit({ subsets: ["latin"], weight: ["600"], variable: "--font-brand-geo" });
const brandDisplay = DM_Serif_Display({ subsets: ["latin"], weight: "400", variable: "--font-brand-display" });
const brandFat = Lilita_One({ subsets: ["latin"], weight: "400", variable: "--font-brand-fat" });
const brandBook = Libre_Baskerville({ subsets: ["latin"], weight: ["700"], variable: "--font-brand-book" });

export const metadata: Metadata = {
  title: "Lyk it? Pik it!",
  description: "Find a name for your business.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${baloo.variable} ${inter.variable} ${hand.variable} ${brandSoft.variable} ${brandPlay.variable} ${brandSign.variable} ${brandGeo.variable} ${brandDisplay.variable} ${brandFat.variable} ${brandBook.variable}`}>
      <body>
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
