export type ClubGrowth={id:string;nom:string;ville:string;sport:string;description:string;publie:boolean;suspendu:boolean};
export const champsClub="id,nom,ville,sport,description,publie,suspendu";
export const clubVide={nom:"",ville:"",sport:"",description:"",publie:false};
export function normaliserClub(c:Omit<ClubGrowth,"id"|"suspendu">){return{nom:c.nom.trim(),ville:c.ville.trim(),sport:c.sport.trim(),description:c.description.trim(),publie:c.publie===true};}
