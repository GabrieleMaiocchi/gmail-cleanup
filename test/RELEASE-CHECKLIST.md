# Before every release: a rehearsal on the demo mailbox

The automatic tests (`test/code.test.js`) check the logic against a fake Gmail. What only real Gmail and a real AI can show is checked here: search limits and timing, Google's button names, and whether the assistant follows the instructions. It takes about an hour, as for a real owner.

## Once: the demo account

1. Create a new Gmail account used only for this. Set its language to Italian (myaccount.google.com/language, or Informazioni personali → Lingua), like most owners.
2. Use it in its own browser profile or in a private window, never next to a real account.
3. Fill it: `test/demo-mailbox.gs`, steps 1 to 3 at its top (about 1250 messages, two or three runs of `seed()`).

## Every release

1. **Files to test:** the ones the release will hand over. Merge the pull requests into main, then go to Actions → the last **Test and release** run on main → **Artifacts** → download `gmail-cleanup` (the all-in-one file and the zip).
2. **Fresh mailbox:** if the account was already used: create the "Seed" project as in `test/demo-mailbox.gs` and run `reset()` there until it prints "Reset done". Empty the trash in Gmail (Cestino → **Svuota il cestino ora**), run `seed()` until it prints "Done" (it refuses to start while the last rehearsal's messages are still there), then delete the "Seed" project and the old "Gmail Cleanup" script project.
3. **AI:** start a new chat with the all-in-one file. Change AI from release to release, free plan: Gemini, ChatGPT, Claude. Act as the owner: answer the questions, follow only what the chat says.
4. Tick every line below. Open a **Report a problem** issue for each one that fails, and release only when all pass.

### Installation

- [ ] The steps match the screen: every button name the chat gives is the one shown (in Italian too), in the same order.
- [ ] The unverified-app page: the chat points to **Vai a Gmail Cleanup (non sicuro)**, to **Avanzate** only if that link is not there, and never to the address.
- [ ] Three installation messages, each a numbered list with copy buttons for links, names and files.

### Analysis (`analyze()`)

- [ ] First line: `Mailbox: <demo address> | Configuration 1 of 2: analysis | program <version>`. The chat compares the version with the one its instructions expect.
- [ ] Security: the filter `query: from:(sicurezza@intesasanpaolo.com)  =>  +TRASH` is listed. The chat stops on it and gives password, devices and apps, and the filter's removal in **one** message, then goes on.
- [ ] `=== Your labels: Viaggi 20` is listed (other names only counted), and the plan reuses Viaggi instead of creating Travel.
- [ ] Census complete: no "Time is up", no "stops here". Note how long `analyze()` took.
- [ ] The census lists these companies: grupposandonato.it, synlab.it, inps.it, agenziaentrate.gov.it, pagopa.gov.it, regione.lombardia.it, comune.milano.it, brt.it, inpost.it, gls-italy.com, dhl.com, wetransfer.com, samsung-mail.com, ikea.it (its invoices, `ikea-fattura@booking.email.ikea.it`), enel.com, a2a.eu, iliad.it, vodafone.it, spotify.com, netflix.com, google.com, apple.com, microsoft.com, posteitaliane.it, intesasanpaolo.com, generali.it, paypal.it, amazon.it, trenitalia.it, booking.com, uber.com, indeed.com, ilpost.it, medium.com, erboristeriailmelo.it, studiobassi-srl.it.
- [ ] The census does not list people (gmail.com, hotmail.it, libero.it, icloud.com, web.de), promotions (zalando, groupon, ryanairemail) or social networks, and shows no subjects.
- [ ] Sample subjects hide numbers and the owner's name: `Fattura n. #/# per [name]`, `[name], il tuo referto è disponibile`, never "Maria" or a digit. People appear only as `people at gmail.com N`.
- [ ] The plan puts every census company somewhere without asking, except at most studiobassi-srl.it (a colleague: Work?) and erboristeriailmelo.it. The important-people question asks family or work for each, and Marco Bassi goes to Lavoro, not Famiglia. Health and Public offices arrive in the Inbox; couriers, codes and file transfers are disposable.
- [ ] One table, then at most four numbered questions in the same message, each with a recommendation. Labels in Italian, no "Altro".

### Cleanup (`dryRun()`, `run()`)

- [ ] Config.gs for the cleanup: no comments, `$` word lists, each rule once (`filter: true`), `maintenance` not empty.
- [ ] At most two dry runs. The chat never asks to edit a line, never asks again about what the plan approved (old promotions, codes, shipping notices including Amazon's, old job alerts), and lets label mistakes wait for the leftovers round.
- [ ] Indeed's alerts (alert@indeed.com) and Uber Eats get their labels; no operation says "NOTHING FOUND".
- [ ] Security alerts (Instagram, Google, Netflix, Apple "usato per accedere") get Sicurezza, in the Inbox, and none is marked to trash.
- [ ] Dry run: no "LIMIT REACHED"; nothing from health, public offices, banks, insurance, tickets, people or starred mail is marked to trash (Gmail: label Gmail Cleanup/To trash).
- [ ] Summary table before the confirmation, with the "Arrives in" column.
- [ ] `run()`: "After" shows the count before too; "Left in the Inbox without a label" gives an exact count and holds only people and the few the plan left on purpose.
- [ ] Gmail: colored labels, Offers holds only the last 30 days, the Inbox holds only what the plan said, and all of it: `label:viaggi-prenotazioni -in:inbox` and `label:enti-pubblici -in:inbox` find nothing.
- [ ] No security alert in the trash: `in:trash subject:("nuovo accesso" OR "avviso di sicurezza" OR "usato per accedere" OR "new sign-in" OR "security alert")` finds nothing.
- [ ] "Check before closing": the chat gives the steps in full; `in:trash label:gmail-cleanup-trashed` shows the trashed mail; `undo()` restores it, `finish()` closes the cycle.
- [ ] The last message, with `finish()`, has the before and after line, the optional checklist and the final resume note.

### Overall

- [ ] The first message says what to do if the chat fills up. Every step ends with a resume note of at most 8 lines.
- [ ] If the chat filled up: a new chat with the file and the last resume note went on from the same point, without asking anything already answered.
- [ ] Note the total time, the number of messages sent to the chat, and whether the free plan's limit was hit.
- [ ] The chat never asked for a password or a code, and never asked for something it had already been given.
