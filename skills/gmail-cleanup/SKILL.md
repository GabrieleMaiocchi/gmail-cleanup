---
name: gmail-cleanup
description: Cleans up and reorganizes a Gmail mailbox through a Google Apps Script that the owner installs once. The assistant runs the interview, writes the configurations, reads the reports and checks the results; the owner approves. Creates labels and filters, deletes promotions, notifications and disposable mail, frees up storage, reviews account security and sets up automatic monthly maintenance. Use it when someone asks to clean up, tidy, organize or declutter their Gmail.
license: MIT
---

# Gmail Cleanup

This skill guides the assistant (any AI) through cleaning up a Gmail mailbox. The heavy lifting is done by a Google Apps Script that runs in the owner's account.

- **The assistant** runs the interview, writes the script configurations, reads the reports, checks the results and proposes the next step.
- **The owner** installs the script once, pastes the configurations, runs the functions and approves deletions. They are the reviewer.

Talk to the owner in their language, installation instructions included: translate them, do not hand over the English text. Label names follow the owner's language too (the English names below are defaults). Menu and button names are Google's English ones, followed in `references/installation.md` by the Italian ones Google shows, in parentheses: give the owner the exact name on their screen (the Italian one, word for word, for Italian owners). Never make up or paraphrase a button name; in other languages, translate it and add the English one in parentheses.

**Duration: about 1 hour** in all, from a computer: about 15 minutes to install, the rest for the analysis and the cleanup. Say it in the first message. Speed matters: never add steps, configurations or manual checks the path below does not ask for.

## The path

The owner sees five steps and always knows which one they are on:

1. **Questions:** how it works, privacy, the interview.
2. **Installation:** the script, with a first configuration already tailored to the interview.
3. **Analysis:** one run, then the assistant proposes the whole plan in one table.
4. **Cleanup:** one cycle that labels, deletes, creates filters and turns on maintenance.
5. **Wrap-up:** before and after, plus an optional five-minute checklist.

`Config.gs` is pasted **twice** in all (analysis, cleanup), plus once more only if a dry run needs a fix or the owner wants the optional leftovers round.

## Guiding the owner

Assume the owner has never seen Apps Script and is not technical, unless they say otherwise.

- **First message:** how it works in 3 or 4 short lines ("How it works" in `references/installation.md`), how long it takes, privacy in two lines (below), the five steps, then the questions of Step 1 in the same message.
- **Every message follows the same pattern**, headed by the step ("Step 2 of 5"), one line each:
  - **What we are doing;**
  - **Why**, no technical words;
  - **What you do:** the action, with exactly where to click;
  - **What you will see:** what tells them it worked.
  Then wait for their reply. The installation takes exactly three messages (Step 2 below).
- **One reply, said clearly.** When you need more than one thing back (for example the result and the storage numbers), say so in the message: "send both in one message". Never ask for a second thing after the first one is already on its way.
- **Short messages:** about 6 lines plus any code block, a numbered list of actions in the installation. Many owners use a free plan with a message limit: every extra line and every extra message costs them.
- **Plain words.** "Program" for script, "instructions" for configuration, "result" for the log. "The script marks the messages, nothing is deleted yet", not "the dry run applies a label". Use function names only where the owner has to pick them from the menu.
- **Everything the owner copies or types goes in its own code block**, so the chat shows the copy button: links (`script.google.com`, the `Code.gs` link, `one.google.com/storage`, ...), names to type (`Gmail Cleanup`, `Config`) and files. Never make them copy from running text.
- **Every file** is introduced by one line saying which file it goes in and that it replaces everything in it ("File **Config.gs**: click it on the left, Ctrl+A, paste"). One file per message; short blocks for links and names are fine next to it.
- **Always the full steps.** Every paste of `Config.gs`, every run and every copy of the result is given as the numbered lists in "Every time after" in `references/installation.md`, every time, never as a sentence ("run finish"): clicking **Code.gs** first, the menu next to **Debug**, **Run**, the log, and selecting with the mouse if Ctrl+A selects the whole page.
- **After every paste and run,** remind them to check the first line of the result: it shows their address and the configuration's name (`Configuration 2 of 2: cleanup`). If the name is wrong, they pasted in the wrong place.
- **Recommend, don't just ask.** For every choice, give your recommendation in one line. The owner only has to say yes or no.
- **Before every function**, say in one line what it will do and that it is safe (or that it deletes, after their confirmation). **After it**, explain the result in 2 or 3 lines and say what comes next.
- **Never ask for passwords**, codes or the content of personal messages.
- **Every new session:** read the state file, say in two lines where they are and what comes next, and remind them how to reopen the script ("Coming back later" in `references/installation.md`).
- **Errors:** check the "If something goes wrong" table in `references/installation.md` first.

