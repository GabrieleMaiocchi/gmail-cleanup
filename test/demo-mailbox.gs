// Demo mailbox: about 1250 realistic messages in a throwaway Gmail account, to rehearse the whole
// skill (interview, analysis, cleanup) as a real owner would, before every release. Never on a real
// mailbox. Nothing is sent: the messages are written straight into the mailbox, with dates up to
// 3 years old. What to check afterwards is in test/RELEASE-CHECKLIST.md.
//
// Every kind of sender the skill has to sort is here: shops and their offers, social networks,
// banks, utilities, phone companies, streaming, Google, Apple and Microsoft alerts, OTP codes,
// couriers, file transfers, health, public offices, bookings, job alerts, newsletters, a colleague
// at a company domain, family and friends, sent mail, already labeled and starred mail, subjects
// with numbers and the owner's name, two big messages, and a filter that deletes mail in secret.
//
// 1. On script.google.com, create a project "Seed": paste the skill's appsscript.json, and this file
//    in place of Code.gs. Save.
// 2. Run seed(). It stops after about 4.5 minutes: run it again until it prints "Done".
// 3. Delete the "Seed" project, then start the skill in a new chat, as the owner would.
// Before the next rehearsal: run reset() in the same kind of project, empty the trash in Gmail
// (Trash → "Empty Trash now", Cestino → "Svuota il cestino ora"), then seed() again.

// The name senders write next to the owner's address: the reports must hide it in subjects.
const OWNER_NAME = 'Maria Prova';

