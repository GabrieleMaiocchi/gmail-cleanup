# Reference queries

Templates: fill `<...>` with the senders of the census (`senders.md`). `$name` is a word list built into the script (English and Italian): write the name, never the words. For another language, add its words: `($codes OR subject:("código de verificación"))`.

## Writing rules

- **Senders as the census shows them:** its main domain (`indeed.com`, `uber.com`), not guessed addresses. A sub-address only to split one company in two (`jobalerts-noreply@linkedin.com`).
- **Positive sender lists** (`from:(a.com OR b.com)`), not long `-subject:(...)` exclusions: filters often ignore those.
- **Genre labels add `-category:promotions`**, so a shop's adverts go to Offers or the trash, not to its label.
- **Label-only labels add `-$signin`**, so a bank's or a shop's security alert is not archived: it stays in the Inbox, under Security alerts. They also leave out what an Inbox label takes, so a ticket is not archived: Travel adds `-$bookings`, and `-label:<label>` for each Inbox label the owner already had (it holds tickets the word lists miss). **Invoices never archives**: it only adds its label, and the sender's own label decides (a pagoPA receipt stays in the Inbox under Public offices, a bill is archived under Accounts and services).
- **Deletions:** the script adds `-is:starred -has:userlabels` (only `-is:starred` with `evenIfLabeled`): never write them. Add `-is:important` when a deletion selects by category.
- **Sub-labels** in search: `Work/Job alerts` → `label:work-job-alerts`. Excluding a parent does not exclude its children.

## Labels

| Label | Query | Arrives in |
|---|---|---|
| Family | `from:(<addresses of family and friends>)` | Inbox |
| Work | `from:(<addresses of colleagues and clients>)` | Inbox |
| Security alerts | `$signin` | Inbox |
| Finance | `from:(<banks, payment apps, insurers, all their domains>) -category:promotions -$signin` | label only |
| Invoices | `($invoices OR from:(invoice OR billing)) -subject:(baggage OR bagaglio OR "prenotazione ricevuta" OR "candidatura ricevuta") -from:(<business.amazon.* domains>)` | where its sender's label puts it: no `archive`, no `markRead` |
| Shopping | `(from:(<shops, food delivery>) OR from:"Uber Eats") -category:promotions -$signin` | label only |
| Travel | `from:(<transport, accommodation, rides>) -from:"Uber Eats" -category:promotions -$signin -$bookings` | label only |
| Travel/Bookings | `from:(<Travel senders>) -from:"Uber Eats" $bookings` | Inbox |
| Health | `from:(<hospitals, clinics, labs, health service>) -category:promotions` | Inbox |
| Public offices | `from:(<pensions, tax office, region, town hall, pagopa>) -category:promotions` | Inbox |
| Accounts and services | `from:(<online accounts, subscriptions, phone, energy>) -category:promotions -$signin` | label only |
| Work/Job alerts | `$jobalerts -$applications` | label only |
| Work/Applications | `$applications -from:jobalerts-noreply@linkedin.com` | Inbox |
| Newsletters (kept) | `from:(<the newsletters the owner reads>) -$signin` | label only |

A shop or a local sender writing in Primary (a herbalist's news, a gym) goes into its genre's label or an explicit deletion. Never a catch-all label ("Other", "Altro"): what has no genre stays as it is.

## Cleanup

| Operation | Query | Action |
|---|---|---|
| Offers (full path) | `category:promotions newer_than:30d -is:important -from:(<kept newsletters>)` | label Offers, archive, markRead, `filter: 'category:promotions -is:important -from:(<kept newsletters>)'` |
| Old promotions | the same with `older_than:30d` (no Offers: without it) | trash |
| Important promotions | `category:promotions is:important` | none: counted for the plan, never trashed |
| Updates: noise | `category:updates from:(<noise senders>)` | trash |
| Updates: the rest (full path) | `category:updates -is:important -from:(<transactional and kept, all domains>)` | trash |
| Social | `category:social -is:important -$security -$signin -$jobalerts` | trash |
| Old job alerts | `$jobalerts -$applications older_than:1m` | trash, `evenIfLabeled` |
| Leftover newsletters | `from:(<list>)` | trash, `filter: true` |

## Disposable mail

All `trash: true, evenIfLabeled: true`, except past invitations, so that labeled ones (interviews, family, appointments) are kept. Only starred messages are kept, and invoices and security alerts because the queries exclude them (`-label:<invoices label> -$invoices`: the label does not exist yet during the first dry run; `-$signin`).

| Type | Query |
|---|---|
| Codes | `$codes older_than:7d -label:<invoices label> -$invoices -$signin` |
| Shipping | `($shipping OR from:(<couriers in the census>)) older_than:1m -category:promotions -label:<invoices label> -$invoices -$signin` |
| File transfers | `from:(wetransfer.com OR <others found>) older_than:1m` |
| Past invitations | `filename:invite.ics older_than:1m -$people` |

Shipping notices from shops (Amazon "your order has shipped") are disposable too: the order confirmation is kept, by Shopping and Invoices. **Security alerts** (new sign-in, new device, password changed) are never deleted, from any sender: they get their own label in the Inbox, and every deletion that could reach them leaves them out (`-$signin`). Never `code` or `codice` alone in a deletion: it matches tax and booking codes.

## Importance

`is:important -is:starred -in:sent -label:<each Inbox label> -$people -from:(<people at company domains, e.g. a colleague>)` → `important: false`.

## Storage

`larger:20M`, then `larger:10M`; `has:attachment larger:5M older_than:2y`; `in:sent larger:5M`.

## Maintenance

| Query | Action |
|---|---|
| `category:updates in:inbox older_than:1m -is:starred -label:<each Inbox label>` (appointments can be months ahead) | archive |
| `label:offers older_than:30d -label:<bookings label> -label:<invoices label>` (or the promotions query with `older_than:7d` without Offers) | trash, `evenIfLabeled` |
| every disposable mail query | trash, `evenIfLabeled` (not past invitations) |
| `label:<job alerts label> older_than:1m` | trash, `evenIfLabeled` |
