export type Alerte = { langue?: string | null; message?: string | null; nom_tournoi?: string | null; type?: string | null };
const escape = (s: string) => s.replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]!));
const clean = (s: unknown, max: number) => typeof s === 'string'
  ? s.replace(/\r\n?/g,'\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g,' ').trim().slice(0,max) : '';

export function formaterAlerte(a: Alerte, lien: string, site: string) {
  const langues = {
    fr: { objet:'Une information sur votre tournoi', info:'Voici votre nouvelle information sportive :', repli:'Une nouvelle information vous attend dans Tourneo.', voir:'Voir dans Tourneo', prefs:'Gérer mes alertes', bas:'Vous recevez cet e-mail car vous avez activé les alertes sportives Tourneo.', etiquette:'ALERTE SPORTIVE', equipe:'L’équipe Tourneo' },
    en: { objet:'Tournament update', info:'Here is your latest sports update:', repli:'A new update is waiting for you in Tourneo.', voir:'Open Tourneo', prefs:'Manage sports alerts', bas:'You received this email because you enabled Tourneo sports alerts.', etiquette:'SPORTS ALERT', equipe:'The Tourneo team' },
    nl: { objet:'Toernooi-update', info:'Dit is je laatste sportmelding:', repli:'Er staat een nieuwe melding klaar in Tourneo.', voir:'Open Tourneo', prefs:'Sportmeldingen beheren', bas:'Je ontvangt deze e-mail omdat je sportmeldingen hebt ingeschakeld.', etiquette:'SPORTMELDING', equipe:'Het Tourneo-team' },
    de: { objet:'Neuigkeiten zu deinem Turnier', info:'Deine aktuelle Sportmeldung:', repli:'Es gibt eine neue Mitteilung in Tourneo.', voir:'Tourneo öffnen', prefs:'Benachrichtigungen verwalten', bas:'Du erhältst diese E-Mail, weil du Sportmeldungen aktiviert hast.', etiquette:'SPORTMELDUNG', equipe:'Das Tourneo-Team' },
  };
  const lang = a.langue === 'en' || a.langue === 'nl' || a.langue === 'de' ? a.langue : 'fr';
  const t = langues[lang];
  const nom = clean(a.nom_tournoi,80);
  const message = clean(a.message,900) || t.repli;
  const titre = nom || t.objet;
  const sujet = 'Tourneo · ' + t.objet + (nom ? ' · ' + nom : '');
  const preferences = site + '/profil';
  const text = t.etiquette + '\n\n' + titre + '\n\n' + t.info + '\n' + message +
    '\n\n' + t.voir + ' : ' + lien + '\n\n' + t.bas + '\n' + t.prefs + ' : ' + preferences + '\n\n' + t.equipe;
  const logo = site + '/tourneo-officiel.png';
  const preheader = escape(message.replace(/\s+/g,' ').slice(0,115));
  const html = '<!doctype html><html lang="' + lang + '"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>' +
    '<body style="margin:0;padding:0;background-color:#eef3fa;font-family:Arial,Helvetica,sans-serif;color:#111c32;-webkit-text-size-adjust:100%">' +
    '<div style="display:none;font-size:1px;color:#eef3fa;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden">' + preheader + '</div>' +
    '<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;background:#eef3fa"><tr><td align="center" style="padding:28px 12px">' +
    '<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="width:100%;max-width:600px;border-collapse:separate;border-spacing:0;border:1px solid #d6e1f2;border-radius:18px;overflow:hidden;background:#ffffff">' +
    '<tr><td align="center" bgcolor="#080f20" style="background:#080f20;padding:30px 26px 27px;text-align:center">' +
    '<img src="' + escape(logo) + '" alt="Tourneo — Créez. Jouez. Gagnez." width="100" height="100" style="display:block;width:100px;height:100px;max-width:100%;object-fit:contain;margin:0 auto 15px;border-radius:24px;border:0" />' +
    '<div style="font-size:25px;font-weight:800;letter-spacing:2px;color:#ffffff">TOURNEO</div>' +
    '<div style="font-size:12px;letter-spacing:1px;color:#8ce6ff;padding-top:5px">Créez. Jouez. Gagnez.</div>' +
    '</td></tr><tr><td bgcolor="#ffffff" style="background:#ffffff;padding:32px 30px 20px">' +
    '<div style="font-size:11px;font-weight:800;letter-spacing:2px;color:#086cdf;text-transform:uppercase;padding-bottom:15px">' + escape(t.etiquette) + '</div>' +
    '<h1 style="font-size:25px;font-weight:800;line-height:1.3;color:#080f20;margin:0 0 18px">' + escape(titre) + '</h1>' +
    '<p style="font-size:15px;line-height:1.6;color:#41526c;margin:0 0 18px">' + escape(t.info) + '</p>' +
    '<div style="font-size:16px;line-height:1.65;font-weight:500;white-space:pre-wrap;overflow-wrap:anywhere;background:#eff5ff;border-left:4px solid #086cdf;border-radius:0 10px 10px 0;padding:17px 18px;color:#111c32">' + escape(message) + '</div>' +
    '<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 12px;border-collapse:separate"><tr>' +
    '<td align="center" bgcolor="#086cdf" style="border-radius:10px;background:#086cdf"><a href="' + escape(lien) + '" style="display:inline-block;padding:15px 25px;border:1px solid #086cdf;border-radius:10px;font-size:15px;line-height:18px;font-weight:800;color:#ffffff;text-decoration:none">' + escape(t.voir) + '</a></td>' +
    '</tr></table>' +
    '<p style="font-size:13px;color:#64748b;line-height:1.6;margin:12px 0 18px">' + escape(t.equipe) + '</p>' +
    '</td></tr><tr><td bgcolor="#f5f8fd" style="background:#f5f8fd;border-top:1px solid #dbe4f1;padding:21px 30px;font-size:12px;line-height:1.7;color:#61718c">' +
    '<p style="margin:0 0 8px">' + escape(t.bas) + '</p>' +
    '<a style="font-weight:700;color:#086cdf;text-decoration:underline" href="' + escape(preferences) + '">' + escape(t.prefs) + '</a>' +
    '<span style="color:#94a3b8"> · </span><a style="color:#086cdf;text-decoration:underline" href="' + escape(site) + '">Tourneo</a>' +
    '</td></tr></table></td></tr></table></body></html>';
  return { subject:sujet, text, html, pushTitle:'Tourneo · ' + (nom || t.etiquette), pushBody:message.replace(/\s+/g,' ').slice(0,165) };
}