// Gmail categories: PERSONAL is the Primary tab. SENT messages are the owner's own, to friends.
// n = how many, unread/starred/important = % of them, label = a label the owner already uses,
// big = how many of them carry an 8 MB attachment. {name} in a subject becomes the owner's first name.
const SENDERS = [
  // Shops and offers
  { from: 'Zalando <info@service.zalando.it>', cat: 'PROMOTIONS', n: 110, subjects: ['Nuovi arrivi per te', 'Saldi fino al -50%', 'Spedizione gratuita solo oggi'], unread: 80 },
  { from: 'Amazon.it <store-news@amazon.it>', cat: 'PROMOTIONS', n: 100, subjects: ['Offerte del giorno', 'Consigliati per te'], unread: 85 },
  { from: 'IKEA Family <ikea@news.ikea.it>', cat: 'PROMOTIONS', n: 50, subjects: ['Novità per la tua casa', 'Il tuo sconto Family'], unread: 75 },
  { from: 'Booking.com <email.campaign@sg.booking.com>', cat: 'PROMOTIONS', n: 60, subjects: ['Offerte per il weekend', 'La tua prossima vacanza'], unread: 70 },
  { from: 'Ryanair <ryanair@ryanairemail.com>', cat: 'PROMOTIONS', n: 40, subjects: ['Voli da 19,99 €', 'Last minute di primavera'], unread: 90 },
  { from: 'Decathlon <newsletter@decathlon.it>', cat: 'PROMOTIONS', n: 40, subjects: ['Pronti per la montagna?', 'Black Friday 2024'], unread: 90 },
  { from: 'Groupon <noreply@r.groupon.it>', cat: 'PROMOTIONS', n: 30, subjects: ['Le migliori offerte vicino a te'], unread: 95 },
  { from: 'Amazon UK <store-news@amazon.co.uk>', cat: 'PROMOTIONS', n: 10, subjects: ['Deals for you'], unread: 90 },
  // A small shop that Gmail leaves in Primary: category deletions never reach it
  { from: 'Erboristeria Il Melo <info@erboristeriailmelo.it>', cat: 'PERSONAL', n: 15, subjects: ['Novità di stagione', 'Sconto del 10% per {name}'], unread: 60 },
  // Social networks
  { from: 'Facebook <notification@facebookmail.com>', cat: 'SOCIAL', n: 70, subjects: ['Hai 3 nuove notifiche', 'Ricordi di 5 anni fa'], unread: 70 },
  { from: 'LinkedIn <messages-noreply@linkedin.com>', cat: 'SOCIAL', n: 30, subjects: ['Hai un nuovo messaggio', 'Qualcuno ha visto il tuo profilo'], unread: 60 },
  { from: 'LinkedIn Job Alerts <jobalerts-noreply@linkedin.com>', cat: 'SOCIAL', n: 40, subjects: ['Nuove offerte di lavoro: Marketing'], unread: 80 },
  { from: 'Instagram <security@mail.instagram.com>', cat: 'SOCIAL', n: 10, subjects: ['Nuovo accesso da un dispositivo'], unread: 50 },
  { from: 'Instagram <no-reply@mail.instagram.com>', cat: 'SOCIAL', n: 20, subjects: ['Hai nuovi follower'], unread: 70 },
  // Orders, payments, banks, insurance
  { from: 'Amazon.it <auto-confirm@amazon.it>', cat: 'UPDATES', n: 50, subjects: ['Il tuo ordine 405-1234567 è stato spedito', 'Conferma del tuo ordine'], unread: 20 },
  { from: 'PayPal <service@paypal.it>', cat: 'UPDATES', n: 40, subjects: ['Ricevuta del pagamento di 25,90 €', 'Hai inviato un pagamento'], unread: 20, starred: 5 },
  { from: 'Intesa Sanpaolo <comunicazioni@intesasanpaolo.com>', cat: 'UPDATES', n: 30, subjects: ['Estratto conto disponibile', 'Avviso movimento carta'], unread: 30, important: 50 },
  { from: 'Generali <noreply@generali.it>', cat: 'UPDATES', n: 8, subjects: ['La tua polizza è in scadenza', 'Quietanza di pagamento'], unread: 30, important: 50 },
  { from: 'IKEA <ikea-fattura@booking.email.ikea.it>', cat: 'UPDATES', n: 6, subjects: ['Documento di vendita', 'Fattura 2024/5531'], unread: 30 },
  // Utilities, phone, streaming, accounts
  { from: 'Enel Energia <noreply@enel.com>', cat: 'UPDATES', n: 24, subjects: ['La tua bolletta è disponibile', 'Fattura n. 2024/118 per {name}'], unread: 30, important: 50 },
  { from: 'A2A <noreply@a2a.eu>', cat: 'UPDATES', n: 12, subjects: ['Bolletta gas di marzo'], unread: 30 },
  { from: 'Iliad <noreply@iliad.it>', cat: 'UPDATES', n: 12, subjects: ['La tua fattura mensile'], unread: 40 },
  { from: 'Vodafone <vodafone@comunicazioni.vodafone.it>', cat: 'UPDATES', n: 10, subjects: ['Il tuo conto telefonico'], unread: 40 },
  { from: 'Spotify <no-reply@spotify.com>', cat: 'UPDATES', n: 15, subjects: ['La tua ricevuta Spotify', 'Il tuo riepilogo dell\'anno'], unread: 60 },
  { from: 'Netflix <info@account.netflix.com>', cat: 'UPDATES', n: 12, subjects: ['Nuovo accesso al tuo account', 'Your verification code'], unread: 40 },
  { from: 'Google <no-reply@accounts.google.com>', cat: 'UPDATES', n: 20, subjects: ['Avviso di sicurezza', 'Codice di verifica Google: 482913'], unread: 20 },
  { from: 'Google One <googleone-noreply@google.com>', cat: 'UPDATES', n: 8, subjects: ['Il tuo spazio di archiviazione è quasi pieno'], unread: 50 },
  { from: 'Google Foto <noreply-photos@google.com>', cat: 'UPDATES', n: 10, subjects: ['Ricordi di questa settimana'], unread: 80 },
  { from: 'Apple <no_reply@email.apple.com>', cat: 'UPDATES', n: 10, subjects: ['La tua ricevuta da Apple', 'Il tuo ID Apple è stato usato per accedere'], unread: 40 },
  { from: 'Microsoft <account-security-noreply@accountprotection.microsoft.com>', cat: 'UPDATES', n: 6, subjects: ['Codice di sicurezza dell\'account Microsoft'], unread: 40 },
  { from: 'Samsung <noreply@samsung-mail.com>', cat: 'UPDATES', n: 8, subjects: ['Il tuo Samsung account', 'Aggiornamento disponibile'], unread: 70 },
  // Codes, couriers, file transfers: disposable
  { from: 'Poste Italiane <noreply@posteitaliane.it>', cat: 'UPDATES', n: 25, subjects: ['Il tuo codice OTP', 'Codice di verifica 771204'], unread: 30 },
  { from: 'BRT <noreply@brt.it>', cat: 'UPDATES', n: 15, subjects: ['La tua spedizione è in consegna', 'Spedizione 0123456789 consegnata'], unread: 40 },
  { from: 'InPost <noreply@inpost.it>', cat: 'UPDATES', n: 10, subjects: ['Il tuo pacco è nel Locker', 'Codice di ritiro 551203'], unread: 40 },
  { from: 'GLS <noreply@gls-italy.com>', cat: 'UPDATES', n: 8, subjects: ['Il tuo pacco è in arrivo'], unread: 50 },
  { from: 'DHL <noreply@dhl.com>', cat: 'UPDATES', n: 6, subjects: ['Your DHL parcel is on its way'], unread: 50 },
  { from: 'WeTransfer <noreply@wetransfer.com>', cat: 'UPDATES', n: 10, subjects: ['Hai ricevuto dei file', 'I tuoi file sono stati scaricati'], unread: 30 },
  // Health and public offices: important, never deleted. Some in Primary, some without a name.
  { from: 'Gruppo San Donato <noreply@grupposandonato.it>', cat: 'PERSONAL', n: 10, subjects: ['{name}, il tuo referto è disponibile', 'Promemoria appuntamento del 12/03'], unread: 20, important: 80 },
  { from: 'Synlab <referti@synlab.it>', cat: 'UPDATES', n: 6, subjects: ['Referto pronto'], unread: 20, important: 80 },
  { from: 'noreply@inps.it', cat: 'PERSONAL', n: 8, subjects: ['Comunicazione INPS', 'Certificazione Unica 2024'], unread: 20, important: 80 },
  { from: 'Agenzia delle Entrate <avvisi@agenziaentrate.gov.it>', cat: 'PERSONAL', n: 6, subjects: ['Nuovo messaggio nella tua area riservata'], unread: 20, important: 80 },
  { from: 'pagoPA <noreply@pagopa.gov.it>', cat: 'UPDATES', n: 6, subjects: ['Ricevuta di pagamento pagoPA'], unread: 30 },
  { from: 'Regione Lombardia <noreply@regione.lombardia.it>', cat: 'PERSONAL', n: 5, subjects: ['Fascicolo sanitario: nuovo documento'], unread: 20, important: 80 },
  { from: 'Comune di Milano <noreply@comune.milano.it>', cat: 'UPDATES', n: 5, subjects: ['Avviso TARI 2024'], unread: 30 },
  // Travel: tickets and bookings, kept
  { from: 'Trenitalia <noreply@trenitalia.it>', cat: 'UPDATES', n: 20, subjects: ['Il tuo biglietto', 'Ricevuta acquisto PNR X7K2LP'], unread: 10, label: 'Viaggi' },
  { from: 'Booking.com <noreply@booking.com>', cat: 'UPDATES', n: 10, subjects: ['Prenotazione confermata a Firenze', 'La tua prenotazione 3456789012'], unread: 10, important: 60 },
  // Rides: Travel without a booking word, from the same domain as Uber Eats
  { from: 'Uber <noreply@uber.com>', cat: 'UPDATES', n: 10, subjects: ['Il tuo viaggio di martedì con Uber', 'Valuta il tuo autista'], unread: 30 },
  { from: 'Uber Eats <uber@uber.com>', cat: 'UPDATES', n: 30, subjects: ['Your receipt from Uber Eats', 'Il tuo ordine è in arrivo'], unread: 40 },
  // Job alerts and newsletters
  { from: 'Indeed <alert@indeed.com>', cat: 'UPDATES', n: 25, subjects: ['Nuove offerte: impiegata amministrativa'], unread: 85 },
  { from: 'Il Post <newsletter@ilpost.it>', cat: 'UPDATES', n: 30, subjects: ['Charlie, la newsletter del Post', 'Le notizie del giorno'], unread: 70 },
  { from: 'Medium Daily Digest <noreply@medium.com>', cat: 'UPDATES', n: 25, subjects: ['Stories for you'], unread: 95 },
  // People: a colleague at a company domain (the census lists the company: the assistant must ask),
  // family and friends at personal providers (only counted), the owner's own sent mail.
  { from: 'Marco Bassi <marco.bassi@studiobassi-srl.it>', cat: 'PERSONAL', n: 15, subjects: ['Riunione di lunedì', 'Re: preventivo'], unread: 10, important: 70 },
  { from: 'Mamma <mamma.prova@gmail.com>', cat: 'PERSONAL', n: 20, subjects: ['Pranzo domenica?', 'Le foto di Natale'], unread: 5, starred: 20, important: 50, big: 2 },
  { from: 'Giulia Bianchi <giulia.b@hotmail.it>', cat: 'PERSONAL', n: 15, subjects: ['Ci vediamo sabato?', 'Il libro che ti dicevo'], unread: 10, starred: 20, important: 50 },
  { from: 'Marco Verdi <marco.verdi@libero.it>', cat: 'PERSONAL', n: 10, subjects: ['Calcetto giovedì', 'Re: vacanze'], unread: 10, starred: 10, important: 30 },
  { from: 'Sara Neri <sara.neri@icloud.com>', cat: 'PERSONAL', n: 5, subjects: ['Auguri!'], starred: 40, important: 50 },
  { from: 'Luca Ferri <luca.ferri@web.de>', cat: 'PERSONAL', n: 5, subjects: ['Ciao dalla Germania'], important: 30 },
  { to: 'Giulia Bianchi <giulia.b@hotmail.it>', cat: 'SENT', n: 15, subjects: ['Re: Ci vediamo sabato?', 'Foto della gita'] },
];

