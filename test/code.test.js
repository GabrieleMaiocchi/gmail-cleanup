// Runs Code.gs against a fake Gmail: node test/code.test.js
// Code.gs only talks to the outside world through the globals Gmail, ScriptApp and Utilities,
// so the test defines small fakes of them, loads Code.gs and Config.gs into this process and
// calls the functions as the owner would, checking the mailbox state after each one.
const assert = require('assert');
// Fake Gmail: 2500 promotions and 3 "paypal" messages, written by a person (to check that reports
// hide people). A message is just its list of labels, as in the real API. The fake understands
// four searches, "promo", "paypal", "in:trash" and '' (everything), plus the -is:starred and
// -has:userlabels exclusions the script adds to deletions.
const msgs = {};
for (let i = 0; i < 2500; i++) msgs['p' + i] = { labelIds: ['INBOX', 'CATEGORY_PROMOTIONS'], kind: 'promo', from: 'X <x@promo.com>', subject: 'Sale' };
for (let i = 0; i < 3; i++) msgs['f' + i] = { labelIds: ['INBOX'], kind: 'paypal', from: 'Mum <mum@gmail.com>', subject: 'Private' };
let labels = [{ id: 'INBOX', name: 'INBOX' }, { id: 'TRASH', name: 'TRASH' }], nextId = 1, filters = [], triggers = [];
// It also understands from:<domain>, from:(a OR b) and their negations, and the -in:/-category: exclusions
// of the sender census.
const match = (m, q = '') => {
  if (/-is:starred/.test(q) && m.labelIds.includes('STARRED')) return false;
  if (/-has:userlabels/.test(q) && m.labelIds.some(l => l.startsWith('Label_'))) return false;
  const domain = m.from.replace(/.*@|>.*/g, '');
  const fromHit = list => list.split(' OR ').some(d => domain === d || domain.endsWith('.' + d));
  let rest = q;
  for (const [all, neg, list] of [...q.matchAll(/(-?)from:(?:\(([^)]*)\)|([^\s()]+))/g)].map(r => [r[0], r[1], r[2] || r[3]])) {
    if (neg ? fromHit(list) : !fromHit(list)) return false;
    rest = rest.replace(all, '');
  }
  if (/-category:promotions/.test(rest) && m.labelIds.includes('CATEGORY_PROMOTIONS')) return false;
  rest = rest.replace(/-in:\w+|-category:\w+/g, '');
  const base = rest.replace(/-is:starred|-has:userlabels|[()]/g, '').trim();
  if (base === 'in:inbox') return m.labelIds.includes('INBOX');
  return !base || base === 'in:trash' || base === m.kind;
};
let inserted = [];
let slept = 0;
global.Utilities = { Charset: { UTF_8: 'UTF-8' }, DigestAlgorithm: { MD5: 'md5' }, sleep: ms => { slept += ms; }, base64EncodeWebSafe: s => Buffer.from(s).toString('base64url'),
  computeDigest: (a, s) => [...require('crypto').createHash(a).update(s).digest()] };
