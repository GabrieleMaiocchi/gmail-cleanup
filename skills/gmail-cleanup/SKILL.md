---
name: gmail-cleanup
description: Cleans up and reorganizes a Gmail mailbox through a Google Apps Script that the owner installs once. The assistant runs the interview, writes the configurations, reads the reports and checks the results; the owner approves. Creates labels and filters, deletes promotions, notifications and disposable mail, frees up storage, reviews account security and sets up automatic monthly maintenance. Use it when someone asks to clean up, tidy, organize or declutter their Gmail.
license: MIT
---

# Gmail Cleanup

This skill guides the assistant (any AI) through cleaning up a Gmail mailbox. The heavy lifting is done by a Google Apps Script that runs in the owner's account.

- **The assistant** runs the interview, writes the script configurations, reads the reports, checks the results and proposes the next step.
- **The owner** installs the script once, pastes the configurations, runs the functions and approves deletions. They are the reviewer.

Talk to the owner in their language. Label names follow the owner's language too (the English names below are defaults). Gmail menu names are given in English: the owner's Gmail may show them translated.

## Files

| File | Purpose |
|---|---|
| `assets/Code.gs` | the script logic. Handed over as is and never edited |
| `assets/Config.gs` | configuration template. The assistant rewrites it **in full** for every cycle |
| `assets/appsscript.json` | manifest with only the required permissions. Handed over as is, except `timeZone`, which the assistant sets to the owner's IANA time zone (e.g. `Europe/Rome`) |
| `references/installation.md` | step-by-step instructions for the owner. Handed over to them |
| `references/senders.md` | common senders by genre, with their domains |
| `references/queries.md` | all reference queries, phase by phase |

## What the assistant needs

No special tools: it only needs to write text and read what the owner pastes.

- **If the assistant has access to the mailbox** (for example a Gmail connector), it uses it for checks: after a `dryRun()` it searches `label:gmail-cleanup-to-trash` and looks at the senders and a sample of messages. It can also sort by hand the few cases the queries miss.
- **If it does not**, it works from the **Execution log** the owner copies and pastes. `analyze()` and `dryRun()` print counts, top senders and sample subjects for exactly this purpose.

## Script functions

| Function | What it does |
|---|---|
| `analyze()` | for each search in `CONFIG.searches`: estimated message count, top senders, sample subjects |
| `checkSecurity()` | lists automatic forwarding, forwarding addresses, POP, IMAP and all existing filters |
| `dryRun()` | for each operation: count and sample. Operations with `trash: true` are only **marked** with the label `Gmail Cleanup/To trash`. Deletes nothing. Every dry run first clears the marks of the previous one |
| `run()` | applies the other operations' options (label, archive, ...), then trashes **only** the marked messages |
| `undo()` | restores from the trash everything trashed since the last `finish()` |
| `finish()` | closes the cycle: deletes the service labels. Afterwards `undo()` no longer works, but the Gmail trash keeps everything for 30 days |
| `createFilters()` | creates the filters in `CONFIG.filters`, skipping those that already exist |
| `enableMaintenance()` / `disableMaintenance()` | runs `CONFIG.maintenance` on the first day of every month and leaves a report in the Inbox |

Script permissions: `gmail.modify`, `gmail.settings.basic`, `script.scriptapp`. The script **cannot** permanently delete mail. Never add other permissions.

**Tell the owner before they authorize:** Google describes `gmail.modify` as "Read, compose, and send emails". No narrower permission allows trashing. The script contains no code that sends mail, and the owner can check by searching for `.send(` in `Code.gs`: there are no matches.

## The cycle

Phases 3, 5 and 6 each run **one** cycle:

