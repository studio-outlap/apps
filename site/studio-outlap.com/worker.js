/**
 * Site studio-outlap.com : pages publiques des apps (politiques de confidentialité).
 *
 * Worker Cloudflare autonome, sans dépendance : à coller tel quel dans le tableau de bord
 * Cloudflare (Workers → studio-outlap-site → Modifier le code), voir site/README.md.
 * Pas de JavaScript dans les pages, aucun cookie, aucune statistique de visite.
 */

const CONTACT = 'contact@studio-outlap.com';
const MAJ_FR = '11 décembre 2026';
const MAJ_EN = 'December 11, 2026';

const page = ({ lang, title, other, body }) => `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
  :root { color-scheme: light dark; }
  body { font: 17px/1.6 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
         max-width: 44rem; margin: 0 auto; padding: 1.5rem 1.25rem 3rem; }
  h1 { font-size: 1.6rem; line-height: 1.25; margin-bottom: .25rem; }
  h2 { font-size: 1.15rem; margin-top: 2rem; }
  .lang { float: right; font-size: .95rem; }
  .meta { opacity: .75; margin-top: 0; }
  a { color: #5b4fd6; }
  @media (prefers-color-scheme: dark) { a { color: #a99cff; } }
</style>
</head>
<body>
<nav class="lang"><a href="${other.href}" hreflang="${other.lang}" lang="${other.lang}">${other.label}</a></nav>
${body}
</body>
</html>`;

const FR = page({
  lang: 'fr',
  title: 'The Five Crowns · Politique de confidentialité',
  other: { href: '/the-five-crowns/privacy', lang: 'en', label: 'English' },
  body: `<h1>Politique de confidentialité<br>The Five Crowns (Les 5 Rois)</h1>
<p class="meta">Studio Outlap · dernière mise à jour : ${MAJ_FR}</p>

<p>The Five Crowns est un compteur de points pour le jeu de cartes Five Crowns.
<strong>L'app ne collecte aucune donnée personnelle et n'envoie rien à personne.</strong></p>

<h2>Ce que l'app enregistre, et où</h2>
<p>Les noms des joueurs, leurs couleurs, les scores, l'historique des parties, vos réglages et,
si vous en ajoutez, les photos des joueurs sont enregistrés <strong>uniquement sur votre
téléphone</strong>, dans l'espace réservé à l'app. Ils ne sont envoyés ni à Studio Outlap,
ni à qui que ce soit d'autre.</p>

<h2>Photos et appareil photo</h2>
<p>L'app vous demande l'accès à l'appareil photo ou à vos photos seulement quand vous choisissez
d'ajouter la photo d'un joueur. La photo choisie est recadrée et gardée sur le téléphone.
Vous pouvez la retirer à tout moment depuis la fiche du joueur.</p>

<h2>Ce que l'app ne fait pas</h2>
<ul>
  <li>aucun compte, aucune inscription ;</li>
  <li>aucune publicité ;</li>
  <li>aucune statistique d'utilisation, aucun traceur, aucun outil d'analyse ;</li>
  <li>aucun partage ni aucune vente de données ;</li>
  <li>aucune connexion à un serveur de Studio Outlap.</li>
</ul>

<h2>Sauvegarde Android</h2>
<p>Si la sauvegarde automatique est activée dans les réglages de votre téléphone, Android peut
inclure les données de l'app dans la sauvegarde de votre compte Google. Cette sauvegarde est
gérée par Google et par vous ; Studio Outlap n'y a pas accès.</p>

<h2>Supprimer vos données</h2>
<p>Désinstaller l'app supprime toutes ses données. Vous pouvez aussi les effacer depuis les
réglages Android (Applications → The Five Crowns → Stockage → Effacer les données),
ou supprimer un joueur ou une partie dans l'app.</p>

<h2>Google Play</h2>
<p>L'app est distribuée par Google Play. Google traite certaines informations pour
l'installation et les mises à jour, selon sa propre
<a href="https://policies.google.com/privacy?hl=fr">règle de confidentialité</a>.</p>

<h2>Enfants</h2>
<p>L'app peut être utilisée en famille. Comme elle ne collecte aucune donnée, elle ne collecte
pas non plus de données concernant les enfants.</p>

<h2>Modifications</h2>
<p>Si cette politique change, la nouvelle version sera publiée sur cette page avec sa date.</p>

<h2>Contact</h2>
<p>Une question ? Écrivez à <a href="mailto:${CONTACT}">${CONTACT}</a>.</p>`,
});

