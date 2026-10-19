// Gmail Cleanup: configuration.
// The assistant rewrites this whole file for every phase. The owner replaces
// all of it and runs the function the assistant names.
//
// Options shared by operations, filters and maintenance:
//   label: 'Name' or 'Parent/Child'  (created if missing)
//   archive: true                    (removes from the Inbox)
//   markRead: true
//   important: true | false
//   trash: true

const CONFIG = {
  // Maximum messages per operation: protects against a badly written query.
  limit: 20000,

  // How many messages to examine for the sender sample in the reports.
  sample: 150,

  // Searches run by analyze().
  searches: [
    'category:promotions',
    'category:updates',
    'category:social',
    'category:primary',
    'is:unread',
    'is:important',
    'larger:10M',
    'subject:("verification code" OR "security code" OR OTP)',
    'subject:(invoice OR receipt)',
  ],

  // Operations run by dryRun() and run().
  // With trash: true, dryRun() only marks the messages with the label "Gmail Cleanup/To trash"
  // and run() trashes the marked ones. The other options are applied by run().
  // Do not put operations that trash and operations that label the same messages
  // in the same configuration.
  operations: [
    // { name: 'Promotions', query: 'category:promotions -is:starred -is:important -has:userlabels', trash: true },
    // { name: 'Finance', query: 'from:(paypal.com)', label: 'Finance' },
  ],

  // Filters created by createFilters(): they apply to incoming mail.
  // For mail already in the mailbox, add an operation with the same query.
  filters: [
    // { query: 'from:(paypal.com)', label: 'Finance' },
    // { query: 'from:(jobalerts-noreply@linkedin.com)', label: 'Work/Job alerts', archive: true, markRead: true },
    // { query: 'from:(netflix.com OR spotify.com)', important: false },
    // { query: 'from:(notification@facebookmail.com)', trash: true },
  ],

  // Operations run by maintenance(), which runs by itself every month after enableMaintenance().
  // Same format as operations, but here trash: true trashes right away, with no dry run.
  maintenance: [
    // { name: 'Promotions', query: 'category:promotions older_than:7d -is:starred -is:important -has:userlabels -from:(...)', trash: true },
  ],
};
