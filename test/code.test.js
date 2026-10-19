// Runs Code.gs against a fake Gmail: node test/code.test.js
const assert = require('assert');
// Fake Gmail: messages with labelIds; q is "promo" or "paypal" or "in:trash" or ''.
const msgs = {};
for (let i = 0; i < 2500; i++) msgs['p' + i] = { labelIds: ['INBOX', 'CATEGORY_PROMOTIONS'], kind: 'promo' };
for (let i = 0; i < 3; i++) msgs['f' + i] = { labelIds: ['INBOX'], kind: 'paypal' };
let labels = [{ id: 'INBOX', name: 'INBOX' }, { id: 'TRASH', name: 'TRASH' }], nextId = 1, filters = [], triggers = [];
const match = (m, q) => !q || q === 'in:trash' || (q === 'promo' && m.kind === 'promo' && !m.labelIds.some(l => l.startsWith('Label_'))) || (q === 'paypal' && m.kind === 'paypal');
let inserted = [];
global.Utilities = { Charset: { UTF_8: 'UTF-8' }, base64EncodeWebSafe: s => Buffer.from(s).toString('base64url') };
global.Gmail = { Users: {
  getProfile: () => ({ emailAddress: 'owner@example.com' }),
  Messages: {
    list(_, o) {
      let ids = Object.keys(msgs).filter(id => {
        const m = msgs[id];
        if (!o.includeSpamTrash && m.labelIds.includes('TRASH')) return false;
        if (o.q === 'in:trash' && !m.labelIds.includes('TRASH')) return false;
        return match(m, o.q) && (o.labelIds || []).every(l => m.labelIds.includes(l));
      });
      const start = +(o.pageToken || 0), end = start + o.maxResults;
      return { messages: ids.slice(start, end).map(id => ({ id })), nextPageToken: end < ids.length ? String(end) : undefined, resultSizeEstimate: ids.length };
    },
    insert(r) { inserted.push(r); },
    get: (_, id) => ({ payload: { headers: [{ name: 'From', value: 'X <x@promo.com>' }, { name: 'Subject', value: 'Sale' }] } }),
    batchModify(r) {
      assert(r.ids.length <= 1000);
      r.ids.forEach(id => { const m = msgs[id];
        m.labelIds = m.labelIds.filter(l => !(r.removeLabelIds || []).includes(l)).concat((r.addLabelIds || []).filter(l => !m.labelIds.includes(l))); });
    },
  },
  Labels: {
    list: () => ({ labels: labels.slice() }),
    create(r) { const l = { id: 'Label_' + nextId++, name: r.name }; labels.push(l); return l; },
    remove(_, id) { labels = labels.filter(l => l.id !== id); Object.values(msgs).forEach(m => m.labelIds = m.labelIds.filter(x => x !== id)); },
  },
  Settings: { Filters: { list: () => ({ filter: filters }), create(f) { filters.push(f); } } },
} };
global.ScriptApp = {
  getProjectTriggers: () => triggers, deleteTrigger: t => triggers = triggers.filter(x => x !== t),
  newTrigger: fn => ({ timeBased: () => ({ onMonthDay: () => ({ atHour: () => ({ create: () => triggers.push({ getHandlerFunction: () => fn }) }) }) }) }),
};
console.log = () => {};
const vm = require('vm'); const fs = require('fs'); const dir = __dirname + '/../skills/gmail-cleanup/assets/';
vm.runInThisContext(fs.readFileSync(dir + 'Code.gs', 'utf8') + '\n' + fs.readFileSync(dir + 'Config.gs', 'utf8').replace('const CONFIG', 'var CONFIG'));
const n = (pred) => Object.values(msgs).filter(pred).length;
const lab = name => (labels.find(l => l.name === name) || {}).id;

CONFIG.sample = 5;
CONFIG.operations = [{ name: 'Promos', query: 'promo', trash: true }, { name: 'Count only', query: 'paypal' }];
dryRun(); dryRun(); // second run must reset, not double up or hide messages
assert.strictEqual(n(m => m.labelIds.includes(lab('Gmail Cleanup/To trash'))), 2500, 'dryRun marks all promos, idempotent');
assert.strictEqual(n(m => m.labelIds.includes('TRASH')), 0, 'dryRun deletes nothing');
msgs.p0.labelIds = msgs.p0.labelIds.filter(l => l !== lab('Gmail Cleanup/To trash')); // owner saves one
run();
assert.strictEqual(n(m => m.labelIds.includes('TRASH')), 2499, 'run trashes only marked');
assert(!msgs.p0.labelIds.includes('TRASH'), 'saved message kept');
assert.strictEqual(n(m => m.labelIds.includes(lab('Gmail Cleanup/To trash'))), 0, 'to-trash label emptied');
assert.strictEqual(n(m => m.labelIds.includes('INBOX') && m.kind === 'paypal'), 3, 'count-only op untouched');
undo();
assert.strictEqual(n(m => m.labelIds.includes('TRASH')), 0, 'undo restores all');
CONFIG.operations = [{ name: 'Finance', query: 'paypal', label: 'Finance', archive: true }];
dryRun(); run();
assert(msgs.f0.labelIds.includes(lab('Finance')) && !msgs.f0.labelIds.includes('INBOX'), 'modify op labels + archives');
finish();
assert(!lab('Gmail Cleanup') && !lab('Gmail Cleanup/Trashed'), 'finish removes service labels');
CONFIG.filters = [{ query: 'q1', label: 'Work/Job alerts', archive: true, markRead: true }, { query: 'q2', trash: true }];
createFilters(); createFilters();
assert.strictEqual(filters.length, 2, 'filters not duplicated');
assert.deepStrictEqual(filters[0].action.removeLabelIds, ['INBOX', 'UNREAD']);
assert(lab('Work') && lab('Work/Job alerts'), 'parent label created');
assert.deepStrictEqual(filters[1].action, { addLabelIds: ['TRASH'] });
enableMaintenance(); enableMaintenance();
assert.strictEqual(triggers.length, 1, 'one maintenance trigger');
CONFIG.maintenance = [{ name: 'Promos', query: 'promo', trash: true }];
maintenance();
assert.strictEqual(n(m => m.labelIds.includes('TRASH') && m.labelIds.includes(lab('Gmail Cleanup/Trashed'))), 2500, 'maintenance trashes with undo label');
assert.strictEqual(inserted.length, 1, 'maintenance report inserted');
assert.deepStrictEqual(inserted[0].labelIds, ['INBOX', 'UNREAD']);
assert(Buffer.from(inserted[0].raw, 'base64url').toString().includes('Promos: 2500 messages trashed'), 'report lists counts');
disableMaintenance(); assert.strictEqual(triggers.length, 0);
process.stdout.write('ALL CHECKS PASSED\n');
