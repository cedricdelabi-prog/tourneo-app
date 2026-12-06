import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Découvrir les tournois sportifs | Tourneo",
  description: "Recherchez les tournois sportifs publics par ville, code postal ou discipline, et découvrez les compétitions publiées par les organisateurs Tourneo.",
  alternates: { canonical: "https://www.tourneo.org/decouvrir" },
  robots: { index: process.env.VERCEL_ENV === "production", follow: process.env.VERCEL_ENV === "production" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