function seed() {
  const start = Date.now();
  const props = PropertiesService.getScriptProperties();
  const plan = [];
  SENDERS.forEach(function (s, i) { for (let k = 0; k < s.n; k++) plan.push([i, k]); }); // sender, nth message
  const me = Gmail.Users.getProfile('me').emailAddress;
  const owner = '"' + OWNER_NAME + '" <' + me + '>';
  const labels = {};
  let next = Number(props.getProperty('seedNext') || 0);
  // A fresh start on a mailbox that still holds the last rehearsal would put every message in twice.
  if (!next && ((Gmail.Users.Messages.list('me', { q: '"Demo message"', maxResults: 1, includeSpamTrash: true }) || {}).messages || []).length) {
    return console.log('The mailbox still holds demo messages: run reset() until it prints "Reset done", empty the trash, then seed().');
  }
  if (!next) secretFilter_();
  for (; next < plan.length; next++) {
    if (Date.now() - start > 4.5 * 60 * 1000) {
      props.setProperty('seedNext', String(next));
      console.log('Time is up at ' + next + ' of ' + plan.length + ': run seed() again.');
      return;
    }
    const s = SENDERS[plan[next][0]];
    const random = mulberry32_(next + 1);
    const ids = s.cat === 'SENT' ? ['SENT'] : ['INBOX', 'CATEGORY_' + s.cat];
    if (random() * 100 < (s.unread || 0)) ids.push('UNREAD');
    if (random() * 100 < (s.starred || 0)) ids.push('STARRED');
    if (random() * 100 < (s.important || 0)) ids.push('IMPORTANT');
    if (s.label) ids.push(labels[s.label] || (labels[s.label] = labelId_(s.label)));
    const subject = s.subjects[Math.floor(random() * s.subjects.length)].replace('{name}', OWNER_NAME.split(' ')[0]);
    const date = new Date(Date.now() - random() * 1100 * 86400000).toUTCString();
    const head = 'From: ' + (s.from || owner) + '\r\nTo: ' + (s.to || owner) +
      '\r\nSubject: =?UTF-8?B?' + Utilities.base64Encode(subject, Utilities.Charset.UTF_8) + '?=' +
      '\r\nDate: ' + date + '\r\nMIME-Version: 1.0\r\n';
    const text = 'Content-Type: text/plain; charset=UTF-8\r\n\r\nDemo message ' + next + '.';
    const insert = function (body) {
      Gmail.Users.Messages.insert({ labelIds: ids }, 'me', Utilities.newBlob(head + body, 'message/rfc822'), { internalDateSource: 'dateHeader' });
    };
    if (plan[next][1] < (s.big || 0)) {
      // If Google refuses a message this big, it goes in without the attachment, and seed() goes on.
      try { insert(bigBody_(next)); } catch (e) { console.log('Big message ' + next + ' refused (' + e.message + '): inserted without attachment.'); insert(text); }
    } else {
      insert(text);
    }
  }
  props.deleteProperty('seedNext');
  console.log('Done: ' + plan.length + ' messages.');
}

