// FILE: Config.gs - paste it here, replacing EVERYTHING.
// Gmail Cleanup: configuration. The assistant writes the whole file (usually twice: one for
// the analysis, one for the cleanup). The owner replaces all of it and runs the function the
// assistant names. Nothing in this file runs by itself: Code.gs reads it.
//
// Options shared by operations, filters and maintenance:
//   label: 'Name' or 'Parent/Child'  (created if missing, with a color)
//   archive: true                    (removes from the Inbox)
//   markRead: true
//   important: true | false
//   trash: true                      (never touches starred messages, nor labeled ones: the script adds
//                                     -is:starred -has:userlabels to the query by itself)
//   evenIfLabeled: true              (with trash: labeled messages are trashed too, starred ones still not)
//
// Only in operations:
//   filter: true                     (run() also creates a filter with the same query and actions, for new mail)
//   filter: 'query'                  (the same, with its own query: for Offers, without newer_than:30d)
//
// Optional, with their defaults: limit: 20000 (maximum messages per operation, against a badly
// written query), sample: 150 (messages examined for the senders in the reports).

const CONFIG = {
  // Printed on the first line of every report: the owner checks they pasted the right file.
  name: 'Configuration 1 of 2: analysis',

  // Searches run by analyze(), on top of the default ones in Code.gs (promotions, updates, social,
  // primary, unread, important, large, codes, invoices), then the census of company senders.
  // They change nothing.
  searches: [
    // 'from:(linkedin.com OR indeed.com)',
  ],

  // Operations run by dryRun() and run().
  // With trash: true, dryRun() only marks the messages with the label "Gmail Cleanup/To trash"
  // and run() trashes the marked ones. The other options are applied by run().
  // Messages that an operation here labels are never marked to trash, unless the trash
  // operation has evenIfLabeled: true (disposable mail: codes, shipping notices, ...).
  operations: [
    // { name: 'Finance', query: 'from:(paypal.com)', label: 'Finance', filter: true },
    // { name: 'Offers', query: 'category:promotions newer_than:30d -is:important', label: 'Offers', archive: true, markRead: true,
    //   filter: 'category:promotions -is:important' },
    // { name: 'Promotions', query: 'category:promotions older_than:30d -is:important', trash: true },
    // { name: 'Codes', query: 'subject:("verification code") older_than:7d', trash: true, evenIfLabeled: true },
  ],

  // Filters with no operation of their own: they apply to incoming mail only. run() creates them.
  // A filter that matches an operation goes in the operation, as filter: true.
  filters: [
    // { query: 'from:(netflix.com OR spotify.com)', important: false },
    // { query: 'from:(notification@facebookmail.com)', trash: true },
  ],

  // Operations run by maintenance() on the first day of every month. run() switches it on
  // when this list is not empty. Same format as operations, but here trash: true trashes
  // right away, with no dry run.
  maintenance: [
    // { name: 'Old offers', query: 'label:offers older_than:30d', trash: true, evenIfLabeled: true },
  ],
};