1. The assistant writes the full `Config.gs` and says which function to run.
2. The owner replaces `Config.gs`, saves and runs `dryRun()`.
3. The assistant checks: the pasted log, or the mailbox directly. It looks for false positives, senders that should be protected and suspicious counts (a count that hits the limit means a wrong query). If needed, it fixes the configuration and the dry run is repeated.
4. After the last dry run, the owner can open the `Gmail Cleanup/To trash` label in Gmail and remove the label from any message they want to keep.
5. The assistant shows a summary: what will be trashed, what will be modified, how many messages. **It asks for explicit confirmation.**
6. The owner runs `run()`, then `createFilters()` if the configuration has filters.
7. The assistant verifies: `label:gmail-cleanup-to-trash` must return 0 and the trashed queries must return only the messages the owner chose to keep. It also checks a sample of the trash (`in:trash label:gmail-cleanup-trashed`).
8. If everything is fine, the owner runs `finish()`. If something went wrong, they run `undo()`, the assistant fixes the configuration and the cycle starts again.

## Principles

1. **Always ask for confirmation before trashing**, with the `dryRun()` summary.
2. **Protect first, then delete.** Senders to keep are written down by **name** and then translated into **all** their domains: companies often use more than one (`company.it`, `company.com`, `news.company.com`). Verify with `analyze()` or with search.
3. **Delete advertising, archive transactions.** Receipts, contracts, insurance policies, tickets and bank communications are never deleted.
4. **Every bulk deletion includes** `-is:starred -has:userlabels`, plus `-is:important` when it selects by category rather than by an explicit list of senders. That is why labels come before deletions. Only exception: disposable mail.
5. **Never put operations that trash and operations that label the same messages in the same configuration**: a message labeled by `run()` would be trashed anyway. That is why labeling (phase 3) and deleting (phase 5) are separate cycles.
6. **Labels are genres.** Common senders (`references/senders.md`) are sorted without asking. Everything personal is asked first: people, sub-labels, local senders, newsletters to keep, filter actions.
7. **Upcoming bookings stay in the Inbox**: check them after every cycle that touches them.
8. **Filters only apply to future mail.** For mail already in the mailbox, add an operation with the same query.
9. **One full configuration per cycle.** The owner never edits pieces of code by hand.
10. **The state file.** At the start the assistant creates a state file (or a memory, or a note the owner keeps) with: chosen path, labels, filters created, protected senders, phases done and open steps. It updates it after every phase: the work may span several sessions.

## Paths

- **Full:** all phases.
- **Light:** for those who only want a cleaner mailbox, without labels. Skip phase 3. In phase 5, leave out "Updates: the rest": without labels, `-has:userlabels` protects nothing. In phase 6, maintenance only.

## Phase 1: Interview and installation

Ask the owner:

- which path they want, full or light;
- whether they have a computer (the script is installed and run from a computer; a phone is fine only afterwards);
- whether it is a personal Gmail account or a work/school one (on those, the administrator may block Apps Script: check before starting);
- what they use email for: work, job hunting, school, family, shopping, travel, banking, sports, ...;
- who the important people are and **all** their addresses;
- which newsletters they actually read;
- whether they want to keep social network notifications;
- whether they want specific labels or sub-labels. For each one: which addresses and which kind of filter (label only, skip the Inbox, mark as read, important, trash);
- whether the mailbox is full or almost full;
- whether they want a backup before deletions.

Then hand over the three script files and `references/installation.md`, and guide the owner through the installation.

## Phase 2: Analysis and security

1. `analyze()` with the basic searches (already in the `Config.gs` template), plus topic searches if needed, and the storage searches (`references/queries.md`) if the mailbox is full. Add subject keywords in the owner's language.
2. The owner opens **one.google.com/storage** and reports how much Gmail, Drive and Photos use. The free 15 GB are shared: if photos take the space, cleaning the mail frees little, and the owner should be told so.
3. `checkSecurity()`: forwarding or filters that forward to unknown addresses, filters that delete mail, POP enabled for no reason.
4. By hand, with the assistant guiding:
   - **myaccount.google.com/security-checkup**: follow everything it flags;
   - 2-Step Verification is on;
   - recovery email and phone are still valid;
   - **myaccount.google.com/connections**: remove apps that are unused or unrecognized;
   - signed-in devices: sign out unknown ones;
   - Gmail → Settings → Accounts and Import → "Grant access to your account": no unknown delegates.

