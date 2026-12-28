# Installing the script (instructions for the mailbox owner)

Buttons are in bold, with Google's Italian name in parentheses: "**Run** (**Esegui**)".

## How it works

- A small program (the "script") cleans up inside your Gmail. You install it once, from a computer.
- The assistant tells you what to do: you copy, paste and click. No programming needed.
- Before deleting, the script only **marks** the messages and shows you a list. Nothing is deleted until you say yes, and the trash keeps everything for 30 days.
- About **1 hour**, in five steps: questions, installation (15 minutes), analysis, cleanup, wrap-up.

## Privacy and security

1. **The script is not an AI.** It is a fixed program, the same for everyone, public at github.com/GabrieleMaiocchi/gmail-cleanup.
2. **It runs only inside your Google account.** Nobody, not even its author, receives your mail.
3. **It cannot send anything outside:** no internet access, no command that sends mail. To check: in **Code.gs**, Ctrl+F, search `.send(` and `UrlFetchApp`: nothing is found.
4. **It cannot delete anything for good:** deleted mail stays in the trash for 30 days.
5. **The assistant sees only what you paste:** company addresses and a few subjects, with numbers and your name hidden, never the text of your mail. People's mail is only counted. With a Gmail connector, the assistant can read your mail directly: you decide, and you can disconnect it.
6. **"Google hasn't verified this app"** (**"Google non ha verificato questa app"**) appears because the script is your private copy, not a public app. To remove it: **myaccount.google.com/connections** → **Gmail Cleanup**.

## 0. Before you start

1. A **computer**, not a phone. One Gmail address at a time.
2. **More than one Google account in this browser?** (In Gmail, click your picture at the top right: are other accounts listed?) Then open a **private window** (Chrome, Edge, Safari: Ctrl+Shift+N, Mac Cmd+Shift+N; Firefox: Ctrl+Shift+P) and do everything there, or the program may end up in the wrong account.
3. Never write passwords or codes in the chat.

## 1. Create the project