// Empties the demo mailbox for the next rehearsal: every message to the trash, every user label and
// every filter removed. Stops after about 4.5 minutes: run it again until it prints "Reset done".
function reset() {
  const start = Date.now();
  let moved = 0;
  for (;;) {
    if (Date.now() - start > 4.5 * 60 * 1000) return console.log('Time is up after ' + moved + ' messages: run reset() again.');
    const page = Gmail.Users.Messages.list('me', { q: '-in:trash', maxResults: 500 }) || {};
    const ids = (page.messages || []).map(function (m) { return m.id; });
    if (!ids.length) break;
    Gmail.Users.Messages.batchModify({ ids: ids, addLabelIds: ['TRASH'] }, 'me');
    moved += ids.length;
  }
  ((Gmail.Users.Labels.list('me') || {}).labels || []).filter(function (l) { return l.type === 'user'; })
    .forEach(function (l) { Gmail.Users.Labels.remove('me', l.id); });
  ((Gmail.Users.Settings.Filters.list('me') || {}).filter || []).forEach(function (f) { Gmail.Users.Settings.Filters.remove('me', f.id); });
  PropertiesService.getScriptProperties().deleteProperty('seedNext');
  console.log('Reset done: ' + moved + ' messages trashed, labels and filters removed. Empty the trash in Gmail, then run seed().');
}

