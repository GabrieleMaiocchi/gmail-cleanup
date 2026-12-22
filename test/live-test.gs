// Live test on a throwaway Gmail account: never on a real mailbox.
// Install the script as in references/installation.md, but in step 2.3 paste
// this file instead of Config.gs. Then run, in order, and compare with check():
//
//   1. seed()               22 messages land in the Inbox (10 shop, 5 bank, 3 family, 4 news)
//   2. analyze()            first line "Mailbox: <address> | Live test | program main", then "Before: ...",
//                           the default searches plus the three below, the security report. Changes nothing.
//                           "from:bank.test" shows "alerts@bank.test 5"; "people at" lines show no address
//      In the Run menu: only analyze, dryRun, run, undo, finish, disableMaintenance, maintenance,
//      seed and check (the names ending in "_" are hidden).
//   3. dryRun()             Bank codes 0 (5 more kept because they get a label), Promotions 10 (trash),
//                           Finance 5 (modify)
//      No new permission was asked (the dry run is saved with PropertiesService).
//      In Gmail, star ONE shop message.
//   4. run(), check()       "kept 1 starred"; shop in Trash 9, in Inbox 1; bank in Trash 0; Finance 5, unread 0;
//                           family in Inbox 3; Filters 2; Triggers 1 (run() did both)
//      In Gmail: the 9 messages are in Trash; "Finance" and "Test" have a color,
//      "Test/Filter" has the color of "Test", the "Gmail Cleanup" labels are grey.
//   5. undo(), check()      shop in Trash 0, in Inbox 10
//   6. dryRun(), run(), finish(), check()   run() prints "Already exists" twice; marked 0
//                           shop in Trash 9 (the starred one is never marked), no "Gmail Cleanup"
//                           labels left, Filters 2, Triggers 1
//      Send this account a mail with subject "gmail-cleanup-filter-test":
//      it arrives archived with the label "Test/Filter".
//   7. maintenance(), check()  news in Trash 4, one unread report in the Inbox
//   8. disableMaintenance(), check()   Triggers 0
//   9. undo(), check()      news in Trash 0 (the maintenance trash is undoable too)
//
// Clean up: delete the script project and remove its access on myaccount.google.com/connections.

const CONFIG = {
  name: 'Live test',
  searches: ['from:shop.test', 'from:bank.test', 'is:unread'],
  operations: [
    // Overlaps with Finance on purpose: the bank messages get the label and are not trashed.
    { name: 'Bank codes', query: 'from:bank.test', trash: true },
    { name: 'Promotions', query: 'from:shop.test', trash: true },
    { name: 'Finance', query: 'from:bank.test', label: 'Finance', markRead: true },
  ],
  filters: [
    { query: 'subject:(gmail-cleanup-filter-test)', label: 'Test/Filter', archive: true },
    { query: 'from:(bank.test)', label: 'Finance' },
  ],
  maintenance: [
    { name: 'Digest', query: 'from:news.test in:inbox', trash: true },
  ],
};

function seed() {
  const me = Gmail.Users.getProfile('me').emailAddress;
  const senders = [
    ['Shop <promo@shop.test>', 'Sale: 50% off', 10],
    ['Bank <alerts@bank.test>', 'Your monthly statement', 5],
    ['Mum <mum@family.test>', 'Dinner on Sunday?', 3],
    ['News <digest@news.test>', 'Weekly digest', 4],
  ];
  senders.forEach(function (s) {
    for (let i = 1; i <= s[2]; i++) {
      const raw = 'From: ' + s[0] + '\r\nTo: ' + me + '\r\nSubject: ' + s[1] + ' #' + i +
        '\r\nDate: ' + new Date().toUTCString() + '\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\nTest message.';
      Gmail.Users.Messages.insert({ raw: Utilities.base64EncodeWebSafe(raw, Utilities.Charset.UTF_8), labelIds: ['INBOX', 'UNREAD'] }, 'me');
    }
  });
  console.log('Inserted 22 test messages.');
}

function check() {
  [
    ['shop in Inbox', 'from:shop.test in:inbox'],
    ['shop in Trash', 'from:shop.test in:trash'],
    ['bank in Trash', 'from:bank.test in:trash'],
    ['Finance', 'label:finance'],
    ['Finance unread', 'label:finance is:unread'],
    ['family in Inbox', 'from:family.test in:inbox'],
    ['news in Trash', 'from:news.test in:trash'],
    ['Marked to trash', 'label:gmail-cleanup-to-trash'],
    ['Maintenance report unread', 'subject:"monthly maintenance" is:unread'],
  ].forEach(function (c) { console.log(c[0] + ': ' + findMessages_(c[1], 0, null, true).length); });
  console.log('"Gmail Cleanup" labels: ' + (Gmail.Users.Labels.list('me').labels || [])
    .filter(function (l) { return l.name.indexOf(ROOT) === 0; }).length);
  console.log('Filters: ' + (Gmail.Users.Settings.Filters.list('me').filter || []).length);
  console.log('Triggers: ' + ScriptApp.getProjectTriggers().length);
}