1. Open **script.google.com**. Sign in only with the address to clean. On a welcome page, click **Start Scripting**.
2. The round picture at the top right must show the right address.
3. **New project** (**Nuovo progetto**).
4. Click **Untitled project** (**Progetto senza titolo**), type **Gmail Cleanup**, **Rename** (**Rinomina**).
5. Gear on the left (**Project Settings**, **Impostazioni progetto**): tick **Show "appsscript.json" manifest file in editor** (**Mostra il file manifest "appsscript.json" nell'editor**).
6. `< >` icon (**Editor**) to go back.

## 2. Paste the files

The project already has **Code.gs** (in Italian: **Codice.gs**: wherever these steps say Code.gs, click that file).

1. Click **appsscript.json**, click in the code, **Ctrl+A** (Mac: Cmd+A), **Ctrl+V**.
2. Open in a new tab **https://raw.githubusercontent.com/GabrieleMaiocchi/gmail-cleanup/v1.0.9/skills/gmail-cleanup/assets/Code.gs**: **Ctrl+A**, **Ctrl+C**. Back in the script: **Code.gs**, click in the code, **Ctrl+A**, **Ctrl+V**.
3. **+** next to **Files** (**File**) → **Script**, type **Config**, Enter. Ctrl+A in the new file, paste.
4. **Ctrl+S** to save.

## 3. Authorize

1. Click **Code.gs** (the menu at the top lists only the functions of the open file).
2. In the menu next to **Debug**, choose **analyze**. **Run** (**Esegui**).
3. **Authorization required** (**Autorizzazione richiesta**): **Review permissions** (**Rivedi autorizzazioni**), choose your address.
4. **Google hasn't verified this app** (**Google non ha verificato questa app**): click the link **Go to Gmail Cleanup (unsafe)** (**Vai a Gmail Cleanup (non sicuro)**) in the notice at the bottom. Not the email address in the notice. Only if that link is not there: **Advanced** (**Avanzate**), then the same link.
5. **Select all** (**Seleziona tutto**), then **Continue** (**Continua**). The script starts by itself.
6. Wait for **Execution completed** (**Esecuzione completata**) in the **Execution log** (**Log di esecuzione**).
7. The first line says **Mailbox:** and an address: if it is not the right one, stop and tell the assistant.
8. Send the result to the assistant (section 4).

Google says the script could "send emails": that is its name for the only permission that can trash mail. The script sends nothing (point 3 above).

## 4. Every time after

The assistant gives these steps in full each time.

**Paste new instructions** (always Config.gs, never Code.gs): click **Config.gs**, click in the code, **Ctrl+A**, **Ctrl+V**, **Ctrl+S**.

**Run a function:**
1. Click **Code.gs**.
2. In the menu next to **Debug**, choose the function the assistant names. **Run** (**Esegui**).
3. Wait for **Execution completed** (**Esecuzione completata**). The first line shows the name of the instructions: it must be the one the assistant gave.

**Send the result to the assistant:** click inside the log, **Ctrl+A**, **Ctrl+C**, then **Ctrl+V** in the chat. If Ctrl+A selects the whole page: click before the first word of the log, scroll to the end, **Shift**+click after the last word, Ctrl+C.

**Save a message from deletion:** **star** it (☆). Starred messages (**Speciali**) are never deleted, not even by the monthly maintenance. What is about to be deleted: Gmail, left menu (under **More**, **Altro**) → **Gmail Cleanup** → **To trash**.

## 5. Check before closing

After **run**, before **finish**:

1. Gmail: look at the Inbox (**Posta in arrivo**) and the labels on the left.
2. Search `in:trash label:gmail-cleanup-trashed`: the messages just trashed. Scroll through them.
3. Something to get back? A few: open each, **Move to Inbox** (**Sposta in Posta in arrivo**). Many: do not run finish; run **undo** and tell the assistant.
4. All fine: run **finish**. Then undo no longer works, but the trash keeps everything for 30 days: do not empty it for a few days.

## If the chat is full, or you come back later

1. Open a **new chat** yourself and attach again the file you started with, **gmail-cleanup-all-in-one.md** (Downloads folder). If the chat offers to continue in a new chat with an automatic summary (ChatGPT: "Avvia una nuova chat"), that chat does not have the file: attach it there too.
2. Paste the last **resume note** the assistant gave you (the box that starts with "Gmail Cleanup: resume note") and send.
3. To reopen the script: **script.google.com** (in a private window, if you used one) → **Gmail Cleanup**.

## If Google Photos takes the space

Gmail, Drive and Photos share the free 15 GB. At **photos.google.com**:

1. `photos.google.com/quotamanagement`: delete large videos, screenshots and blurry photos (also from a synced phone). The space comes back when the Photos trash is emptied.
2. Settings → **Manage storage** → **Recover storage** (**Recupera spazio di archiviazione**): turns everything into **Storage saver** (16 MP, 1080p). It cannot be undone: first download the originals you care about.
3. Future photos: Settings → **Backup quality** (**Qualità del backup**) → **Storage saver**.

## If something goes wrong

Copy the message into the chat, or send a screenshot. Google may show it in Italian.

| Message | Fix |
|---|---|
| "Sorry, unable to open the file at this time" | Several accounts signed in: private window (step 0). |
| An error in `appsscript.json`, which starts with `//` | Code.gs or the instructions went into it: copy the chat's `appsscript.json` and paste it there (Ctrl+A, Ctrl+V), then put Code.gs (from its link, step 2.2) and the chat's last instructions (Config) back in their files, save. |
| "Gmail is not defined" | Paste `appsscript.json` again and save. |
| "SyntaxError" | A file was pasted only in part: paste it again and save. |
| "Cannot read properties of null", or the assistant says the version is different | Copy Code.gs again from its link (step 2.2), paste, save, run again. |
| "Identifier 'CONFIG' has already been declared" | The instructions went into Code.gs: paste Code.gs again, then the instructions into Config.gs. |
| The first line shows another configuration's name | The new instructions were not saved: paste them again into Config.gs, Ctrl+S. |
| "Unknown word list" | The assistant made a typo: it gives the instructions again. |
| "Script function not found" | Save (Ctrl+S) and choose the function again. |
| "The instructions changed since the last dry run" | Run **dryRun** first, then **run**. |
| "Authorization required" again | Run again and tick all the boxes. |
| "Blocked by your administrator" | Work or school account: it cannot be cleaned this way. |
| "Time is up" | Big mailbox: run the same function again. |
| "Quota exceeded" or "Rate Limit Exceeded" | The program already waited a minute: wait another and run again. |
| "Service invoked too many times" | Google's daily limit: try again tomorrow. |
| "Server error" | Wait a minute and try again. |
| "The connection to the server was lost" ("La connessione al server si è interrotta") | The editor lost Google for a moment; the run may go on. Reload the page, check Config.gs is saved, then open **Executions** (Esecuzioni): copy the log of a finished run, or run the function again. |

## To remove everything

Run **disableMaintenance**; on **myaccount.google.com/connections** remove "Gmail Cleanup"; on script.google.com delete the project.
