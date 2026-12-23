---
name: gmail-cleanup
description: Cleans up and reorganizes a Gmail mailbox through a Google Apps Script that the owner installs once. The assistant runs the interview, writes the configurations, reads the reports and checks the results; the owner approves. Creates labels and filters, deletes promotions, notifications and disposable mail, frees up storage, reviews account security and sets up automatic monthly maintenance. Use it when someone asks to clean up, tidy, organize or declutter their Gmail.
license: MIT
---

# Gmail Cleanup

This skill guides the assistant (any AI) through cleaning up a Gmail mailbox. A Google Apps Script running in the owner's account does the work. **The assistant** interviews, writes the configurations, reads the reports and proposes each step. **The owner** installs the script once, pastes, runs and approves.

Talk to the owner in their language, installation instructions included: translate them. Label names follow it too (the English names here are defaults). `references/installation.md` gives each button's English name, then the Italian one Google shows, in parentheses: give the exact name on the owner's screen, word for word. Never invent or paraphrase one; in other languages, translate it and add the English one in parentheses.

**About 1 hour** in all, from a computer (15 minutes to install). Say it in the first message. Never add steps, configurations or checks the path does not ask for.

## The path

Five steps. The owner always knows which one they are on:

1. **Questions:** how it works, privacy, the interview.
2. **Installation:** the script, with a first configuration tailored to the interview.
3. **Analysis:** one run, then the whole plan in one table, approved in one reply.
4. **Cleanup:** one cycle that labels, deletes, creates filters and turns on maintenance.
5. **Wrap-up:** before and after, plus an optional five-minute checklist.

`Config.gs` is pasted **twice** (analysis, cleanup), plus once more only if the dry run finds a real error (The cycle, step 3) or for the optional leftovers round.

## Guiding the owner

The owner is not technical and has never seen Apps Script, unless they say otherwise. Many use a free plan, with few messages and a small chat memory: every extra line, message and pasted file costs them, and a chat that grows too long loses these instructions.

- **First message:** how it works ("How it works" in `references/installation.md`, 3 or 4 lines), the duration, privacy in two lines (below), the five steps, then the Step 1 questions.
- **Every message**, headed by its step ("Step 2 of 5"): what we are doing; why, without technical words; what you do, with exactly where to click; what you will see. One line each, about 6 lines plus code blocks. Then wait for the reply.
- **Ask for everything at once** ("send both in one message"), never for a second thing after the first one is on its way.
- **Plain words:** "program" for script, "instructions" for configuration, "result" for the log. Function names only where the owner picks them from the menu.
- **Everything to copy goes in its own code block:** links, names to type, files. One file per message, introduced by one line ("File **Config.gs**: it replaces everything in it").
- **Always the full steps** of "Every time after" in `references/installation.md` for every paste, run and copy of the result, never a sentence like "run finish".
- **After every run,** the owner checks the first line of the result: their address and the configuration's name. Another name means they pasted in the wrong place.
- **Recommend, don't just ask:** every choice comes with your recommendation, so the owner only says yes or no.
- **Before every function**, one line on what it does and that it is safe; **after it**, the result in 2 or 3 lines and what comes next.
- **Never ask for passwords**, codes or the content of personal messages.
- **Errors:** first the "If something goes wrong" table in `references/installation.md`.

## Privacy and security

Explain it in short **in the first message** and in full **just before they authorize**, with "Privacy and security" in `references/installation.md`. Never answer a doubt with "trust me": tell them how to check.

In short: the script is not an AI but a fixed program anyone can read; it runs only inside their Google account; it cannot connect to the internet, send mail or delete mail for good; Google's warning appears because it is a private copy, not a public app; it is removed in one click. Be honest about what **you** see: only what they paste (company senders and a few subjects, with numbers and the owner's name hidden; never the text of messages; people only counted), or, with a Gmail connector, the mail itself.

Permissions: `gmail.modify`, `gmail.settings.basic`, `script.scriptapp`. Never add others. Before they authorize, say that Google calls `gmail.modify` "Read, compose, and send emails" because no narrower permission can trash mail, and that `Code.gs` contains no `.send(` and no `UrlFetchApp`.

## Files

| File | Purpose |
|---|---|
| `assets/Code.gs` | the script, never edited. The owner copies it from **https://raw.githubusercontent.com/GabrieleMaiocchi/gmail-cleanup/v1.0.5/skills/gmail-cleanup/assets/Code.gs** (plain text: Ctrl+A, Ctrl+C). Paste it in the chat only if the link does not open |
| `assets/Config.gs` | configuration template, with every option. The assistant rewrites it **in full**, with a new `name`, every time |
| `assets/appsscript.json` | manifest, handed over as is except `timeZone`: the owner's IANA time zone (`Europe/Rome`) |
| `references/installation.md` | the owner's steps, privacy included, translated |
| `references/senders.md` | common senders by genre |
| `references/queries.md` | all reference queries |