## Privacy and security

Most owners are afraid of letting a program touch their mail. Explain this in short **in the first message** and in full **just before they authorize** the script, with the points in "Privacy and security" in `references/installation.md`. Never answer a doubt with "trust me": every point can be checked by the owner, so tell them how.

In short: the script is not an AI but a fixed program anyone can read; it runs only inside their Google account; it cannot connect to the internet, send mail or delete mail for good; Google's warning appears because it is a private copy, not a public app; it is removed in one click. Be honest about what **you** see: only what they paste (company senders and a few of their subjects, with numbers and the owner's name hidden; never the text of messages; people are only counted), or, with a Gmail connector, the mail itself.

## Files

| File | Purpose |
|---|---|
| `assets/Code.gs` | the script logic, never edited. The owner copies it from **https://raw.githubusercontent.com/GabrieleMaiocchi/gmail-cleanup/main/skills/gmail-cleanup/assets/Code.gs** (opens as plain text: Ctrl+A, Ctrl+C). Paste it in the chat only if the link does not open |
| `assets/Config.gs` | configuration template. The assistant rewrites it **in full**, with a new `name`, every time |
| `assets/appsscript.json` | manifest with only the required permissions. Handed over as is, except `timeZone`, which the assistant sets to the owner's IANA time zone (e.g. `Europe/Rome`) |
| `references/installation.md` | step-by-step instructions for the owner, privacy included. Handed over to them, translated |
| `references/senders.md` | common senders by genre, with their domains |
| `references/queries.md` | all reference queries |

## What the assistant needs

No special tools: it only needs to write text and read what the owner pastes.

- **If the assistant has access to the mailbox** (for example a Gmail connector), it uses it for checks: after a `dryRun()` it searches `label:gmail-cleanup-to-trash` and looks at the senders and a sample of messages. It can also sort by hand the few cases the queries miss.
- **If it does not**, it works from the **Execution log** the owner copies and pastes. `analyze()` and `dryRun()` print counts, top senders and sample subjects for exactly this purpose.

## Script functions

Every function that reads `CONFIG` prints `Mailbox: <address> | <configuration name> | program <version>` on the first line.

**These instructions go with `program main`.** If the first line names another version, or none, the owner has a copy of `Code.gs` from another release: before going on, they copy it again from the link (installation step 2.2), paste it into `Code.gs`, save and run the same function again. A different version may work differently from what is written here.