const props = {};
global.PropertiesService = { getScriptProperties: () => ({ getProperty: k => props[k] || null, setProperty: (k, v) => { props[k] = v; }, deleteProperty: k => { delete props[k]; } }) };
// Only the parts of the Gmail API that Code.gs uses, with the same names and arguments.
global.Gmail = { Users: {
  getProfile: () => ({ emailAddress: 'owner@example.com', messagesTotal: Object.keys(msgs).length }),
  Messages: {
    list(_, o) {
      let ids = Object.keys(msgs).filter(id => {
        const m = msgs[id];
        if (!o.includeSpamTrash && m.labelIds.includes('TRASH')) return false;
        if (/in:trash/.test(o.q) && !m.labelIds.includes('TRASH')) return false;
        return match(m, o.q) && (o.labelIds || []).every(l => m.labelIds.includes(l));
      });
      // Pages of maxResults, like the real API: the page token is just the next index.
      const start = +(o.pageToken || 0), end = start + o.maxResults;
      return { messages: ids.slice(start, end).map(id => ({ id })), nextPageToken: end < ids.length ? String(end) : undefined, resultSizeEstimate: ids.length };
    },
    insert(r) { inserted.push(r); },
    get: (_, id) => ({ payload: { headers: [{ name: 'From', value: msgs[id].from }, { name: 'To', value: msgs[id].to || '' }, { name: 'Subject', value: msgs[id].subject }] } }),
    batchModify(r) {
      assert(r.ids.length <= 1000); // the real API refuses more
      r.ids.forEach(id => { const m = msgs[id];
        m.labelIds = m.labelIds.filter(l => !(r.removeLabelIds || []).includes(l)).concat((r.addLabelIds || []).filter(l => !m.labelIds.includes(l))); });
    },
  },
  Labels: {
    list: () => ({ labels: labels.slice() }),
    create(r) { const l = { id: 'Label_' + nextId++, name: r.name, color: r.color }; labels.push(l); return l; },
    get: (_, id) => ({ messagesTotal: n(m => m.labelIds.includes(id)), messagesUnread: n(m => m.labelIds.includes(id) && m.labelIds.includes('UNREAD')) }),
    remove(_, id) { labels = labels.filter(l => l.id !== id); Object.values(msgs).forEach(m => m.labelIds = m.labelIds.filter(x => x !== id)); },
  },
  Settings: {
    Filters: { list: () => ({ filter: filters }), create(f) { filters.push(f); } },
    getAutoForwarding: () => ({ enabled: false }), ForwardingAddresses: { list: () => ({}) },
    getPop: () => ({ accessWindow: 'disabled' }), getImap: () => ({ enabled: true }),
  },
} };
global.ScriptApp = {
  getProjectTriggers: () => triggers, deleteTrigger: t => triggers = triggers.filter(x => x !== t),
  newTrigger: fn => ({ timeBased: () => ({ onMonthDay: () => ({ atHour: () => ({ create: () => triggers.push({ getHandlerFunction: () => fn }) }) }) }) }),
};
let out = []; console.log = s => out.push(String(s)); // kept for the checks, not printed
// Code.gs and Config.gs are not Node modules: they are run as plain scripts, as Apps Script does.
// "var" instead of "const" makes CONFIG a global the test can change.
const vm = require('vm'); const fs = require('fs'); const dir = __dirname + '/../skills/gmail-cleanup/assets/';
vm.runInThisContext(fs.readFileSync(dir + 'Code.gs', 'utf8') + '\n' + fs.readFileSync(dir + 'Config.gs', 'utf8').replace('const CONFIG', 'var CONFIG'));
const n = (pred) => Object.values(msgs).filter(pred).length;  // how many messages match
const lab = name => (labels.find(l => l.name === name) || {}).id; // a label's ID, by name

