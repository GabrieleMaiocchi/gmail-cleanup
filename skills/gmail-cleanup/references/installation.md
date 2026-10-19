# Installing the script (instructions for the mailbox owner)

You do this only once, from a computer, with the Gmail account to clean up already open in the browser. It takes about 10 minutes.

## 1. Create the project

1. Open **script.google.com** and click **New project**.
2. At the top left, click "Untitled project" and name it **Gmail Cleanup**.
3. In the left menu, click the gear icon (**Project Settings**) and tick **"Show 'appsscript.json' manifest file in editor"**.

## 2. Paste the files

Go back to the editor (the `< >` icon on the left). In the file list:

1. **appsscript.json**: open it, delete everything and paste the content of the `appsscript.json` file the assistant gave you.
2. **Code.gs**: open it, delete everything and paste the content of `Code.gs`.
3. Click **+** next to "Files" → **Script**, name it **Config** and paste the content of `Config.gs`.
4. Save (the disk icon or Ctrl+S).

## 3. Authorize

1. In the top bar, in the function drop-down menu, choose **analyze** and click **Run**.
2. Google asks for authorization: **Review permissions** → choose your account.
3. "Google hasn't verified this app" appears. This is normal: the script is yours and is not published. Click **Advanced** → **Go to Gmail Cleanup (unsafe)**.
4. Check the requested permissions and click **Allow**. There are only three:
   - read and change mail: label, archive and trash it (it cannot delete it permanently);
   - manage labels and filters;
   - schedule automatic runs.

   Google describes the first one as "Read, compose, and send emails": that is how Google words the only permission that allows trashing. The script contains no code that sends mail. To check, open **Code.gs**, press Ctrl+F and search for `.send(`: there are no matches, because there is no command that sends.

## 4. How to use it afterwards

- When the assistant gives you a new configuration, open **Config.gs**, delete everything, paste and save.
- To run a function: choose it in the drop-down menu and click **Run**.
- The result appears at the bottom, in the **Execution log**. If the assistant asks, copy it and paste it into the chat.
- Before any deletion, messages are only marked (by **dryRun**) with the label **Gmail Cleanup/To trash**. You can open it in Gmail and, if you see a message to keep, **remove the label**: it will not be trashed.
- Everything the script trashes stays in the Gmail trash for 30 days.

## To remove everything

- Run **disableMaintenance** (if you enabled it).
- On **myaccount.google.com/connections**, remove access for "Gmail Cleanup".
- On script.google.com, delete the project.