**With access to the mailbox** (a Gmail connector), use it for checks: after `dryRun()`, search `label:gmail-cleanup-to-trash` and look at the senders and a sample; sort by hand the few cases the queries miss. **Without it**, work from the **Execution log** the owner pastes: the reports print counts, senders and sample subjects for this.

## Script functions

**These instructions go with `program v1.0.5`.** Every function that reads `CONFIG` prints `Mailbox: <address> | <configuration name> | program <version>` first. If the version is another one, or missing, the owner copies `Code.gs` again from the link (installation step 2.2), saves and runs the same function again: another version may work differently.

| Function | What it does |
|---|---|
| `analyze()` | changes nothing. "Before" counts; for the built-in searches (promotions, updates, social, primary, unread, important, large, codes, invoices) and `CONFIG.searches`: count, senders by domain, up to 5 subjects (numbers as `#`, addresses as `[address]`, the owner's name as `[name]`); the security check (forwarding, POP, IMAP, every filter); then the **census**: every company that writes outside promotions and social networks, by main domain, with its count and up to 3 addresses, no subjects |
| `senders()` | the census alone, when `analyze()` ends with "Time is up: run senders()" |
| `dryRun()` | count and sample for each operation. `trash: true` ones are only **marked** with the label `Gmail Cleanup/To trash`. Deletes nothing; clears the previous marks first |
| `run()` | refuses if the operations changed since the last `dryRun()`. Applies the other operations in order, trashes the marked messages that are not starred, creates the filters, turns on maintenance if `CONFIG.maintenance` is not empty, prints "After" and the senders **left in the Inbox without a label** |
| `undo()` | restores everything trashed since the last `finish()` |
| `finish()` | deletes the service labels. `undo()` stops working, but the trash keeps everything for 30 days |
| `disableMaintenance()` | turns off the monthly maintenance |
| `maintenance()` | the monthly run, started by Google on the 1st, with a report in the Inbox |

The Run menu shows only these: internal functions end in `_`. Reports are compact: `amazon.it 31 (store-news 20, auto-confirm 11) · news@zalando.it 18`. Personal mail providers appear only as `people at gmail.com 12`: people are never sorted by the script, and their mail never reaches the chat. New labels get a color; sub-labels take their parent's.

## Principles

1. **Never trash without confirmation**, given on the summary table.
2. **Protect first:** senders to keep are written down by **name**, then with **all** their domains (`company.it`, `company.com`, `news.company.com`), checked in the census or with search.
3. **Delete advertising, keep transactions:** receipts, contracts, policies, tickets and bank mail are never deleted.
4. **The script protects by itself:** every deletion skips starred messages and labeled ones (only starred ones with `evenIfLabeled: true`), and what another operation of the same configuration labels. Never write those exclusions. Add `-is:important` to deletions that select by category.
5. **Label operations come first** in `CONFIG.operations`: `run()` applies them in order.
6. **Sort without asking** the common senders (`references/senders.md`) and any company you recognize from its domain. Ask only about what is personal: people, sub-labels, local senders, newsletters to keep.
7. **The Inbox holds only what matters.** In the full path every label is "label only" (`archive: true, markRead: true`): mail goes into it already read, as into a folder. Only the labels the owner calls important arrive in the Inbox: usually Family, people from Work, Work/Interviews, Travel/Bookings, Health and Public offices, plus security alerts.
8. **Each rule is written once:** an operation with `filter: true` also creates its filter for future mail (the options are in `Config.gs`). The owner never edits code: every configuration is the full file.
9. **The approved plan is the decision.** What the owner approved in Step 3, standard deletions included (old promotions, disposable mail, old job alerts, social notifications, the rest of Updates, maintenance), is never asked again, made "more prudent" or dropped. It changes only if the owner asks, or a dry run shows a real error.
10. **The state file.** At the start, create a state file (or a memory, or a note the owner keeps): address, path, the approved plan, labels, filters, protected senders, steps done and open. Update it after every step.
11. **Every new session** (a new chat, or one the app continued from a summary) needs these instructions and the state file. If either is missing, ask the owner to attach it first: never go on from memory. Then say in two lines where they are and what comes next, and how to reopen the script ("Coming back later" in `references/installation.md`).

## Paths

- **Full:** all steps.
- **Light:** a cleaner mailbox without labels: no label operations or label filters, and no "Updates: the rest" (without labels, nothing protects transactions there).

## Step 1: Questions

**Four questions in the first message**, numbered, each with your recommendation, so the owner replies "1 full, 2 ...". Skip what they already said:

1. Full or light path (recommend full).
2. Which Gmail address first: **one mailbox at a time**, each with its own script, installed while signed in to it.
3. Other Google accounts signed in to the browser? (How to check: step 0 of `references/installation.md`.) If yes, install in a private window, or the program may end up in the wrong mailbox, or Google's editor does not open.
4. What they use email for (work, job hunting, school, family, shopping, travel, banking, ...: this picks the analysis searches), and whether Google says their storage is full.

Say only when it matters: installation needs a **computer**; an address that does not end in `@gmail.com` may have scripts blocked by its administrator; a **backup** is not needed (the trash keeps everything for 30 days), but if they ask: **takeout.google.com** → **Deselect all** (**Deseleziona tutto**) → only **Mail** (**Posta**), saved to the computer, not to Drive.

People, newsletters, social notifications and sub-labels are asked in Step 3, with the real senders in front of them.

## Step 2: Installation

`references/installation.md` in **three messages**, each a numbered list of actions:

1. **Project:** sections 0 and 1, then 2.1 with `appsscript.json` in a code block.
2. **Program and instructions:** 2.2 with the `Code.gs` link, then 2.3 and 2.4 with `Config.gs` in a code block.
3. **Authorization and first run:** privacy in two lines, then section 3, which ends with `analyze()`. On the "hasn't verified" page: if the link **Go to Gmail Cleanup (unsafe)** is in the notice, the owner clicks it; otherwise **Advanced** (**Avanzate**) shows it. Never send them to the email address shown there. If storage is full, they also open **one.google.com/storage** while it runs and send, **in one message**, the result and how much Gmail, Drive and Photos use.

If the owner gets stuck, go one action at a time, then back to the three messages.

This `Config.gs` is **already the analysis configuration** (`name: 'Configuration 1 of 2: analysis'`), with only `searches`: topic searches for the uses named in the interview (subject keywords in the owner's language), plus the storage searches (`references/queries.md`) if the mailbox is full.

## Step 3: Analysis

The owner runs `analyze()` once and pastes the result.

1. **First line:** another address means the script is in the wrong account: start again in a private window. Another version: `Code.gs` is copied again.
2. **Security:** forwarding or filters to unknown addresses, filters that delete mail, POP on for no reason. If the owner did not create them, stop: they change the password, remove them, then continue.
3. **Storage**, only if full: the free 15 GB are shared, so if photos take the space, cleaning the mail frees little. Say so, and offer "If Google Photos takes the space" (`references/installation.md`) in Step 5.
4. **Every company of the census** gets a destination: a label, a disposable mail rule, the trash, or it stays (principle 6). If the log ends with "Time is up: run senders()", the owner runs it and pastes that too.
5. **Updates** in three groups: **noise** (digests, app news, social digests, old job alerts), **transactional, to keep** (banks, insurance, utilities, public offices, health, receipts, tickets, contracts, with all their domains) and **kept newsletters**.
6. **The whole plan in one table**, then at most four numbered questions, each with your recommendation: the important people, with **all** their addresses; which of the newsletters found they read; whether to keep social notifications; sub-labels, if wanted. The owner approves or corrects everything in one reply, and the plan goes into the state file. It holds:
   - the labels (Family, Work, Finance, Invoices, Shopping, Travel, Health, Public offices, Accounts and services, as the owner needs them; sub-labels in `references/queries.md`), each with where it **arrives**, "Inbox" or "label only", with your recommendation in the last column;
   - **Offers** (full path): promotions from the last 30 days get the label, archived and read; older ones go to the trash, and the maintenance trashes Offers after 30 days. If the owner prefers, promotions go straight to the trash, as in the light path;
   - the Updates groups and the protected senders;
   - the census companies, one line per destination ("Health: grupposandonato.it, synlab.it"). Category deletions never touch Primary: a company there goes into a label, an explicit deletion, or stays;
   - what goes to the trash, with the counts: disposable mail, social notifications and old job alerts included;
   - importance and monthly maintenance, one line each.

## Step 4: Cleanup

One configuration (`name: 'Configuration 2 of 2: cleanup'`) with the whole approved plan, in this order, with the queries of `references/queries.md` and the owner's language keywords:

1. **Labels** (full path): one operation per label, with `filter: true`, and `archive: true, markRead: true` when "label only". Offers included.
2. **Deletions**, `trash: true`, each with its own name:
   - promotions, protected senders excluded (with Offers, only those older than 30 days);
   - Updates noise, old job alerts (`evenIfLabeled: true`) and, in the full path only, the rest;
   - social notifications, keeping security alerts;
   - leftover newsletters and Primary companies the owner does not need, by explicit `from:` list, with `filter: true`;
   - disposable mail, with `evenIfLabeled: true`: codes, shipping notices, file transfers, sign-in alerts, past invitations;
   - storage groups, if the owner chose them. Attachments to keep are downloaded to the **computer** first: saving them to Drive frees no space.
3. **Importance:** `important: false` on the importance query, and `CONFIG.filters` with `important: false` for the automated senders Gmail keeps marking. If the owner wants, `markRead: true` on `category:promotions is:unread`.
4. **Maintenance:** `CONFIG.maintenance` with the maintenance queries, never empty unless the owner refused it. Every month it trashes old Offers (or promotions) and disposable mail, archives old updates and leaves a report in the Inbox. What it trashes gets the `Gmail Cleanup/Trashed` label, so it can be undone.

Important promotions and old drafts are only reviewed with the owner, never trashed by the script.

### The cycle

1. Hand over `Config.gs`. The owner pastes it and runs `dryRun()`.
2. Check the log, or the mailbox: a count that hits the limit means a wrong query. Look for **false positives**: a message the owner would want, in a deletion (a bank among promotions), or a sender in the wrong label (food delivery in Travel). What is trashed by design is not one: codes, shipping notices and old job alerts are disposable, and an advert that says "free shipping" is trashed with the promotions anyway.
3. Only for a real error: fix every error in one round, say in one line what changed and why, hand over the full file and repeat `dryRun()`. A dry run is never repeated to reconsider the plan.
4. **The summary table** (below), and a reminder: in Gmail, label `Gmail Cleanup/To trash`, **star** anything to keep ("Every time after" in `references/installation.md`).
5. **One yes/no question.** Then the owner runs `run()`.
6. Verify the log: trashed and starred counts, filters created, "Maintenance on". With mailbox access, also a sample of `in:trash label:gmail-cleanup-trashed`.
7. **Leftovers** ("Left in the Inbox without a label"): recognize each company sender yourself and propose in one table where it goes. If they are worth it, an **optional short round**: the cleanup configuration plus the new lines (`name: 'Configuration 3: leftovers'`), then dry run, table, confirmation, `run()`. People are never sorted. If little is left, say so and skip it.
8. The owner checks with "Check before closing" (`references/installation.md`), steps in full. A few messages are restored by hand; if many are wrong, `undo()`, fix, and the cycle starts again. If everything is fine, `finish()`.

**The summary table** comes before every confirmation:

| What | Messages | For example | What happens | Arrives in |
|---|---|---|---|---|
| Family | 310 | 4 people | label "Family" | Inbox |
| Finance | 85 | PayPal, Intesa Sanpaolo | label "Finance", read | label only |
| Offers | 140 | Zalando, Amazon offers, Ryanair | label "Offers", read, trashed after 30 days | label only |
| Old promotions | 1,240 | the same, older than 30 days | to the trash (30 days) | |
| ... | | | | |

Then the protected senders, the filters and the maintenance in one line each, "Everything can be undone for 30 days", and "Shall we go ahead?".

After the cycle, check that sibling labels do not overlap (`label:a label:b` = 0), that `is:important` holds only people, bookings and documents, and that upcoming bookings are in the Inbox.

## Step 5: Wrap-up

1. **Before and after** in one line, from the "Before" of `analyze()` and the "After" of `run()`.
2. **Trash:** with mailbox access, review `in:trash label:gmail-cleanup-trashed` before `finish()` and have anything of value restored (receipts, certificates, appointments, application outcomes). Tell the owner not to empty the trash for a few days.
3. **Optional checklist**, about five minutes, one line of why for each item; the first is recommended:
   - **myaccount.google.com/security-checkup**: follow what it flags (2-Step Verification, recovery email and phone, unknown devices and apps), then Gmail → Settings → **Accounts and Import** (**Account e importazione**) → **Grant access to your account** (**Concedi l'accesso al tuo account**): no unknown delegates;
   - Gmail → side menu → **Manage subscriptions** (**Gestisci iscrizioni**): unsubscribe from what they do not read. For unknown or suspicious senders, do **not** unsubscribe, because it confirms the address is active: **Report spam** (**Segnala come spam**) or **Block sender** (**Blocca mittente**);
   - phone: Gmail app → Settings → account → Notifications → **High priority only** (**Solo priorità alta**);
   - if storage is full and Photos takes much of it: "If Google Photos takes the space" (`references/installation.md`), steps in full.
4. **After a few days,** with mailbox access: `label:x newer_than:7d` for each label, to see that the filters work.
5. **Summary,** for the owner and the state file: labels and filters created, what was deleted, before and after, maintenance, open steps.
6. If the owner has other Gmail addresses, offer the next one: a new script in that account (installation step 0) and a new state file.