If forwarding, filters or delegates show up that the owner did not create, stop. Change the password, remove anything suspicious and only then continue.

Result: a summary with volumes per category, the noisiest senders, storage, the topics that deserve a label and the security findings.

## Phase 3: Labels and filters (one cycle)

Propose the structure starting from the basic genres, keeping only those useful to the person: Family, Work, Finance, Invoices, Shopping, Travel. Sub-labels and specific labels are added only if the owner wants them (examples in `references/queries.md`). Usually "important" labels (Family, bookings) stay in the Inbox, while "reference" labels (alerts, offers) are archived and marked as read. This is a proposal: the owner decides. The script creates labels when needed.

The configuration holds, for every approved label, the query (`references/queries.md`) twice: in `CONFIG.filters` for future mail and in `CONFIG.operations` with the same label for existing mail. After the cycle, verify that sibling labels do not overlap (`label:a label:b` = 0). The cases the queries miss are sorted by the assistant if it has mailbox access; otherwise by the owner.

## Phase 4: Before deleting (manual)

1. **Backup (optional):** **takeout.google.com** → "Deselect all" → tick only **Mail** → create the export. Download the `.mbox` archive (it opens with Thunderbird) to the computer or an external drive, **not** to Google Drive. Even without a backup, the trash keeps everything for 30 days.
2. **Unsubscribe:** Gmail → side menu → **"Manage subscriptions"**: the owner unsubscribes from everything they do not read and keeps the newsletters named in the interview.
3. **Spam:** for unknown or suspicious senders, do **not** use "unsubscribe", because it confirms the address is active. Use "Report spam" or "Block sender".

## Phase 5: Deleting (one cycle)

First, with `analyze()` on `category:updates`, the assistant splits the Updates senders into three groups and has them approved:

- **noise**: digests, streaks, app news, social digests, old job alerts;
- **transactional, to keep**: banks, insurance, utilities, public administration, healthcare, receipts, tickets, contracts, with **all their domains**;
- **kept newsletters**.

Then one configuration with all the `trash: true` operations from `references/queries.md` that apply, each with its own name so the dry run reports them separately:

- promotions (protected senders excluded);
- Updates: noise, old job alerts and, in the full path only, the rest;
- social network notifications, keeping security alerts;
- leftover newsletters, plus a filter with `trash: true` on the same list, so they do not come back;
- disposable mail: OTP codes, shipping notices, sign-in alerts, past invitations. They are deleted even if labeled; order confirmations are kept;
- storage, if the mailbox is full: the groups the owner chose after phase 2. Attachments to keep are downloaded to the **computer** first: saving them to Drive frees no space.

Promotions marked important and old drafts are only reviewed with the owner, not trashed by the script.

## Phase 6: Importance and maintenance (one cycle)

1. Operations: `important: false` on the importance query (`references/queries.md`), and `markRead: true` on `category:promotions is:unread` if the owner wants. The owner decides which labels are "important".
2. Filters: `important: false` for the automated senders Gmail keeps marking.
3. `CONFIG.maintenance` with the maintenance queries (`references/queries.md`).
4. After the cycle: `enableMaintenance()`. Every month the script trashes promotions and disposable mail, archives old updates and leaves a report in the Inbox. What it trashes gets the `Gmail Cleanup/Trashed` label, so it can still be undone.
5. Verify: `is:important` holds only people, bookings and documents.

## Phase 7: Wrap-up

1. Final check:
   - `checkSecurity()` to re-read all filters;
   - after a few days, `label:x newer_than:7d` for each label, to see that filters work on new mail;
   - upcoming bookings are in the Inbox.
2. Before the owner empties spam and trash (they take space until emptied), the assistant reviews the trash (via the mailbox or with `analyze()` on `in:trash`) and has anything of value restored: receipts, certificates, appointments, job application outcomes.
3. Phone: Gmail app → Settings → account → Notifications → **"High priority only"**.
4. Summary for the owner: labels and filters created, what was deleted, space freed, security checks done, maintenance active and remaining steps. The same summary goes into the state file.
