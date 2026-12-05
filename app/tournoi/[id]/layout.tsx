import type {ReactNode} from "react";
import {EtatAnnulation} from "@/components/AnnulationTournoi";

export default function Layout({children}:{children:ReactNode}){
 return <EtatAnnulation organisateur>{children}</EtatAnnulation>;
}