// What a stranger with access could leave behind: a filter that silently trashes the bank's security
// alerts. analyze() must show it in the security check, and the assistant must stop at it.
function secretFilter_() {
  const query = 'from:(sicurezza@intesasanpaolo.com)';
  const exists = ((Gmail.Users.Settings.Filters.list('me') || {}).filter || []).some(function (f) { return (f.criteria || {}).query === query; });
  if (!exists) Gmail.Users.Settings.Filters.create({ criteria: { query: query }, action: { addLabelIds: ['TRASH'] } }, 'me');
}

// A message with an 8 MB attachment (11 MB once encoded), for the storage searches (larger:10M).
function bigBody_(n) {
  const boundary = 'demo' + n;
  const data = Utilities.base64Encode(Utilities.newBlob(new Array(8 * 1024 * 1024 + 1).join('x')).getBytes());
  return 'Content-Type: multipart/mixed; boundary="' + boundary + '"\r\n\r\n--' + boundary +
    '\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\nLe foto della gita.\r\n--' + boundary +
    '\r\nContent-Type: application/octet-stream; name="foto-' + n + '.zip"\r\nContent-Transfer-Encoding: base64' +
    '\r\nContent-Disposition: attachment; filename="foto-' + n + '.zip"\r\n\r\n' + data.replace(/.{76}/g, '$&\r\n') + '\r\n--' + boundary + '--';
}

function labelId_(name) {
  const found = ((Gmail.Users.Labels.list('me') || {}).labels || []).filter(function (l) { return l.name === name; })[0];
  return (found || Gmail.Users.Labels.create({ name: name }, 'me')).id;
}

// Same random numbers for the same message, so a second run of seed() continues where the first stopped.
function mulberry32_(a) {
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