const EN = page({
  lang: 'en',
  title: 'The Five Crowns · Privacy Policy',
  other: { href: '/the-five-crowns/confidentialite', lang: 'fr', label: 'Français' },
  body: `<h1>Privacy Policy<br>The Five Crowns</h1>
<p class="meta">Studio Outlap · last updated: ${MAJ_EN}</p>

<p>The Five Crowns is a score keeper for the Five Crowns card game.
<strong>The app does not collect any personal data and does not send anything to anyone.</strong></p>

<h2>What the app stores, and where</h2>
<p>Player names, colours, scores, game history, your settings and, if you add them, player
photos are stored <strong>only on your phone</strong>, in the app's private storage. They are
never sent to Studio Outlap or to anyone else.</p>

<h2>Photos and camera</h2>
<p>The app asks for access to the camera or to your photos only when you choose to add a
player's photo. The chosen photo is cropped and kept on the phone. You can remove it at any
time from the player's card.</p>

<h2>What the app does not do</h2>
<ul>
  <li>no account, no sign-up;</li>
  <li>no advertising;</li>
  <li>no usage statistics, no trackers, no analytics;</li>
  <li>no sharing or selling of data;</li>
  <li>no connection to any Studio Outlap server.</li>
</ul>

<h2>Android backup</h2>
<p>If automatic backup is turned on in your phone's settings, Android may include the app's data
in your Google account backup. That backup is managed by Google and by you; Studio Outlap has
no access to it.</p>

<h2>Deleting your data</h2>
<p>Uninstalling the app deletes all of its data. You can also clear it from Android settings
(Apps → The Five Crowns → Storage → Clear data), or delete a player or a game in the app.</p>

<h2>Google Play</h2>
<p>The app is distributed through Google Play. Google processes some information for
installation and updates, under its own
<a href="https://policies.google.com/privacy?hl=en">privacy policy</a>.</p>

<h2>Children</h2>
<p>The app can be used by the whole family. Since it collects no data, it collects no data
about children either.</p>

<h2>Changes</h2>
<p>If this policy changes, the new version will be published on this page with its date.</p>

<h2>Contact</h2>
<p>Questions? Write to <a href="mailto:${CONTACT}">${CONTACT}</a>.</p>`,
});

/** Chemin → page. Avec ou sans « / » final. */
export const PAGES = {
  '/the-five-crowns/confidentialite': FR,
  '/the-five-crowns/privacy': EN,
};

const HEADERS = {
  'content-type': 'text/html; charset=utf-8',
  'content-security-policy':
    "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'cache-control': 'public, max-age=3600',
};

export default {
  async fetch(request) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Méthode non autorisée', {
        status: 405,
        headers: { allow: 'GET, HEAD' },
      });
    }
    const url = new URL(request.url);
    const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : url.pathname;
    if (path === '/the-five-crowns') {
      return Response.redirect(`${url.origin}/the-five-crowns/confidentialite`, 302);
    }
    const html = PAGES[path];
    if (!html) {
      return new Response('Page introuvable · Page not found', {
        status: 404,
        headers: { ...HEADERS, 'content-type': 'text/plain; charset=utf-8' },
      });
    }
    return new Response(request.method === 'HEAD' ? null : html, { status: 200, headers: HEADERS });
  },
};