CONFIG.sample = 5;
CONFIG.operations = [{ name: 'Promos', query: 'promo', trash: true }, { name: 'Count only', query: 'paypal' }];
dryRun(); dryRun(); // second run must reset, not double up or hide messages
assert.strictEqual(n(m => m.labelIds.includes(lab('Gmail Cleanup/To trash'))), 2500, 'dryRun marks all promos, idempotent');
assert.strictEqual(n(m => m.labelIds.includes('TRASH')), 0, 'dryRun deletes nothing');
msgs.p0.labelIds.push('STARRED'); // the owner saves one by starring it
out = []; run(); const runReport = out.join('\n');
assert.strictEqual(n(m => m.labelIds.includes('TRASH')), 2499, 'run trashes only marked');
assert(!msgs.p0.labelIds.includes('TRASH'), 'starred message kept');
assert(!lab('Gmail Cleanup/To trash'), 'to-trash label removed');
// The starred promo and the 3 PayPal messages are left in the Inbox: run() lists them, people only counted.
assert(/=== Left in the Inbox without a label: 4 messages/.test(runReport) && runReport.includes('Next: check the Inbox'), 'run reports what is left');
assert(runReport.includes('promo.com') && runReport.includes('people at gmail.com 3') && !runReport.includes('mum@'), 'leftovers by sender');
msgs.p0.labelIds.pop(); // unstarred, so the counts below stay round
assert.strictEqual(n(m => m.labelIds.includes('INBOX') && m.kind === 'paypal'), 3, 'count-only op untouched');
undo();
assert.strictEqual(n(m => m.labelIds.includes('TRASH')), 0, 'undo restores all');
CONFIG.operations = [{ name: 'Finance', query: 'paypal', label: 'Finance', archive: true }];
dryRun(); run();
assert(msgs.f0.labelIds.includes(lab('Finance')) && !msgs.f0.labelIds.includes('INBOX'), 'modify op labels + archives');
finish();
assert(!lab('Gmail Cleanup') && !lab('Gmail Cleanup/Trashed'), 'finish removes service labels');
CONFIG.filters = [{ query: 'q1', label: 'Work/Job alerts', archive: true, markRead: true }, { query: 'q2', trash: true }];
createFilters_(); createFilters_();
assert.strictEqual(filters.length, 2, 'filters not duplicated');
assert.deepStrictEqual(filters[0].action.removeLabelIds, ['INBOX', 'UNREAD']);
assert(lab('Work') && lab('Work/Job alerts'), 'parent label created');
assert.deepStrictEqual(filters[1].action, { addLabelIds: ['TRASH'] });
// A filter written once, in its operation: filter: true takes the operation's query, a string its own.
const savedOps = CONFIG.operations;
CONFIG.operations = [{ name: 'Old promos', query: 'promo older_than:30d', trash: true, evenIfLabeled: true, filter: 'promo' },
  { name: 'Bills', query: 'q4', label: 'Bills', archive: true, filter: true }, { name: 'No filter', query: 'q5', label: 'Bills' }];
