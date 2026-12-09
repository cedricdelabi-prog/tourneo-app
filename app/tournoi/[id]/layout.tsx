import type {ReactNode} from "react";
import AccesOutilsTournoi from "@/components/AccesOptionExpert";
import {EtatAnnulation} from "@/components/AnnulationTournoi";

export default function Layout({children}:{children:ReactNode}){
 return <EtatAnnulation organisateur><AccesOutilsTournoi>{children}</AccesOutilsTournoi></EtatAnnulation>;
}
