#!/usr/bin/env bash
# Builds dist/: the zipped skill and the single-file version for chat apps without skills.
set -euo pipefail
cd "$(dirname "$0")"
S=skills/gmail-cleanup
rm -rf dist && mkdir dist

# The zip is what claude.ai accepts as an uploaded skill: the skill folder, zipped from its parent.
(cd skills && ${PYTHON:-python3} -m zipfile -c ../dist/gmail-cleanup.zip gmail-cleanup)

# The single file: SKILL.md, then every reference and asset as a section headed "# File: <path>",
# so an AI that only reads one document still finds the files the instructions mention.

{
  echo "# Gmail Cleanup: complete instructions for the assistant"
  echo
  echo "This file holds the whole skill in a single document, for AIs that do not support skills. The files mentioned in the instructions (\`assets/...\`, \`references/...\`) are the sections that follow. When a file has to be handed to the owner, the assistant copies its content from the matching section. The exception is \`assets/Code.gs\`: the owner copies it from its public link."
  # Prints SKILL.md from after the second "---" line: the frontmatter is for skill loaders only.
  awk 'f; /^---$/ && ++n == 2 {f = 1}' $S/SKILL.md
  for f in references/installation.md references/senders.md references/queries.md; do
    printf '\n# File: %s\n\n' "$f"; cat "$S/$f"
  done
  # Each entry is path:language, split with ${f%%:*} and ${f##*:}, for the code block's language.
  for f in assets/appsscript.json:json assets/Config.gs:javascript; do
    printf '\n# File: %s\n\n```%s\n' "${f%%:*}" "${f##*:}"; cat "$S/${f%%:*}"; echo '```'
  done
  # Code.gs stays out to keep the file small: free chats have little room, and the owner copies it from the link anyway.
  printf '\n# File: assets/Code.gs\n\nNot in this document, and the assistant never writes it: the owner copies it from the link in `references/installation.md`, step 2. If that page does not open, the owner opens https://github.com/GabrieleMaiocchi/gmail-cleanup/blob/main/skills/gmail-cleanup/assets/Code.gs and clicks the "Copy raw file" button.\n'
} > dist/gmail-cleanup-all-in-one.md