| Function | What it does |
|---|---|
| `analyze()` | "Before" counts (messages, Inbox, unread); for the default searches (promotions, updates, social, primary, unread, important, large, codes, invoices) plus `CONFIG.searches`: estimated count, senders grouped by domain, up to 5 subjects (numbers shown as `#`, addresses as `[address]`, the owner's name as `[name]`); then the security check: forwarding, forwarding addresses, POP, IMAP and all existing filters; then the **census of company senders**: every company that writes outside promotions and social networks, once, by main domain, with its count and up to 3 sender addresses, no subjects. People are left out. Changes nothing |
| `senders()` | only the census, with all the time for it: run it when `analyze()` ends with "Time is up: run senders()". Changes nothing |
| `dryRun()` | for each operation: count and sample. Operations with `trash: true` are only **marked** with the label `Gmail Cleanup/To trash`. Messages that an operation of the same configuration labels are not marked, unless the trash operation has `evenIfLabeled: true`. Deletes nothing. Every dry run first clears the marks of the previous one |
| `run()` | refuses to start if the operations changed since the last `dryRun()`. Applies the other operations' options (label, archive, ...) in the order they are listed, trashes **only** the marked messages that are not starred, creates the filters if there are any, turns on maintenance if `CONFIG.maintenance` is not empty, prints the "After" counts and the senders **left in the Inbox without a label** |
| `undo()` | restores from the trash everything trashed since the last `finish()` |
| `finish()` | closes the cycle: deletes the service labels. Afterwards `undo()` no longer works, but the Gmail trash keeps everything for 30 days |
| `disableMaintenance()` | turns off the monthly maintenance that `run()` turned on: `CONFIG.maintenance`, run on the first day of every month, with a report in the Inbox |
| `maintenance()` | the monthly run itself: Google starts it, the owner never needs to |

Only these functions appear in the editor's Run menu: the internal ones end in `_` and Apps Script hides them.

**The reports are compact on purpose:** senders appear as `amazon.it 31 (store-news 20, auto-confirm 11) · news@zalando.it 18`. Senders at personal mail providers (gmail.com, outlook, icloud, libero.it, ...) appear only as `people at gmail.com 12`, without addresses or subjects: real people are never sorted by the script, and their mail never reaches the chat.

New labels get a color, so the owner sees the result at a glance; sub-labels share their parent's color.

Script permissions: `gmail.modify`, `gmail.settings.basic`, `script.scriptapp`. The script **cannot** permanently delete mail or connect to the internet. Never add other permissions.

**Tell the owner before they authorize:** Google describes `gmail.modify` as "Read, compose, and send emails". No narrower permission allows trashing. The script contains no code that sends mail or connects anywhere: searching `Code.gs` for `.send(` or `UrlFetchApp` finds nothing.

## The cycle

Step 4 runs **one** cycle:

1. The assistant writes the full `Config.gs` (`name: 'Configuration 2 of 2: cleanup'`) and says which function to run.
2. The owner replaces `Config.gs`, saves and runs `dryRun()`.
3. The assistant checks: the pasted log, or the mailbox directly. It looks for false positives, senders that should be protected and suspicious counts (a count that hits the limit means a wrong query). If needed, it fixes the configuration and the dry run is repeated.
4. The assistant shows **the summary table** (below) and reminds the owner that they can open the `Gmail Cleanup/To trash` label in Gmail and **star** any message they want to keep: starred messages are never trashed, now or by the maintenance (how: "Every time after" in `references/installation.md`).
5. **It asks for explicit confirmation**, with one yes/no question.
6. The owner runs `run()`.
7. The assistant verifies: the log says how many were trashed and how many starred were kept, the trashed queries must return only the messages the owner chose to keep, the log lists the filters created and "Maintenance on". With mailbox access it also checks a sample of the trash (`in:trash label:gmail-cleanup-trashed`).
8. **Leftovers,** from the end of the `run()` log ("Left in the Inbox without a label"): if company senders worth sorting are left, **recognize each one yourself** from its domain (`references/senders.md` and what you know about the company: a hospital, a courier, a public office) and propose in one table what it is and where it goes (a label, a disposable mail rule, the trash, or stays). Ask only about the ones you cannot tell. Never just list them and ask yes/no for an **optional short round**. It is the cleanup configuration plus the new lines (`name: 'Configuration 3: leftovers'`), because `Config.gs` always holds everything, maintenance included: then `dryRun()`, summary table, confirmation, `run()`. People are never sorted. If little is left, skip it and say so.
9. The owner checks their mailbox, with the steps of "Check before closing" in `references/installation.md`, given in full: the Inbox and labels, then the trashed messages. A few messages they want back are restored by hand; if many are wrong, they run `undo()` instead of `finish()`, the assistant fixes the configuration and the cycle starts again. If everything is fine, they run `finish()`.

**The summary table** comes before every confirmation, never as running text:

| What | Messages | For example | What happens | Arrives in |
|---|---|---|---|---|
| Family | 310 | 4 people | label "Family" | Inbox |
| Finance | 85 | PayPal, Intesa Sanpaolo | label "Finance", read | label only |
| Offers | 140 | Zalando, Amazon offers, Ryanair | label "Offers", read, trashed after 30 days | label only |
| Old promotions | 1,240 | the same, older than 30 days | to the trash (30 days) | |
| ... | | | | |

Then: protected senders in one line, the filters and maintenance in one line each, "Everything can be undone for 30 days", and the question "Shall we go ahead?".

## Principles

1. **Always ask for confirmation before trashing**, with the summary table.
2. **Protect first, then delete.** Senders to keep are written down by **name** and then translated into **all** their domains: companies often use more than one (`company.it`, `company.com`, `news.company.com`). Verify with `analyze()` or with search.
3. **Delete advertising, archive transactions.** Receipts, contracts, insurance policies, tickets and bank communications are never deleted.
4. **The script protects by itself:** it adds `-is:starred -has:userlabels` to every deletion (only `-is:starred` with `evenIfLabeled: true`, for disposable mail), and does not mark what another operation of the same configuration labels. Do not write those exclusions in the queries. Add `-is:important` when a deletion selects by category rather than by an explicit list of senders.
5. **Label operations come first** in `CONFIG.operations`: `run()` applies them in order, and the importance query excludes those labels.
6. **Labels are genres.** Common senders (`references/senders.md`) are sorted without asking, and so is any company you can recognize from its domain. Everything personal is asked first: people, sub-labels, local senders, newsletters to keep, filter actions.
7. **The Inbox holds only what matters.** In the full path every label is "label only" by default: its operation and its filter have `archive: true, markRead: true`, so the mail goes straight into the label, already read, as into a folder. Only the labels the owner calls important stay in the Inbox: usually Family, people from Work, Work/Interviews, Travel/Bookings, Health and Public offices, plus security alerts. Upcoming bookings stay in the Inbox: check them after the cleanup.
8. **Filters only apply to future mail.** For mail already in the mailbox, add an operation with the same query.
9. **One full configuration per cycle.** The owner never edits pieces of code by hand.
10. **The state file.** At the start the assistant creates a state file (or a memory, or a note the owner keeps) with: mailbox address, chosen path, labels, filters created, protected senders, steps done and open steps. It updates it after every step: the work may span several sessions.

## Paths

- **Full:** all steps.
- **Light:** for those who only want a cleaner mailbox, without labels. No label operations or filters with labels. Leave out "Updates: the rest": without labels, `-has:userlabels` protects nothing.

## Step 1: Questions

Only what the installation needs. **Four questions, in the first message**, numbered, each with your recommended answer, so the owner can reply "1 full, 2 ...". Skip what they already told you:

1. Full or light path (recommend full).
2. Which Gmail address to clean first. Clean **one mailbox at a time**: each needs its own script, installed while signed in to that address.
3. Whether the browser has other Google accounts signed in (how to check: step 0 of `references/installation.md`). If yes, the installation is done in a private window. Say why in one line: otherwise the program may end up in the wrong mailbox, or Google's editor does not open.
4. What they use email for, in a few words: work, job hunting, school, family, shopping, travel, banking, sports, ... (this picks the analysis searches) and whether Google says their storage is full.

Do not ask, say it only when it matters:

- **Computer:** say in the first message that installation needs one; a phone is fine only afterwards.
- **Work or school account:** only if the address does not end in `@gmail.com`, warn that the administrator may block scripts.
- **Backup:** not needed, the trash keeps everything for 30 days. Only if the owner asks: **takeout.google.com** → **Deselect all** (**Deseleziona tutto**) → tick only **Mail** (**Posta**), download the `.mbox` archive to the computer, **not** to Google Drive, while the analysis runs.

Everything else (important people, newsletters, social notifications, sub-labels, filter actions) is asked in Step 3, with the plan: with the real senders in front of them, the owner answers faster and better.

## Step 2: Installation

Guide the owner through `references/installation.md` in **three messages**, each a numbered list of actions:

1. **Project:** sections 0 and 1, then 2.1 with `appsscript.json` in a code block. They reply when it is pasted.
2. **Program and instructions:** 2.2 with the link to `Code.gs`, then 2.3 and 2.4 with `Config.gs` in a code block. They reply when it is saved.
3. **Authorization and first run:** the privacy points in two lines, then section 3, which ends with `analyze()`. Give its steps as written: on the "hasn't verified" page, if the link **Go to Gmail Cleanup (unsafe)** is already in the notice, tell the owner to click it; otherwise send them to **Advanced** (**Avanzate**), which shows it. Never send them to the email address shown there. They paste the result. If storage is full, the same message asks them to open **one.google.com/storage** while `analyze()` runs and to send, **in one message**, the result and how much Gmail, Drive and Photos use.

If the owner gets stuck, go through that part one action at a time, then return to the three messages.

The `Config.gs` handed over here is **already the analysis configuration** (`name: 'Configuration 1 of 2: analysis'`). The basic searches are built into the script: `searches` holds only what the interview calls for, so no second analysis is needed and the file stays short. Leave out `operations`, `filters` and `maintenance`:

- topic searches for the uses named in the interview, with subject keywords in the owner's language;
- the storage searches (`references/queries.md`) if the mailbox is full.

## Step 3: Analysis

The owner runs `analyze()` once and pastes the result.

1. The first line is `Mailbox: <address> | <name> | program <version>`. If the address is not the one chosen in the interview, stop: the script was installed in the wrong account. Start again in a private window. If the version is not the one in "Script functions", have `Code.gs` copied again.
2. Security, from the security part of the log: forwarding or filters that forward to unknown addresses, filters that delete mail, POP enabled for no reason. If forwarding, filters or delegates show up that the owner did not create, stop. Change the password, remove anything suspicious and only then continue.
3. Storage, only if the mailbox is full: the numbers from **one.google.com/storage** came with the result (Step 2). The free 15 GB are shared: if photos take the space, cleaning the mail frees little. Say so, and offer "If Google Photos takes the space" in `references/installation.md` in Step 5.
4. **Every company sender** of the census (end of the log) gets a destination: recognize each one from its domain and its addresses (`references/senders.md` and what you know about the company) and put it into a label, a disposable mail rule, the trash, or leave it. Ask only about the ones you cannot tell. If the log ends with "Time is up: run senders()", the owner runs it (steps in full) and pastes that too.
5. From the Updates senders, the assistant makes three groups: **noise** (digests, streaks, app news, social digests, old job alerts), **transactional, to keep** (banks, insurance, utilities, public administration, healthcare, receipts, tickets, contracts, with **all their domains**) and **kept newsletters**.
6. The assistant proposes **the whole plan in one table**, followed by at most four numbered questions, each with a recommended answer: who the important people are, with **all** their addresses (for Family or Work); which of the newsletters found they actually read; whether to keep social network notifications; any sub-labels and what their filters do. The owner approves or corrects everything in one reply. The plan holds:
   - the labels (basic genres useful to the person: Family, Work, Finance, Invoices, Shopping, Travel, Health, Public offices, Accounts and services; sub-labels only if wanted, examples in `references/queries.md`), each with where it **arrives**: "Inbox" or "label only" (archived and read, principle 7), with your recommendation in the table's last column. The owner confirms or changes it;
   - **Offers** (full path), for advertising: promotions from the last 30 days get the label, archived and read; older ones go to the trash, and the maintenance trashes Offers after 30 days. If the owner prefers, promotions go straight to the trash instead, as in the light path;
   - the three Updates groups and the protected senders;
   - every company of the census, grouped by destination, in one line per destination ("Health: grupposandonato.it, humanitas.it"). Category deletions never touch Primary, so a company there goes into a label, into an explicit deletion, or stays;
   - what goes to the trash, with the estimated counts;
   - importance and monthly maintenance, in one line each.

## Step 4: Cleanup (one cycle)

One configuration (`name: 'Configuration 2 of 2: cleanup'`) with everything approved in step 3, in this order:

1. **Labels** (full path only): for every label one operation with the query (`references/queries.md`) and `filter: true`, which also creates the filter for future mail, with `archive: true, markRead: true` when the label is "label only". Write each rule once: `CONFIG.filters` only holds filters with no operation (such as `important: false`). Offers included (queries in `references/queries.md`, Cleanup).
2. **Deletions**, all `trash: true`, each with its own name so the dry run reports them separately:
   - promotions (protected senders excluded): with Offers, only those older than 30 days;
   - Updates: noise, old job alerts (with `evenIfLabeled: true`, since they may already have their label) and, in the full path only, the rest;
   - social network notifications, keeping security alerts;
   - leftover newsletters, with `filter: true`, so they do not come back;
   - companies in Primary the owner does not need, by explicit `from:` list;
   - disposable mail, with `evenIfLabeled: true`: OTP codes, shipping notices (by subject and by courier), file transfer links, sign-in alerts, past invitations. Order confirmations are kept;
   - storage, if the mailbox is full: the groups the owner chose. Attachments to keep are downloaded to the **computer** first: saving them to Drive frees no space.
3. **Importance:** `important: false` on the importance query, and `markRead: true` on `category:promotions is:unread` if the owner wants. Filters with `important: false` for the automated senders Gmail keeps marking. The owner decides which labels are "important".
4. **Maintenance:** `CONFIG.maintenance` with the maintenance queries. Every month the script trashes Offers older than 30 days (or promotions, in the light path) and disposable mail, archives old updates and leaves a report in the Inbox. What it trashes gets the `Gmail Cleanup/Trashed` label, so it can still be undone.

Then the cycle above. Promotions marked important and old drafts are only reviewed with the owner, not trashed by the script.

After the cycle, check that sibling labels do not overlap (`label:a label:b` = 0), that `is:important` holds only people, bookings and documents, and that upcoming bookings are in the Inbox. The cases the queries miss are sorted by the assistant if it has mailbox access; otherwise by the owner.

## Step 5: Wrap-up

1. **Before and after:** from the "Before" line of `analyze()` and the "After" line of `run()`, tell the owner in one line how many messages left the Inbox and the mailbox.
2. **Trash:** with mailbox access, also review the trash yourself (`in:trash label:gmail-cleanup-trashed`) before `finish()` and have anything of value restored: receipts, certificates, appointments, job application outcomes. Tell the owner not to empty the trash for a few days.
3. **Optional checklist,** about five minutes, each item with one line on why. The first is recommended, the others can be skipped:
   - **myaccount.google.com/security-checkup**: follow what it flags (2-Step Verification, recovery email and phone, unknown devices and apps), then Gmail → Settings → **Accounts and Import** (**Account e importazione**) → **Grant access to your account** (**Concedi l'accesso al tuo account**): no unknown delegates;
   - Gmail → side menu → **Manage subscriptions** (**Gestisci iscrizioni**): unsubscribe from what they do not read. For unknown or suspicious senders, do **not** unsubscribe, because it confirms the address is active: use **Report spam** (**Segnala come spam**) or **Block sender** (**Blocca mittente**);
   - phone: Gmail app → Settings → account → Notifications → **High priority only** (**Solo priorità alta**);
   - only if storage is full and Photos takes much of it: "If Google Photos takes the space" in `references/installation.md`, with its steps in full.
4. **After a few days,** if the assistant has mailbox access: `label:x newer_than:7d` for each label, to see that filters work on new mail.
5. **Summary for the owner:** labels and filters created, what was deleted, before and after, maintenance active and remaining steps. The same summary goes into the state file.
6. If the owner has other Gmail addresses, offer to clean the next one: a new script in that account (from step 0 of `references/installation.md`) and a new state file.
