// L'état de LegitBy, lu depuis un autre hébergeur. Cette page ne demande rien, ne garde rien et n'écrit nulle part.
const SITE = 'https://legitby.you', en = document.documentElement.lang === 'en';
const T = en ? {
  cherche: 'Checking…', ok: 'Everything is working', okp: 'LegitBy is answering normally.', partie: 'Part of the service is down', partiep: 'The site opens, but some functions do not answer.', detail: 'LegitBy is not working normally', detailp: 'The server answers, but we cannot read its status.',
  panne: 'LegitBy is not answering', pannep: 'The service is down, or your connection is blocking it.\nYou have nothing to do.', hors: 'You are offline', horsp: 'We cannot check LegitBy without a connection.',
  comptes: 'Accounts', avis: 'Reviews', piece: 'ID document check', sauvegarde: 'Last backup', oui: 'Working', non: 'Down', vu: 'Checked at',
} : {
  cherche: 'Vérification en cours…', ok: 'Tout fonctionne', okp: 'LegitBy répond normalement.', partie: 'Une partie du service est en panne', partiep: 'Le site s’ouvre, mais certaines fonctions ne répondent pas.', detail: 'LegitBy ne marche pas normalement', detailp: 'Le serveur répond, mais nous n’arrivons pas à lire son état.',
  panne: 'LegitBy ne répond pas', pannep: 'Le service est en panne, ou votre connexion le bloque.\nVous n’avez rien à faire.', hors: 'Vous êtes hors ligne', horsp: 'Sans connexion, nous ne pouvons pas vérifier LegitBy.',
  comptes: 'Les comptes', avis: 'Les avis', piece: 'Le contrôle des pièces d’identité', sauvegarde: 'La dernière sauvegarde', oui: 'Fonctionne', non: 'En panne', vu: 'Vérifié à',
};
const el = (id) => document.getElementById(id), jour = (d) => d.split('-').reverse().join('/');
const lire = (adresse, plus) => fetch(adresse, { credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(8000), ...plus });

async function verifier() {
  // Notre mot, s'il y en a un. Ce fichier est ici, chez l'autre hébergeur : le lire prouve aussi que la connexion marche.
  let enLigne = true;
  try { const m = await (await lire('message.json')).json(), t = m[en ? 'en' : 'fr']; el('message').hidden = !t; el('message').textContent = t ? `${m.jour}${en ? ':' : '\u00a0:'} ${t}` : ''; } catch { enLigne = false; }
  let r = 'panne', e = null;
  try {
    const rep = await lire(`${SITE}/etat.json`); if (!rep.ok) throw new Error();
    e = await rep.json(); if (typeof e?.comptes !== 'boolean' || typeof e.avis !== 'boolean') throw new Error();
    r = e.comptes && e.avis && e.piece !== false ? 'ok' : 'partie';
  } catch { e = null; try { await lire(`${SITE}/etat.json`, { mode: 'no-cors' }); r = 'detail'; } catch { r = enLigne ? 'panne' : 'hors'; } }
  el('titre').textContent = T[r]; el('phrase').replaceChildren(...T[`${r}p`].split('\n').flatMap((l, i) => (i ? [document.createElement('br'), l] : [l])));
  const lignes = e ? [[T.comptes, e.comptes ? T.oui : T.non], [T.avis, e.avis ? T.oui : T.non], ...(typeof e.piece === 'boolean' ? [[T.piece, e.piece ? T.oui : T.non]] : []), ...(/^\d{4}-\d\d-\d\d$/.test(e.sauvegarde) ? [[T.sauvegarde, jour(e.sauvegarde)]] : [])] : [];
  el('liste').replaceChildren(...lignes.map(([quoi, etat]) => { const d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = quoi; dd.textContent = etat; d.append(dt, dd); return d; })); el('liste').hidden = !lignes.length;
  el('heure').textContent = `${T.vu} ${new Date().toLocaleTimeString(en ? 'en-GB' : 'fr-FR', { hour: '2-digit', minute: '2-digit' })}.`;
}
el('encore').addEventListener('click', () => { el('titre').textContent = T.cherche; verifier(); });
verifier(); setInterval(() => { if (!document.hidden) verifier(); }, 60_000);
