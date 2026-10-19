# Gmail Cleanup

A skill that lets an AI clean up and reorganize a Gmail mailbox. The work is done by a Google Apps Script that runs in the person's own account: the AI writes the configurations and checks the results, the person approves.

The skill follows the open **Agent Skills** standard (`SKILL.md`), so it works with any AI: where the standard is supported it is installed as a skill, elsewhere the single-file version is used.

## Contents

```
.claude-plugin/            makes the repository a Claude Code plugin and marketplace
skills/gmail-cleanup/      the skill
  SKILL.md                 instructions for the AI
  references/              installation guide, common senders, reference queries
  assets/                  the Apps Script files handed to the mailbox owner
test/code.test.js          runs the script against a fake Gmail: node test/code.test.js
build.sh                   builds dist/ (zip + single file); GitHub Actions runs it and attaches the files to each release
```

## Installation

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

**Chat apps without skills** (ChatGPT, Gemini, Copilot, Mistral, ...): use [gmail-cleanup-all-in-one.md](https://github.com/GabrieleMaiocchi/gmail-cleanup/releases/latest/download/gmail-cleanup-all-in-one.md), which holds instructions, references and script in one file.

- **ChatGPT:** create a Project (or a custom GPT) and upload the file to the project files.
- **Gemini:** create a Gem and add the file to its knowledge.
- **Any other:** attach the file at the start of the chat and write "Follow these instructions to clean up my Gmail".

## How it works

Ask the AI to clean up your Gmail. It asks a few questions, hands over the script with installation instructions (about 10 minutes, from a computer) and then proceeds one phase at a time: the owner runs three review cycles in all (labels, deletions, maintenance). Every deletion goes through a dry run that touches nothing.

Security: the script reads, labels, archives and trashes mail and manages filters. It cannot permanently delete mail, and everything it trashes stays recoverable for 30 days. Google's permission screen says the script could also send email: that is how Google describes the only permission that allows trashing, but the code contains no command that sends mail (search `Code.gs` for `.send(` to check: there are no matches). The monthly maintenance report is placed directly in the mailbox, not sent.

If the AI also has direct access to the mailbox (for example a Gmail connector), it uses it for checks. This is not required.
