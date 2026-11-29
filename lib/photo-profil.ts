/**
 * Prepare an avatar for mobile upload. The camera can produce multi-megabyte
 * photos or HEIC/HEIF files that the storage preview does not display reliably.
 * Keep small JPEG/PNG/WebP images and animated GIFs unchanged.
 */
export const TAILLE_AVATAR_MAX = 5 * 1024 * 1024;
const TAILLE_PHOTO_SOURCE_MAX = 30 * 1024 * 1024;
const FORMATS_DIRECTS = new Set(['image/jpeg','image/png','image/webp']);
const FORMATS_CONVERTIBLES = new Set(['image/jpeg','image/png','image/webp','image/heic','image/heif']);

export async function preparerPhotoProfil(fichier: File): Promise<File> {
  const type = fichier.type.toLowerCase();
  if(type==='image/gif'){
    if(fichier.size>TAILLE_AVATAR_MAX)throw new Error('Ce GIF dépasse 5 Mo. Choisissez un GIF plus léger.');
    return fichier; // Never remove GIF animation.
  }
  if(!FORMATS_CONVERTIBLES.has(type))
    throw new Error('Format non pris en charge. Utilisez une photo JPG, PNG, WebP ou HEIC.');
  if(fichier.size<=TAILLE_AVATAR_MAX && FORMATS_DIRECTS.has(type))return fichier;
  if(fichier.size>TAILLE_PHOTO_SOURCE_MAX)
    throw new Error('Cette photo dépasse 30 Mo. Choisissez une photo moins volumineuse.');

  const url=URL.createObjectURL(fichier);
  try{
    const photo=await new Promise<HTMLImageElement>((resolve,reject)=>{
      const img=new Image();
      img.onload=()=>resolve(img);
      img.onerror=()=>reject(new Error('Photo illisible. Sur iPhone, essayez le format « Le plus compatible » dans les réglages de l’appareil photo.'));
      img.src=url;
    });
    const largeur=photo.naturalWidth || photo.width, hauteur=photo.naturalHeight || photo.height;
    if(!Number.isFinite(largeur)||!Number.isFinite(hauteur)||largeur<=0||hauteur<=0)
      throw new Error('Dimensions de photo invalides.');
    const ratio=Math.min(1,1600/Math.max(largeur,hauteur));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(largeur*ratio));
    canvas.height=Math.max(1,Math.round(hauteur*ratio));
    const contexte=canvas.getContext('2d');
    if(!contexte)throw new Error('Impossible de préparer la photo sur cet appareil.');
    // Make transparent PNG backgrounds white instead of black after JPEG conversion.
    contexte.fillStyle='#ffffff';
    contexte.fillRect(0,0,canvas.width,canvas.height);
    contexte.drawImage(photo,0,0,canvas.width,canvas.height);
    const encoder=(qualite:number)=>new Promise<Blob>((resolve,reject)=>
      canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Conversion de la photo impossible.')),'image/jpeg',qualite));
    let resultat=await encoder(.85);
    if(resultat.size>TAILLE_AVATAR_MAX)resultat=await encoder(.65);
    if(resultat.size>TAILLE_AVATAR_MAX)throw new Error('Cette photo reste trop volumineuse après compression.');
    return new File([resultat],'photo-profil-tourneo.jpg',{type:'image/jpeg',lastModified:Date.now()});
  } finally { URL.revokeObjectURL(url); }
}
