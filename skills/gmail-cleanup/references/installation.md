# Installing the script (instructions for the mailbox owner)

## How it works

- A small program (the "script") does the cleanup inside your Gmail. You install it once, from a computer.
- The assistant tells you what to do, a few actions at a time. You copy, paste and click: no programming needed.
- Before deleting anything, the script only **marks** the messages and shows you a list. Nothing is deleted until you say yes.
- Whatever is deleted stays in the Gmail trash for 30 days: it can always be recovered.
- It takes **about 1 hour** in all, in five steps: questions, installation (about 15 minutes), analysis, cleanup, wrap-up.

## Privacy and security

1. **The script is not an artificial intelligence.** It is a fixed program, the same for everyone, that does only what is written in it. Anyone can read it: it is public at github.com/GabrieleMaiocchi/gmail-cleanup.
2. **It runs only inside your Google account**, on Google's servers. Nobody, not even the person who wrote it, receives your mail.
3. **It cannot send anything outside.** It has no permission to connect to the internet and no command that sends mail. To check: open **Code.gs**, press Ctrl+F and search for `.send(` and `UrlFetchApp`. Nothing is found.
4. **It cannot delete anything for good.** What it deletes goes to the Gmail trash and stays there for 30 days.
5. **What the assistant sees:** only what you paste in the chat, that is the results of the script: the addresses and subjects of companies, never the text of your messages. Mail from people (gmail.com, outlook, icloud, ...) is only counted, without addresses or subjects. If you connected Gmail to the assistant (a "connector"), the assistant can also read your mail directly: you decide, and you can disconnect it at any time.
6. **"Google hasn't verified this app"** appears because the script is a private copy you create yourself, not an app published for the public. To remove it at any time: **myaccount.google.com/connections** → "Gmail Cleanup" → remove access.

## 0. Before you start

1. Use a **computer**, not a phone.
2. **Several Gmail addresses?** Clean one at a time. Tell the assistant which one you start with.
3. **More than one Google account in this browser?** (To check: in Gmail, click your picture at the top right. If other accounts are listed, the answer is yes.) The program is created in the account the browser uses first, which may not be the one to clean, and with several accounts Google's editor often does not open. So open a **private window** (Chrome and Edge: Ctrl+Shift+N, Mac: Cmd+Shift+N; Firefox: Ctrl+Shift+P; Safari: Cmd+Shift+N): it starts with no account signed in. Do all the next steps in that window.
4. Never write passwords or codes in the chat: the assistant never needs them.

Everything you have to copy (links, names, files) the assistant gives you in a box with a copy button.

## 1. Create the project

1. Open **script.google.com** (in the private window, if you use one). If it asks you to sign in, use **only** the address to clean. If a welcome page appears, click **Start Scripting**.
2. Click the round picture at the top right: it must show the right address.
3. Click **New project**.
4. Click **Untitled project** at the top left, type **Gmail Cleanup**, click **Rename**.
5. In the left menu, click the gear (**Project Settings**) and tick **Show "appsscript.json" manifest file in editor**.
6. Click the `< >` icon (**Editor**) to go back.

## 2. Paste the files

Three files, one at a time. The assistant gives you two of them in the chat: copy each one with the copy button of its box. The program itself you copy from its public page.

The new project already has a file called **Code.gs**. Its name follows the language of your Google account (Italian: **Codice.gs**): wherever these steps say Code.gs, click that file.

1. On the left, click **appsscript.json**. Click in the code, press **Ctrl+A** (Mac: Cmd+A), then **Ctrl+V** to paste.
2. Open the program's page in a new tab: **https://raw.githubusercontent.com/GabrieleMaiocchi/gmail-cleanup/main/skills/gmail-cleanup/assets/Code.gs**. It is plain text: press **Ctrl+A**, then **Ctrl+C**. Back in the script, click **Code.gs**, click in the code, **Ctrl+A**, **Ctrl+V**.
3. Click **+** next to "Files" → **Script**, type **Config**, press Enter. Press Ctrl+A in the new file and paste.
4. Press **Ctrl+S** to save.

## 3. Authorize

1. On the left, click **Code.gs**: the menu at the top only lists the functions of the file that is open.
2. At the top, in the menu next to **Debug**, choose **analyze**. Click **Run**.
3. The window "Authorization required" appears. Click **Review permissions** and choose your address.
4. The page "Google hasn't verified this app" appears: it is normal, the script is yours (the developer it names is your own address). Click **Go to Gmail Cleanup (unsafe)**. If you do not see that link, click **Advanced** first.
5. Tick all the boxes (or **Select all**) and click **Allow**. You are back in the script and it starts by itself.
6. Wait for "Execution completed" in the log at the bottom.
7. The first line says **Mailbox:**, an address and the name of the configuration. If the address is not the right one, stop and tell the assistant.

About the permissions: Google says the script could "send emails". That is just how Google names the permission needed to trash mail: no narrower one exists. The script never sends anything (see "Privacy and security", point 3).

## 4. Every time after

- **New configuration:** it always goes in **Config.gs**, never in Code.gs. Click **Config.gs** on the left, Ctrl+A, paste, Ctrl+S.
- **Run a function:** click **Code.gs** on the left, choose the function in the top menu, click **Run**, wait for "Execution completed". The first line of the result shows the name of the configuration: it must be the one the assistant gave you.
- **Send the result to the assistant:** click in the log at the bottom, Ctrl+A, Ctrl+C, paste in the chat. (If Ctrl+A selects the whole page, select the log with the mouse.)
- **Save a message from deletion:** **star** it (the ☆ next to the message). Starred messages are never deleted, not even by the monthly maintenance. To see what is about to be deleted: in Gmail, left menu (under **More**) → **Gmail Cleanup** → **To trash**.

## Coming back later

1. If you used a private window, open a new one.
2. Open **script.google.com** (sign in with the cleaned address if asked) → **Gmail Cleanup**.
3. In the chat, say you are back: the assistant reminds you where you stopped.

## If something goes wrong

Copy the message you see into the chat (or send a screenshot). The most common:

| Message | Fix |
|---|---|
| "Sorry, unable to open the file at this time" | Several accounts signed in: use a private window (step 0). |
| "Gmail is not defined" | Paste `appsscript.json` again and save. |
| "SyntaxError" | A file was pasted only in part: paste it again and save. |
| "Cannot read properties of null" | Code.gs is an older copy: copy it again from its link (step 2.2), paste it into Code.gs and save. |
| "Identifier 'CONFIG' has already been declared" | The configuration was pasted into Code.gs: paste Code.gs again, then the configuration into Config.gs. |
| The first line shows another configuration's name | The new configuration was not saved: paste it again into Config.gs and press Ctrl+S. |
| "Script function not found" | Save (Ctrl+S) and choose the function again. |
| "The instructions changed since the last dry run" | Normal after a new configuration: run **dryRun** first, then **run**. |
| "Authorization required" again | Run again and tick all the boxes. |
| "Blocked by your administrator" | Work or school account that blocks scripts: it cannot be cleaned this way. |
| "Time is up" | Normal with big mailboxes: run the same function again. |
| "Service invoked too many times" | Google's daily limit: try again tomorrow. |
| "Server error" | Wait a minute and try again. |

## To remove everything

1. Run **disableMaintenance** (if you turned it on).
2. On **myaccount.google.com/connections**, remove "Gmail Cleanup".
3. On script.google.com, delete the project.
