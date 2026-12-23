// Config.gs: paste it here, replacing EVERYTHING. Code.gs reads it; nothing here runs by itself.
//
// Options of operations, filters and maintenance:
//   label: 'Name' or 'Parent/Child' (created if missing, with a color)   archive: true   markRead: true
//   important: true | false
//   trash: true          (never starred messages, nor labeled ones: the script adds the exclusions itself)
//   evenIfLabeled: true  (with trash: labeled messages too, starred ones still not)
//   filter: true         (operations only: run() also makes a filter with the same query and actions)
//   filter: 'query'      (the same, with its own query: Offers, without newer_than:30d)
// Word lists, usable in any query as $name, English and Italian words included:
//   $invoices $bookings $codes $shipping $signin $security $applications $jobalerts $people
//   only lowercase names are lists ("$USD" stays as written); e.g. '$codes older_than:7d', 'from:(google.com) -$signin', 'is:important -$people'
// Optional: limit: 20000 (most messages per operation), sample: 150 (messages read for each report).

const CONFIG = {
  name: 'Configuration 1 of 2: analysis', // first line of every report: the owner checks it

  // analyze(): extra searches, on top of promotions, updates, social, primary, unread, important,
  // large, codes and invoices. They change nothing.
  searches: [
    // 'from:(linkedin.com OR indeed.com)',
  ],

  // dryRun() counts them and marks what to trash; run() applies them, in this order (labels first).
  // What an operation here labels is not trashed, unless the deletion has evenIfLabeled.
  operations: [
    // { name: 'Finance', query: 'from:(paypal.it) -category:promotions', label: 'Finance', archive: true, markRead: true, filter: true },
    // { name: 'Offers', query: 'category:promotions newer_than:30d -is:important', label: 'Offers', archive: true, markRead: true, filter: 'category:promotions -is:important' },
    // { name: 'Old promotions', query: 'category:promotions older_than:30d -is:important', trash: true },
    // { name: 'Codes', query: '$codes older_than:7d', trash: true, evenIfLabeled: true },
  ],

  // Filters with no operation of their own, for new mail only.
  filters: [
    // { query: 'from:(netflix.com OR spotify.com)', important: false },
  ],

  // maintenance(), on the 1st of every month; run() turns it on when this is not empty.
  // Here trash: true trashes right away, with no dry run.
  maintenance: [
    // { name: 'Old offers', query: 'label:offers older_than:30d', trash: true, evenIfLabeled: true },
  ],
};
