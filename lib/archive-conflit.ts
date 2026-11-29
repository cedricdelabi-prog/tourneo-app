/**
 * Backup for the explicit conflict decision "load cloud version".
 * Never upload this archive, never clear it automatically, and never overwrite
 * a previous archive without the organizer deliberately deleting it.
 */
const SUFFIXE = 'tourneo-v2-archive-conflit';

type StockageArchive = Pick<Storage,'getItem'|'setItem'|'removeItem'>;

export function cleArchiveConflit(tournoiId:string, utilisateur:string):string {
  if (!/^[a-zA-Z0-9-]{1,64}$/.test(tournoiId)||!/^[a-zA-Z0-9-]{1,64}$/.test(utilisateur))
    throw new Error('Identifiant de sauvegarde invalide.');
  return `${SUFFIXE}:${utilisateur}:${tournoiId}`;
}
function verifierContenu(texte:string):void {
  let d:Record<string,unknown>;
  try { d=JSON.parse(texte) as Record<string,unknown>; }
  catch { throw new Error('Copie locale illisible. Aucun effacement effectué.'); }
  if (!d||d.version!==2||typeof d.nomTournoi!=='string'||!Array.isArray(d.equipes)||!Array.isArray(d.matchs))
    throw new Error('Copie locale incomplète. Aucun effacement effectué.');
}
export function lireArchiveConflit(stockage:StockageArchive,tournoiId:string,utilisateur:string):string|null {
  const texte=stockage.getItem(cleArchiveConflit(tournoiId,utilisateur));
  if (texte!==null)verifierContenu(texte);
  return texte;
}
export function archiverAvantChargementCloud(stockage:StockageArchive,tournoiId:string,utilisateur:string,texte:string):void {
  verifierContenu(texte);
  const cle=cleArchiveConflit(tournoiId,utilisateur);
  const ancienne=stockage.getItem(cle);
  if(ancienne!==null&&ancienne!==texte)
    throw new Error('Une ancienne copie archivée existe déjà. Téléchargez-la puis supprimez-la avant de remplacer une autre version.');
  if(ancienne===texte)return;
  stockage.setItem(cle,texte);
  if(stockage.getItem(cle)!==texte)
    throw new Error('Archivage local non confirmé. Aucune version n’a été remplacée.');
}
export function supprimerArchiveConflit(stockage:StockageArchive,tournoiId:string,utilisateur:string):void {
  stockage.removeItem(cleArchiveConflit(tournoiId,utilisateur));
}
