# Reference queries

These are templates: fill the `<...>` placeholders with the person's senders (see `senders.md` and the interview). Subject keywords are in English: add those in the owner's language (see [Keywords in other languages](#keywords-in-other-languages)). Always test each query with `dryRun()` or in search first.

## Writing rules

- **Positive sender lists** (`from:(a.com OR b.com OR news@c.com)`) instead of long `-subject:(a OR b OR ...)` exclusions: filters often ignore long exclusions, even when search honors them.
- **Genre labels exclude advertising:** add `-category:promotions` to every label that selects by sender (Finance, Shopping, Travel, Accounts and services, ...). Otherwise a shop's advertising gets the shop's label, which also saves it from deletion: advertising goes to Offers or to the trash.
- Group subjects with parentheses: `subject:(invoice OR receipt)`. Watch out for ending up with `subject:(subject:(...`.
- Deletions (`trash: true`) get `-is:starred -has:userlabels` from the script itself (only `-is:starred` with `evenIfLabeled`): do not write them. Add `-is:important` when a deletion selects by category rather than by an explicit list of senders (exception: disposable mail). Operations that only modify keep their own exclusions.
- In search, sub-labels are written with a hyphen: `Work/Job alerts` → `label:work-job-alerts`. Excluding the parent label does not exclude its children: list them one by one.

## Basic labels

| Label | Query |
|---|---|
| Family | `from:(<all the addresses given by the owner>)` |
| Finance | `from:(paypal.com OR <the person's banks, payment apps and insurers, with all their domains>) -from:(<newsletter addresses of those same senders>) -category:promotions` |
| Invoices | `(subject:(invoice OR receipt OR "credit note") OR from:(invoice OR billing)) -subject:(baggage) -from:(<business.amazon.* domains>)` |
| Shopping | `from:(<amazon.* and ebay.* domains> OR <other online shops>) -from:(<business.amazon.* domains>) -category:promotions` |
| Travel | `from:(<transport companies, accommodation and rentals used by the person>) -category:promotions` |
| Health | `from:(<hospitals, clinics, labs, doctors and the regional health service the person uses, with all their domains>) -category:promotions` |
| Public offices | `from:(<pensions and social security, tax office, region, town hall, other public bodies, with their full domains>) -category:promotions` |
| Accounts and services | `from:(accounts.google.com OR <online accounts, subscriptions, phone, internet and energy providers the person uses, with all their domains>) -category:promotions` |

Invoices also looks for the word in the sender's address, because some companies send invoices from `invoice@...` or `shop-fattura@...` with a subject that does not say so. Check it with search first, as for every query.

The Invoices exclusions remove the most frequent false positives: baggage notices are not payment receipts, and Amazon Business sends advertising that talks about invoices.

Accounts and services is "label only": its filter archives and marks as read, but keeps security alerts in the Inbox by adding the sign-in alert subjects (Disposable mail, below, in the owner's language too) as `-subject:(...)` to the filter's query only: `filter: '<query> -subject:(...)'` in the operation.

## Sub-labels (only if the owner wants them)

| Label | Query | Typical actions |
|---|---|---|
| Work/Job alerts | `from:(jobalerts-noreply@linkedin.com OR jobs-noreply@linkedin.com OR jobs-listings@linkedin.com OR match.indeed.com OR <other job sites>) -subject:application` | archive |
| Work/Offers | `from:(inmail-hit-reply@linkedin.com OR <agencies named by the owner>)` | |
| Work/Applications | `subject:("application received" OR "job application" OR "your application" OR "thank you for applying") -from:(hit-reply@linkedin.com OR inmail-hit-reply@linkedin.com OR jobalerts-noreply@linkedin.com)` | |
| Work/Interviews | `subject:(interview) -from:(medium.com OR linkedin.com)` | important: true |
| Travel/Bookings | `from:(<Travel senders>) subject:(ticket OR booking OR reservation OR confirmation OR "check-in" OR boarding OR itinerary OR receipt OR refund OR cancellation)` | |
| Travel/Offers | `from:(<marketing addresses only: newsletter@..., news@..., comparison sites such as skyscanner.com>)` | archive, markRead |
| Invoices/<sender> | `from:<sender's domain> subject:(invoice OR receipt)` | |

Two sibling labels (e.g. Travel/Bookings and Travel/Offers) must not overlap: check that `label:a label:b` returns 0.

## Cleanup

| Operation | Query | Action |
|---|---|---|
| Offers (full path) | `category:promotions newer_than:30d -is:important -from:(<kept newsletters, all domains>)` | label Offers, archive, markRead, `filter: 'category:promotions -is:important -from:(<kept newsletters>)'` |
| Promotions | `category:promotions -is:important -from:(<kept newsletters, all domains>)`, with `older_than:30d` when Offers is used | trash |
| Important promotions (to review) | `category:promotions is:important -is:starred` | none: dryRun() counts it, run() does nothing |
| Updates: noise | `category:updates from:(<noise senders>)` | trash |
| Updates: old job alerts | `category:updates from:(<alert senders>) older_than:1m` | trash, `evenIfLabeled: true` |
| Updates: the rest (full path only) | `category:updates -is:important -from:(<transactional + kept newsletters, all domains>)` | trash |
| Social | `category:social -is:important -subject:(password OR security OR "sign-in" OR code)` | trash |
| Leftover newsletters | `from:(<list>)` | trash, `filter: true` |

## Disposable mail

Deleted even if labeled: these operations have `evenIfLabeled: true`. Only starred messages and Invoices are excluded. Invoices is excluded by its subject words as well as by its label, because the label is created in the same cycle and does not exist yet during the dry run.

| Type | Query |
|---|---|
| Codes and OTPs | `subject:("verification code" OR "security code" OR "sign-in code" OR "login code" OR OTP OR "one-time") older_than:7d` |
| Shipping and delivery | `(subject:(shipped OR shipment OR "out for delivery" OR delivered OR tracking OR parcel) OR from:(<couriers and parcel lockers found in the mailbox>)) older_than:1m -category:promotions -label:invoices -subject:(invoice OR receipt OR "credit note")`: adverts that offer "free shipping" are left to the promotions rules |
| File transfers | `from:(wetransfer.com OR <other file transfer services found>) older_than:1m`: their links expire after a few days |
| Sign-in alerts | `subject:("new sign-in" OR "security alert" OR "new login" OR "new device") older_than:3m` |
| Invitations to past events | `filename:invite.ics older_than:1m` |
| Forgotten drafts | `in:drafts older_than:6m` (review only, never trashed by the script) |

Never use the word "code" on its own: it also matches tax codes and booking codes. Order confirmations are kept.

## Storage

| Search | Notes |
|---|---|
| `larger:20M`, then `larger:10M` | largest first |
| `has:attachment larger:5M older_than:2y` | old attachments |
| `in:sent larger:5M` | sent attachments take space too |

## Importance

`is:important -is:starred -in:sent -label:<each important label, sub-labels one by one> -from:(gmail.com OR googlemail.com OR outlook.com OR hotmail.com OR live.com OR icloud.com OR yahoo.com OR <personal mail providers in the owner's country>)` → operation with `important: false`.

Excluding personal mail domains keeps every message written by a real person important.

## Maintenance

| Query | Action |
|---|---|
| `category:updates in:inbox older_than:1m -is:starred -label:<bookings label, if any>` | archive |
| `label:offers older_than:30d` (full path with Offers) | trash, `evenIfLabeled: true` |
| the Promotions query, with `older_than:7d` (light path, or without Offers) | trash |
| the disposable mail queries | trash, `evenIfLabeled: true` |
| `label:<job alerts label> older_than:1m` | trash, `evenIfLabeled: true` |

Deletions skip labeled messages unless they have `evenIfLabeled: true`: a maintenance query that searches a label needs it, or it never trashes anything.

## Keywords in other languages

Add the owner's language keywords to the English ones (`subject:(invoice OR receipt OR fattura OR ricevuta)`). Italian, tested on a real mailbox:

| Use | Italian keywords | Known false positives |
|---|---|---|
| Invoices | fattura, fatture, ricevuta, "nota di credito" (fattura, fatturazione also in `from:`) | `"prenotazione ricevuta"` and `"candidatura ricevuta"` (ricevuta also means "received"), bagaglio: exclude them with `-subject:(...)` |
| Applications | candidatura, "percorso di selezione" | job alerts titled "candidatura spontanea": exclude `-subject:candidatura` from Job alerts |
| Interviews | colloquio, intervista | |
| Bookings | biglietto, prenotazione, conferma, imbarco, itinerario, rimborso, cancellazione, annullamento | |
| Codes | "codice di verifica", "codice di accesso", "codice di sicurezza" | never `codice` alone: it matches "codice fiscale" and "codice prenotazione" |
| Shipping | spedito, spedizione, "in consegna", consegnato, pacco, tracciamento | "spedizione gratuita" in adverts: the shipping query already leaves out `category:promotions` |
| Sign-in alerts | "nuovo accesso", "avviso di sicurezza", "accesso effettuato" | |
| Social security alerts | sicurezza, accesso, codice | |
| Personal mail domains | libero.it, alice.it, tim.it, virgilio.it, hotmail.it, outlook.it, yahoo.it | |
