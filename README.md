# Gmail Cleanup

Clean up your Gmail with the help of an AI chat: old promotions deleted, mail sorted into colored labels, less clutter from now on. No programming needed, and a free AI chat is enough. It takes about 1 hour.

**In italiano:** [leggi la guida](README.it.md).

Developers and AI tool users: go to [Install as a skill](#install-as-a-skill).

## Clean up your Gmail

**You need:** a computer (not a phone), your Gmail account and about 1 hour.

1. **Download the instructions.** Click [gmail-cleanup-all-in-one.md](https://github.com/GabrieleMaiocchi/gmail-cleanup/releases/latest/download/gmail-cleanup-all-in-one.md). The file goes to your Downloads folder. You don't need to open it.
2. **Open an AI chat** in your browser. The free version is enough.
   - **[Gemini](https://gemini.google.com), recommended:** it works with your Google account and its free version has room for the whole cleanup.
   - [Claude](https://claude.ai): the free version allows few messages, so you may have to wait a few hours halfway.
   - [ChatGPT](https://chatgpt.com): the free version has little memory, so the chat may fill up halfway and you go on in a new chat (see below).
3. **Attach the file.** In the box where you write, click **+** or the paperclip, then choose the file from your Downloads folder.
4. **Write this message and send it:** `Follow these instructions to clean up my Gmail`
5. **Do what the chat tells you, one step at a time.** It asks a few questions about your mail, then tells you exactly what to click and what to copy and paste.

### What happens next

1. **Questions:** what you want to keep, what bothers you.
2. **Installation, about 15 minutes:** you install a small program in your own Google account. Google shows the warning "Google hasn't verified this app": it is expected, because the program is your private copy. The chat tells you what to click.
3. **Analysis:** the program counts your mail and you paste the result in the chat.
4. **Cleanup:** the chat shows a summary of what would be deleted. You check it, and only then you say yes.
5. **Wrap-up:** the chat tells you what changed and what happens from now on.

### Is it safe?

- Nothing is deleted until you say yes.
- Deleted mail stays in the Gmail trash for 30 days, so you can get it back.
- Mail with a star is never deleted. Before you start, star what you want to keep.
- Your mail stays in your account. The chat sees only what you paste: names of companies and a few subjects of their messages, with numbers and the owner's name hidden, never the text of your mail. Mail from private people is only counted.
- Never write passwords or codes in the chat. It never needs them.

### If something goes wrong

- **The chat refuses the file:** try another chat.
- **The chat says it is full:** open a new chat, attach the same file again (also if the chat opens the new one for you, with a summary) and paste the last **resume note** the chat gave you (the box that starts with "Gmail Cleanup: resume note"). You go on from where you stopped.
- **The chat says you reached a message limit:** free chats allow a limited number of messages. Wait a few hours and continue in the same chat. Nothing is lost: the program stays installed in your account.
- **You see an error or don't know what to do:** copy the message into the chat, or send a screenshot.
- **Work or school Gmail:** your administrator may block the program. In that case it cannot be used.
- **You want to remove everything:** ask the chat, and it tells you how.
- **Something did not work, or a step was unclear:** tell us with [Report a problem](https://github.com/GabrieleMaiocchi/gmail-cleanup/issues/new?template=problem.yml), without addresses, names or codes.

## How it works

The work is done by a Google Apps Script that runs in the owner's own account: the AI writes the configurations and checks the results, the owner approves.

Ask the AI to clean up your Gmail. It takes about 1 hour, from a computer, in five steps: a few questions, the installation of the script (about 15 minutes, guided in three messages), one analysis, one cleanup cycle and a wrap-up. The cleanup cycle labels, deletes, creates filters and turns on the monthly maintenance in one go, and every deletion goes through a dry run that touches nothing and a summary the owner approves. Starred messages are never deleted, and neither are labeled ones unless the AI says so explicitly for that deletion. New labels get a color.

Privacy and security: the script is not an AI but a fixed program anyone can read, and it runs only inside the owner's Google account. It reads, labels, archives and trashes mail and manages filters. It cannot permanently delete mail, connect to the internet or send mail: everything it trashes stays recoverable for 30 days, and `Code.gs` contains no `.send(` and no `UrlFetchApp`. Google's permission screen says the script could also send email: that is how Google describes the only permission that allows trashing. The monthly maintenance report is placed directly in the mailbox, not sent. The AI sees only what the owner pastes (company senders and a few subjects, with numbers and the owner's name hidden, never the text of messages; private people are only counted, without addresses), unless the owner connects their Gmail to it.

If the AI also has direct access to the mailbox (for example a Gmail connector), it uses it for checks. This is not required.

## Install as a skill

The skill follows the open **Agent Skills** standard (`SKILL.md`), so it works with any AI: where the standard is supported it is installed as a skill, elsewhere the single-file version is used.

**Claude Code** (as a plugin, with automatic updates):

```
/plugin install gmail-cleanup --marketplace GabrieleMaiocchi/gmail-cleanup
```

On Claude Code older than 2.1.275, use two steps: `/plugin marketplace add GabrieleMaiocchi/gmail-cleanup`, then `/plugin install gmail-cleanup@gmail-cleanup`.

**GitHub Copilot, Codex, Cursor, Gemini CLI, Claude Code and 40+ other agents**, with the [GitHub CLI](https://cli.github.com) (2.90 or later):

```
gh skill install GabrieleMaiocchi/gmail-cleanup gmail-cleanup --agent github-copilot --scope user
```

Replace `github-copilot` with your agent: `codex`, `cursor`, `gemini-cli`, `claude-code`, ... (`gh skill install --help` lists them all). Without `--agent`, it asks.

Or with the [skills CLI](https://github.com/vercel-labs/skills) (needs Node.js):

```
npx skills add GabrieleMaiocchi/gmail-cleanup -g
```

**Codex**, from inside a session:

```
$skill-installer install https://github.com/GabrieleMaiocchi/gmail-cleanup/tree/main/skills/gmail-cleanup
```

**Claude (claude.ai, desktop and mobile apps):** download [gmail-cleanup.zip](https://github.com/GabrieleMaiocchi/gmail-cleanup/releases/latest/download/gmail-cleanup.zip) and upload it in Settings, in the skills section.

**By hand:** copy `skills/gmail-cleanup` into your tool's skills folder (`~/.claude/skills/`, `~/.agents/skills/`, `~/.copilot/skills/`, ...).

**Chat apps without skills** (ChatGPT, Gemini, Copilot, Mistral, ...): follow [Clean up your Gmail](#clean-up-your-gmail). To keep the file available across chats:

- **ChatGPT:** create a Project (or a custom GPT) and upload the file to the project files.
- **Gemini:** create a Gem and add the file to its knowledge.

## Contents

```
.claude-plugin/            makes the repository a Claude Code plugin and marketplace
skills/gmail-cleanup/      the skill
  SKILL.md                 instructions for the AI
  references/              installation guide, common senders, reference queries
  assets/                  the Apps Script files handed to the mailbox owner
test/code.test.js          runs the script against a fake Gmail: node test/code.test.js
test/live-test.gs          step-by-step test on a real throwaway Gmail account
test/demo-mailbox.gs       fills a throwaway Gmail account with about 1250 realistic messages of every kind, to rehearse the whole skill
test/RELEASE-CHECKLIST.md  the rehearsal on that account before every release, with what to check
.github/                   tests and releases, Claude code review on pull requests, the Report a problem form
build.sh                   builds dist/ (zip + single file); GitHub Actions runs it and attaches the files to each release
README.it.md               the guide for non-developers, in Italian
```

Releases: Actions → **Test and release** → **Run workflow** from main, choosing patch, minor or major. The workflow tags a commit of its own where `Code.gs` carries the version (`program v1.2.3` on the first line of every report) and builds the release files with links to that tag's `Code.gs`. So a release always hands over the program it was written for, and the assistant notices an old copy. The source keeps `program main`.
