#!/usr/bin/env bash
# Builds dist/: the zipped skill and the single-file version for chat apps without skills.
set -euo pipefail
cd "$(dirname "$0")"
S=skills/gmail-cleanup
rm -rf dist && mkdir dist

(cd skills && ${PYTHON:-python3} -m zipfile -c ../dist/gmail-cleanup.zip gmail-cleanup)

{
  echo "# Gmail Cleanup: complete instructions for the assistant"
  echo
  echo "This file holds the whole skill in a single document, for AIs that do not support skills. The files mentioned in the instructions (\`assets/...\`, \`references/...\`) are the sections that follow. When a file has to be handed to the owner, the assistant copies its content from the matching section."
  awk 'f; /^---$/ && ++n == 2 {f = 1}' $S/SKILL.md # SKILL.md without its frontmatter
  for f in references/installation.md references/senders.md references/queries.md; do
    printf '\n# File: %s\n\n' "$f"; cat "$S/$f"
  done
  for f in assets/appsscript.json:json assets/Config.gs:javascript assets/Code.gs:javascript; do
    printf '\n# File: %s\n\n```%s\n' "${f%%:*}" "${f##*:}"; cat "$S/${f%%:*}"; echo '```'
  done
} > dist/gmail-cleanup-all-in-one.md
