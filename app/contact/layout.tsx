import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Contact et assistance Tourneo",
  description: "Contactez l’équipe Tourneo pour une question sur votre tournoi, une suggestion, un problème technique ou une demande liée à votre association.",
  alternates: { canonical: "https://www.tourneo.org/contact" },
  robots: { index: process.env.VERCEL_ENV === "production", follow: process.env.VERCEL_ENV === "production" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
