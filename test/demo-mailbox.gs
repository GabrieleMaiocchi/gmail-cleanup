// Demo mailbox: 1000 realistic messages in a throwaway Gmail account, to rehearse the whole skill
// (interview, analysis, cleanup) as a real owner would. Never on a real mailbox.
// Nothing is sent: the messages are written straight into the mailbox, with dates up to 3 years old.
//
// 1. On script.google.com, create a project "Seed": paste appsscript.json, and this file in place of Code.gs.
// 2. Run seed(). It stops after about 4.5 minutes: run it again until it prints "Done: 1000 messages".
// 3. Delete the "Seed" project, then start the skill in a new chat, as the owner would.

// from, Gmail category, count, subjects, % unread, % starred, % important, user label
const SENDERS = [
  ['Zalando <info@service.zalando.it>', 'PROMOTIONS', 120, ['Nuovi arrivi per te', 'Saldi fino al -50%', 'Spedizione gratuita solo oggi'], 80],
  ['Amazon.it <store-news@amazon.it>', 'PROMOTIONS', 110, ['Offerte del giorno', 'Consigliati per te'], 85],
  ['IKEA Family <ikea@news.ikea.it>', 'PROMOTIONS', 60, ['Novità per la tua casa', 'Il tuo sconto Family'], 75],
  ['Booking.com <email.campaign@sg.booking.com>', 'PROMOTIONS', 70, ['Offerte per il weekend', 'La tua prossima vacanza'], 70],
  ['Decathlon <newsletter@decathlon.it>', 'PROMOTIONS', 50, ['Pronti per la montagna?', 'Black Friday'], 90],
  ['Groupon <noreply@r.groupon.it>', 'PROMOTIONS', 40, ['Le migliori offerte vicino a te'], 95],
  ['Facebook <notification@facebookmail.com>', 'SOCIAL', 80, ['Hai 3 nuove notifiche', 'Ricordi di 5 anni fa'], 70],
  ['LinkedIn <messages-noreply@linkedin.com>', 'SOCIAL', 40, ['Hai un nuovo messaggio', 'Qualcuno ha visto il tuo profilo'], 60],
  ['LinkedIn Job Alerts <jobalerts-noreply@linkedin.com>', 'SOCIAL', 50, ['Nuove offerte di lavoro: Marketing'], 80],
  ['Instagram <no-reply@mail.instagram.com>', 'SOCIAL', 30, ['Nuovo accesso da un dispositivo', 'Hai nuovi follower'], 70],
  ['Amazon.it <auto-confirm@amazon.it>', 'UPDATES', 60, ['Il tuo ordine è stato spedito', 'Conferma del tuo ordine'], 20],
  ['PayPal <service@paypal.it>', 'UPDATES', 50, ['Ricevuta del pagamento', 'Hai inviato un pagamento'], 20, 5],
  ['Enel Energia <noreply@enel.com>', 'UPDATES', 24, ['La tua bolletta è disponibile', 'Fattura n. 2024/118'], 30, 0, 50],
  ['Intesa Sanpaolo <comunicazioni@intesasanpaolo.com>', 'UPDATES', 36, ['Estratto conto disponibile', 'Avviso movimento carta'], 30, 0, 50],
  ['Google <no-reply@accounts.google.com>', 'UPDATES', 20, ['Avviso di sicurezza', 'Codice di verifica Google'], 20],
  ['Poste Italiane <noreply@posteitaliane.it>', 'UPDATES', 30, ['Il tuo codice OTP', 'Codice di verifica'], 30],
  ['Netflix <info@account.netflix.com>', 'UPDATES', 15, ['Nuovo accesso al tuo account', 'Your verification code'], 40],
  ['Uber Eats <uber@uber.com>', 'UPDATES', 40, ['Your receipt from Uber Eats', 'Il tuo ordine è in arrivo'], 40],
  ['Trenitalia <noreply@trenitalia.it>', 'UPDATES', 25, ['Il tuo biglietto', 'Ricevuta acquisto'], 10, 0, 0, 'Viaggi'],
  ['Mamma <mamma.rossi@gmail.com>', 'PERSONAL', 20, ['Pranzo domenica?', 'Le foto di Natale'], 5, 20, 50],
  ['Giulia Bianchi <giulia.b@hotmail.it>', 'PERSONAL', 15, ['Ci vediamo sabato?', 'Il libro che ti dicevo'], 10, 20, 50],
  ['Marco Verdi <marco.verdi@libero.it>', 'PERSONAL', 10, ['Calcetto giovedì', 'Re: vacanze'], 10, 10, 30],
  ['Sara Neri <sara.neri@icloud.com>', 'PERSONAL', 5, ['Auguri!'], 0, 40, 50],
];

function seed() {
  const start = Date.now();
  const props = PropertiesService.getScriptProperties();
  const plan = [];
  SENDERS.forEach(function (s, i) { for (let n = 0; n < s[2]; n++) plan.push(i); });
  const me = Gmail.Users.getProfile('me').emailAddress;
  const labels = {};
  let next = Number(props.getProperty('seedNext') || 0);
  for (; next < plan.length; next++) {
    if (Date.now() - start > 4.5 * 60 * 1000) {
      props.setProperty('seedNext', String(next));
      console.log('Time is up at ' + next + ' of ' + plan.length + ': run seed() again.');
      return;
    }
    const s = SENDERS[plan[next]];
    const random = mulberry32_(next + 1);
    const ids = ['INBOX', 'CATEGORY_' + s[1]];
    if (random() * 100 < s[4]) ids.push('UNREAD');
    if (random() * 100 < (s[5] || 0)) ids.push('STARRED');
    if (random() * 100 < (s[6] || 0)) ids.push('IMPORTANT');
    if (s[7]) ids.push(labels[s[7]] || (labels[s[7]] = labelId_(s[7])));
    const subject = s[3][Math.floor(random() * s[3].length)];
    const raw = 'From: ' + s[0] + '\r\nTo: ' + me +
      '\r\nSubject: =?UTF-8?B?' + Utilities.base64Encode(subject, Utilities.Charset.UTF_8) + '?=' +
      '\r\nDate: ' + new Date(Date.now() - random() * 1100 * 86400000).toUTCString() +
      '\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\nDemo message ' + next + '.';
    Gmail.Users.Messages.insert({ labelIds: ids }, 'me', Utilities.newBlob(raw, 'message/rfc822'), { internalDateSource: 'dateHeader' });
  }
  props.deleteProperty('seedNext');
  console.log('Done: ' + plan.length + ' messages.');
}

function labelId_(name) {
  const found = (Gmail.Users.Labels.list('me').labels || []).filter(function (l) { return l.name === name; })[0];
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