createFilters_(); createFilters_();
assert.strictEqual(filters.length, 4, 'one filter per operation with filter, not duplicated, none without');
assert.deepStrictEqual(filters[2], { criteria: { query: 'promo' }, action: { addLabelIds: ['TRASH'] } }, 'filter with its own query');
assert.deepStrictEqual(filters[3], { criteria: { query: 'q4' }, action: { addLabelIds: [lab('Bills')], removeLabelIds: ['INBOX'] } }, 'filter: true');
filters.splice(2);
// run() creates them even when CONFIG.filters is empty: the filters now live in the operations.
const savedFilters = CONFIG.filters; CONFIG.filters = [];
CONFIG.operations = [{ name: 'X', query: 'qx', label: 'Bills', filter: true }];
dryRun(); run();
assert(filters.some(f => f.criteria.query === 'qx'), 'run() creates the filters of the operations');
filters.splice(2); CONFIG.filters = savedFilters; CONFIG.operations = savedOps;
enableMaintenance_(); enableMaintenance_();
assert.strictEqual(triggers.length, 1, 'one maintenance trigger');
CONFIG.maintenance = [{ name: 'Promos', query: 'promo', trash: true }];
maintenance();
assert.strictEqual(n(m => m.labelIds.includes('TRASH') && m.labelIds.includes(lab('Gmail Cleanup/Trashed'))), 2500, 'maintenance trashes with undo label');
assert.strictEqual(inserted.length, 1, 'maintenance report inserted');
assert.deepStrictEqual(inserted[0].labelIds, ['INBOX', 'UNREAD']);
assert(Buffer.from(inserted[0].raw, 'base64url').toString().includes('Promos: 2500 messages trashed'), 'report lists counts');
// The PayPal messages carry the Finance label: maintenance skips them unless evenIfLabeled, as for "label:offers older_than:30d".
CONFIG.maintenance = [{ name: 'Old', query: 'paypal', trash: true }];
maintenance();
assert.strictEqual(n(m => m.kind === 'paypal' && m.labelIds.includes('TRASH')), 0, 'maintenance skips labeled messages');
CONFIG.maintenance = [{ name: 'Old', query: 'paypal', trash: true, evenIfLabeled: true }];
maintenance();
assert.strictEqual(n(m => m.kind === 'paypal' && m.labelIds.includes('TRASH')), 3, 'evenIfLabeled lets maintenance trash a label');
Object.values(msgs).filter(m => m.kind === 'paypal').forEach(m => { m.labelIds = m.labelIds.filter(l => l !== 'TRASH'); }); // back as before
disableMaintenance(); assert.strictEqual(triggers.length, 0);
CONFIG.searches = ['paypal', 'category:social'];
Gmail.Users.Labels.create({ name: 'Dr. Rossi' }); Gmail.Users.Labels.create({ name: 'Lavoro/Annunci' });
out = []; analyze(); const report = out.join('\n');
assert.strictEqual(n(m => m.labelIds.includes('TRASH')), 2500, 'analyze changes nothing');
assert(report.includes('=== category:promotions') && report.includes('=== paypal'), 'default searches plus the extra ones');
assert(report.includes('=== Company senders: 0 found'), 'analyze ends with the sender census');
assert.strictEqual(report.split('=== category:social').length, 2, 'a repeated search runs once');
assert(report.includes('people at gmail.com 3') && !report.includes('mum@') && !report.includes('Private'), 'people only counted');
assert(/=== Your labels: .*Finance \d+/.test(report) && !/Your labels:.*Gmail Cleanup/.test(report), 'the owner\'s labels, without the service ones');
assert(report.includes('Lavoro/Annunci 0') && !report.includes('Rossi') && / · \d+ more, names not shown/.test(report), 'a private label name is only counted');
out = []; printCounts_('After'); assert(/^After: \d+ messages in all \(\d+ before\), /.test(out[0]), 'after shows the count of analyze() too');
const firstCount = props.before; props.before = '99999'; out = []; printCounts_('Before');
assert.strictEqual(props.before, '99999', 'a later analyze() keeps the first count of the cycle'); props.before = firstCount;
assert(!report.includes('Check by hand'), 'the security check asks for no checks by hand: they belong to the wrap-up');
// With no forwarding addresses or no filters, the real API may answer null instead of an empty list.
const settings = Gmail.Users.Settings, realFilters = settings.Filters.list, realForwarding = settings.ForwardingAddresses.list;
settings.Filters.list = () => null; settings.ForwardingAddresses.list = () => null;
out = []; analyze();
assert(out.join('\n').includes('no filters'), 'analyze survives empty answers');
settings.Filters.list = realFilters; settings.ForwardingAddresses.list = realForwarding;
// Filters on people: the report shows only their provider; company addresses stay visible.
filters.push({ criteria: { from: 'Mum@gmail.com', query: 'from:(sicurezza@bank.it OR dad@libero.it)' }, action: { addLabelIds: ['TRASH'] } },
  { criteria: { from: '(Mario Rossi OR bank.it)', to: 'owner@example.com', subject: 'Referto 2024 per Owner' }, action: { addLabelIds: ['TRASH'] } },
  { criteria: { from: 'm.rossi', query: 'from:mario.rossi OR "Mario Rossi" fattura -is:starred category:updates subject:(Owner 12) filename:mario.pdf' }, action: { addLabelIds: ['TRASH'] } });
out = []; checkSecurity_(); const security = out.join('\n');
assert(!/mum@|dad@|mario|rossi|2024/i.test(security), 'no people, names or numbers in the filter report');
assert(security.includes('from: [person at gmail.com] | query: from:(sicurezza@bank.it OR [person at libero.it])'), 'company addresses stay');
assert(security.includes('from: ([name] [name] OR bank.it) | to: owner@example.com | subject: Referto # per [name]'), 'names and subjects hidden');
assert(security.includes('from: [name] | query: from:[name] OR [text] [text] -is:starred category:updates subject:([name] #) filename:[text]'), 'names hidden in queries');
filters.splice(-3);

