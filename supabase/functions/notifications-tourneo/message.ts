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
  const html = '<div style="background:#f1f6f8;padding:28px 12px;font-family:Arial,Helvetica,sans-serif;color:#183347">' +
    '<div style="max-width:580px;margin:auto;border-radius:16px;overflow:hidden;background:#fff;border:1px solid #d9e6e9">' +
    '<div style="background:#102d49;padding:26px 30px;color:#fff">' +
    '<strong style="font-size:25px;letter-spacing:2px;color:#45e2dc">TOURNEO</strong>' +
    '<p style="margin:18px 0 8px;font-size:11px;letter-spacing:2px;color:#cce6eb">' + escape(t.etiquette) + '</p>' +
    '<h1 style="margin:0;font-size:23px;line-height:1.35;color:#fff">' + escape(titre) + '</h1></div>' +
    '<div style="padding:27px 30px"><p style="font-size:15px">' + escape(t.info) + '</p>' +
    '<div style="background:#effafa;border-left:4px solid #13a8a6;border-radius:0 8px 8px 0;padding:16px;font-size:16px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere">' + escape(message) + '</div>' +
    '<p style="margin:30px 0"><a href="' + escape(lien) + '" style="background:#087d82;color:#fff;text-decoration:none;padding:14px 22px;border-radius:8px;font-weight:bold;display:inline-block">' + escape(t.voir) + '</a></p>' +
    '<p style="font-size:14px;color:#536d7a">' + escape(t.equipe) + '</p></div>' +
    '<div style="background:#f7fafb;padding:18px 30px;border-top:1px solid #e3ebee;font-size:12px;line-height:1.7;color:#607785">' +
    escape(t.bas) + ' <a style="color:#087d82" href="' + escape(preferences) + '">' + escape(t.prefs) + '</a>.</div></div></div>';
  return { subject:sujet, text, html, pushTitle:'Tourneo · ' + (nom || t.etiquette), pushBody:message.replace(/\s+/g,' ').slice(0,165) };
}
