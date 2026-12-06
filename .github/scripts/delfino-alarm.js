// Delfino-Alarm: schickt eine Push-Nachricht, wenn ein Tier ohne Betreuung fast tot ist.
// Die App legt dafuer pro Geraet einen Zeitpunkt in Firestore ab (Teil-Dokumente delfialarm00, 01, …).
// Gesendet wird, wenn der Zeitpunkt erreicht ist (spaetestens 24 h vor dem Tod) und die App seit mindestens 10 min zu ist;
// eine zweite Nachricht, wenn es weniger als 8 h bis zum Tod sind. GitHub startet die Action oft nur alle paar Stunden – daher der Vorlauf.
const webpush = require('web-push');
const PUBLIC_KEY = 'BEY7sz7g93OVSSjAe1e47oE6U7hS5WfJasH1UI1A_4zu-kxMblnKALCW76WWfz-IYXHrlzpKEmBgi3MhNMUSkaU';
const BASE = 'https://firestore.googleapis.com/v1/projects/posmaster-1fb94/databases/(default)/documents/sync/';
const KEY = 'key=AIzaSyDmYVHhpwJ13MAD28G8BEcIX_M0HEXFme0';
const NAMES = ['Delfino', 'Orki', 'Schildi', 'Hamsti'];
const IDLE_MS = 10 * 60 * 1000;
async function loadDoc(id) {
  const r = await fetch(BASE + id + '?' + KEY, { cache: 'no-store' });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('Firestore ' + r.status);
  const d = await r.json(); return { id, data: JSON.parse(d.fields.data.stringValue), ut: d.updateTime };
}
async function save(doc, data) {
  const r = await fetch(BASE + doc.id + '?' + KEY + '&currentDocument.updateTime=' + encodeURIComponent(doc.ut), { method: 'PATCH', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: { data: { stringValue: JSON.stringify(data) } } }) });
  return r.ok;
}
async function logSent(items) {   // gesendete Alarme in die Statistik (sync/delfisJJMMnn), damit man Senden und Ankommen vergleichen kann
  const d = new Date(), prefix = 'delfis' + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0');
  for (let p = 0; p < 100; p++) {
    const id = prefix + String(p).padStart(2, '0'); let full = false;
    for (let tries = 0; tries < 4; tries++) {
      const doc = await loadDoc(id), data = doc ? doc.data : {};
      if (data.full) { full = true; break; }
      const next = Object.assign({}, data, { r: (Array.isArray(data.r) ? data.r : []).concat(items) });
      if (JSON.stringify(next).length > 45000) { full = true; break; }
      const pre = doc ? '&currentDocument.updateTime=' + encodeURIComponent(doc.ut) : '&currentDocument.exists=false';
      const w = await fetch(BASE + id + '?' + KEY + pre, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: { data: { stringValue: JSON.stringify(next) } } }) });
      if (w.ok) return;
    }
    if (!full) return;
  }
}
(async () => {
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!priv) throw new Error('Secret GAMES_VAPID_PRIVATE_KEY fehlt (Repo → Settings → Secrets and variables → Actions)');
  webpush.setVapidDetails('https://elitepole92.github.io/Games/', PUBLIC_KEY, priv);
  const now = Date.now(); let sent = 0, dead = 0, due = 0; const tx = [];
  for (let p = 0; p < 100; p++) {
    const id = 'delfialarm' + String(p).padStart(2, '0'); let doc = await loadDoc(id);
    if (!doc) break;
    const list = Array.isArray(doc.data.a) ? doc.data.a : [];
    // 1. Nachricht: Zeitpunkt erreicht (spaetestens 24 h vor dem Tod). 2. Nachricht: weniger als 8 h bis zum Tod.
    const idle = (x) => now - (x.u || 0) >= IDLE_MS;
    const first = (x) => x.at && !x.s && x.at <= now && idle(x);
    const last = (x) => x.s && !x.s2 && x.d && x.d > now && x.d - now < 8 * 3600000 && idle(x);
    const todo = list.filter((x) => first(x) || last(x));
    const done = new Set(), done2 = new Set(), gone = new Set();
    for (const x of todo) {
      due++;
      const nm = NAMES[x.sp] || 'Delfino', h = x.d ? Math.round((x.d - now) / 3600000) : 0, isLast = !first(x);
      const body = isLast ? 'Letzte Chance! In ' + Math.max(1, h) + ' Stunden ist es zu spaet.'
        : h >= 2 ? 'Ohne dich haelt er nur noch etwa ' + h + ' Stunden durch.' : 'Es geht ihm richtig schlecht – schau schnell nach ihm.';
      const payload = JSON.stringify({ title: nm + ' braucht dich!', body: body.replace('haelt', 'hält').replace('spaet', 'spät'), url: './', tag: 'delfino-alarm', id: x.id, sp: x.sp, kind: isLast ? 'letzte' : 'alarm' });
      try { await webpush.sendNotification({ endpoint: x.e, keys: x.k }, payload, { TTL: 6 * 3600 }); (isLast ? done2 : done).add(x.id); sent++; tx.push({ v: 'alarm', e: 'pushtx', sp: x.sp, id: x.id, x: isLast ? 'letzte' : 'alarm', h, at: Date.now() }); }
      catch (e) { if (e.statusCode === 404 || e.statusCode === 410) { gone.add(x.id); dead++; } else console.log('Fehler', e.statusCode || '', (e.body || e.message || '').toString().slice(0, 120)); }
    }
    if (!done.size && !done2.size && !gone.size) { if (!doc.data.full) break; continue; }
    for (let tries = 0; tries < 4; tries++) {   // markieren (gesendet) bzw. abgelaufene Anmeldungen entfernen; bei Konflikt frisch laden
      const cur = Array.isArray(doc.data.a) ? doc.data.a : [];
      const next = cur.filter((x) => !gone.has(x.id)).map((x) => (done.has(x.id) && x.at && x.at <= now ? Object.assign({}, x, { s: 1 }) : done2.has(x.id) && x.s ? Object.assign({}, x, { s2: 1 }) : x));
      if (await save(doc, Object.assign({}, doc.data, { a: next }))) break;
      doc = await loadDoc(id);
    }
    if (!doc.data.full) break;
  }
  if (tx.length) await logSent(tx);
  console.log(`Faellig: ${due}  ·  gesendet: ${sent}  ·  abgelaufen entfernt: ${dead}`);
})().catch((e) => { console.error(e.message); process.exit(1); });