// One cycle: what gets a label in the same configuration is not trashed, and run() also
// creates the filters and turns maintenance on.
undo(); finish();
CONFIG.operations = [{ name: 'Receipts', query: 'paypal', label: 'Receipts' }, { name: 'Everything', query: '', trash: true }];
CONFIG.filters.push({ query: 'q3', label: 'Receipts' });
dryRun();
assert.strictEqual(n(m => m.labelIds.includes(lab('Gmail Cleanup/To trash'))), 2500, 'labeled messages not marked');
run();
assert(msgs.f0.labelIds.includes(lab('Receipts')) && !msgs.f0.labelIds.includes('TRASH'), 'labeled, not trashed');
assert.strictEqual(n(m => m.labelIds.includes('TRASH')), 2500, 'the rest trashed');
assert.strictEqual(filters.length, 3, 'run creates only the new filter');
assert.strictEqual(triggers.length, 1, 'run turns maintenance on');
undo(); finish();
CONFIG.operations = [{ name: 'Receipts', query: 'paypal', label: 'Receipts' }, { name: 'Codes', query: 'paypal', trash: true, evenIfLabeled: true }];
dryRun();
assert.strictEqual(n(m => m.labelIds.includes(lab('Gmail Cleanup/To trash'))), 3, 'evenIfLabeled marks labeled messages too');

const color = name => (labels.find(l => l.name === name) || {}).color;
assert(color('Finance') && color('Work') && color('Receipts'), 'new labels have a color');
assert.notDeepStrictEqual(color('Finance'), color('Receipts'), 'top labels get different colors');
assert.deepStrictEqual(color('Work/Job alerts'), color('Work'), 'sub-label takes the parent color');
assert(!color('Gmail Cleanup') && !color('Gmail Cleanup/To trash'), 'service labels stay grey');
// run() refuses marks made with other instructions.
CONFIG.operations = CONFIG.operations.concat({ name: 'Extra', query: 'promo', trash: true });
run();
assert.strictEqual(n(m => m.labelIds.includes('TRASH')), 0, 'run refuses after the instructions changed');
assert.strictEqual(n(m => m.labelIds.includes(lab('Gmail Cleanup/To trash'))), 3, 'marks left as they were');

// Deletions skip starred and labeled messages even when the query does not say so.
msgs.p1.labelIds.push('STARRED');
CONFIG.operations = [{ name: 'Promos', query: 'promo', trash: true }, { name: 'PayPal', query: 'paypal', trash: true }];
dryRun();
assert.strictEqual(n(m => m.labelIds.includes(lab('Gmail Cleanup/To trash'))), 2499, 'starred and labeled messages never marked');
// The sender census: every company once, grouped by main domain, in order of size; people,
// promotions and providers outside the personal search never listed.
[['noreply@inps.it', 'Comunicazione INPS'], ['noreply@inps.it', 'Estratto contributivo'], ['news@email.spotify.com', 'Your week'],
  ['ikea-fattura@booking.email.ikea.it', 'Documento'], ['avvisi@agenziaentrate.gov.it', 'Avviso'], ['friend@web.de', 'Ciao'],
  ['offers@shop.com', 'Sale']].forEach(([from, subject], i) => {
  msgs['c' + i] = { labelIds: from.startsWith('offers') ? ['INBOX', 'CATEGORY_PROMOTIONS'] : ['INBOX'], kind: 'company', from: 'Co <' + from + '>', subject };
});
out = []; senders(); const census = out.join('\n');
assert(census.includes('=== Company senders: 4 found'), 'four companies found');
assert(out[out.findIndex(l => l.includes('=== Company senders')) + 1] === 'inps.it 2 (noreply)', 'biggest first, with the address');
assert(!census.includes('Comunicazione') && !census.includes('Your week'), 'no subjects in the census');
assert(census.includes('spotify.com 1 (news@email)') && census.includes('ikea.it 1 (ikea-fattura@booking.email)'), 'grouped by main domain');
assert(census.includes('agenziaentrate.gov.it 1 (avvisi)'), 'gov.it keeps the office name');
assert(!census.includes('web.de') && !census.includes('gmail') && !census.includes('shop.com'), 'people and promotions left out');
assert(!/stops here|Time is up/.test(census), 'census complete');
// Subjects in the samples: no numbers, no addresses, no owner's name (from the address and from the To line).
msgs.b0 = { labelIds: ['INBOX'], kind: 'bill', from: 'Enel <noreply@enel.com>', to: '"Maria Rossi" <Owner@example.com>',
  subject: 'Fattura 2024/118 per Maria Rossi (owner) help@enel.com' };
