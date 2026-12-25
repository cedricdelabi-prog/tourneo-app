import {FournisseurExperience} from "@/components/ExperienceTourneo";
import AppareilTourneo from "@/components/AppareilTourneo";
import DemandeAvisTourneo from '@/components/DemandeAvisTourneo';
import PiedLegalTourneo from '@/components/PiedLegalTourneo';
import AlertesAndroidCompte from '@/components/AlertesAndroidCompte';
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./navigation.css";
import BulleContactTourneo from "@/components/BulleContactTourneo";
import AccessibiliteCompte from "@/components/AccessibiliteCompte";
import AccessibiliteUniverselle from "@/components/AccessibiliteUniverselle";
import LangueCompte from "@/components/LangueCompte";
import OfflineV2 from "@/components/OfflineV2";
import { Toaster } from "react-hot-toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Tourneo",
  description:
    "Créez, organisez et suivez facilement vos tournois sportifs avec Tourneo.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="tourneo-arena min-h-full flex flex-col">
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 2500,
            style: {
              background: "#111827",
              color: "#fff",
              border: "1px solid #2563eb",
            },
          }}
        />

        <FournisseurExperience>
        <AppareilTourneo />
        <AccessibiliteCompte />
        <AccessibiliteUniverselle />
        <OfflineV2 />
        <LangueCompte /><AlertesAndroidCompte />
        {children}
        <DemandeAvisTourneo />
        <PiedLegalTourneo />
        <BulleContactTourneo version={(process.env.VERCEL_GIT_COMMIT_SHA || "v2-2026-12-23").slice(0,40)} />
        </FournisseurExperience>
      </body>
    </html>
  );
}