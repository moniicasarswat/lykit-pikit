import type { Metadata } from "next";
import { Baloo_2, Inter, Nanum_Pen_Script } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/lib/session/SessionProvider";

// Only for the handwritten word "perfect" in the entry heading (product owner, 2026-10-16).
const hand = Nanum_Pen_Script({ subsets: ["latin"], weight: "400", variable: "--font-hand" });

const baloo = Baloo_2({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-baloo" });
// 300 (light) is used only for the "free in" label of the Extension menu.
const inter = Inter({ subsets: ["latin"], weight: ["300", "400", "500"], style: ["normal", "italic"], variable: "--font-inter" });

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
    <html lang="en" className={`${baloo.variable} ${inter.variable} ${hand.variable}`}>
      <body>
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