msgs.b1 = { labelIds: ['INBOX'], kind: 'bill', from: 'Enel <noreply@enel.com>', to: 'owner@example.com <owner@example.com>', subject: 'Example 1' };
out = []; printSample_(['b1', 'b0']);
assert.strictEqual(out[1], 'Subjects: Example # | Fattura #/# per [name] [name] ([name]) [address]', 'subjects hide numbers and names');
// Too many calls in a minute: Gmail refuses a few, the script waits and goes on; other errors stop it.
const realGet = Gmail.Users.Messages.get; let refusals = 2;
Gmail.Users.Messages.get = (u, id, o) => {
  if (refusals-- > 0) throw new Error("API call to gmail.users.messages.get failed with error: Quota exceeded for quota metric 'Total Query Cost'");
  return realGet(u, id, o);
};
delete headersById.p5; out = []; printSample_(['p5']);
assert(slept === 3000 && out[0].includes('promo.com'), 'waits 1 + 2 seconds after two refusals, then reads');
refusals = 99; delete headersById.p6;
assert.throws(() => printSample_(['p6']), /Quota exceeded/, 'gives up after about a minute');
Gmail.Users.Messages.get = () => { throw new Error('Not Found'); }; slept = 0; delete headersById.p7;
assert.throws(() => printSample_(['p7']), /Not Found/); assert.strictEqual(slept, 0, 'other errors are not retried');
Gmail.Users.Messages.get = realGet;
// Word lists: $name becomes the full search everywhere a query is written, filters included.
CONFIG.operations = [{ name: 'Codes', query: '$codes older_than:7d', trash: true },
  { name: 'Accounts', query: 'from:(google.com)', label: 'Accounts', filter: 'from:(google.com) -$signin' },
  { name: 'Importance', query: 'is:important -$people', important: false }];
const words = config_();
assert(words.operations[0].query.startsWith('subject:("verification code"') && words.operations[0].query.endsWith(' older_than:7d'), '$codes expanded');
const accounts = filters_(words).find(f => f.label === 'Accounts'); // after the CONFIG.filters of earlier checks
assert(accounts.query.includes('-subject:("new sign-in"') && !accounts.query.includes('$'), 'filter string expanded');
assert(words.operations[2].query.includes('-from:(gmail.com OR') && words.operations[2].query.includes('web.de'), '-$people');
assert.strictEqual(CONFIG.operations[0].query, '$codes older_than:7d', 'CONFIG itself unchanged');
CONFIG.operations = [{ name: 'Typo', query: '$cods', trash: true }];
assert.throws(() => config_(), /Unknown word list \$cods in "Typo"/, 'an unknown list stops everything');
assert.throws(() => dryRun(), /Unknown word list/, 'before any change');
CONFIG.operations = [{ name: 'Proto', query: '$constructor', trash: true }];
assert.throws(() => config_(), /Unknown word list \$constructor/, 'not a list: inherited object names');
CONFIG.operations = [{ name: 'Price', query: 'subject:"$USD" $codes', label: 'Price' }];
assert(config_().operations[0].query.startsWith('subject:"$USD" subject:('), 'a capital after $ stays as written');
// A query that finds nothing is pointed out in the dry run: usually a wrong address.
CONFIG.operations = [{ name: 'Empty', query: 'nothing-like-this', label: 'Empty' }];
CONFIG.operations.push({ name: 'No invitations', query: 'nothing-like-this', trash: true });
out = []; dryRun();
assert(out.join('\n').includes('=== Empty (modify): 0 messages - NOTHING FOUND'), 'empty label flagged');
assert(out.join('\n').includes('=== No invitations (trash): 0 messages\n'), 'an empty deletion is normal');
out = []; finish(); assert(!props.before && out.join('\n').includes('security-checkup'), 'finish() forgets the count and gives the checkup');
process.stdout.write('ALL CHECKS PASSED\n');
