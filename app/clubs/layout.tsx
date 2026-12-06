import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Clubs et associations sportives | Tourneo",
  description: "Découvrez les clubs et associations qui utilisent Tourneo, présentez votre structure et organisez gratuitement vos prochains tournois sportifs.",
  alternates: { canonical: "https://www.tourneo.org/clubs" },
  robots: { index: process.env.VERCEL_ENV === "production", follow: process.env.VERCEL_ENV === "production" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
