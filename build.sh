#!/usr/bin/env bash
# Builds dist/: the zipped skill and the single-file version for chat apps without skills.
#
# VERSION=v1.2.3 bash build.sh builds a release: instructions and program are stamped with that
# version, and every link to Code.gs points to the copy of that release, not to main. So the files
# of a release always hand over the program they were written for, whatever AI reads them.
# Without VERSION, the files point to main (the latest code), as the source does.
set -euo pipefail
cd "$(dirname "$0")"
REPO=GabrieleMaiocchi/gmail-cleanup

# Built from a copy, so the source keeps "main".
STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
cp -R skills/gmail-cleanup "$STAGE/"
S=$STAGE/gmail-cleanup

# Writes VERSION into a copy of the skill folder: links to main become links to the release tag,
# "program main" becomes "program v1.2.3", and so does the VERSION constant of Code.gs.
# Running it twice changes nothing.
stamp() {
  [[ "$VERSION" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "VERSION must look like v1.2.3, not $VERSION" >&2; exit 1; }
  find "$1" -name '*.md' -exec perl -pi -e "s#$REPO/main/#$REPO/$VERSION/#g; s#$REPO/blob/main/#$REPO/blob/$VERSION/#g; s#program main#program $VERSION#g" {} +
  perl -pi -e "s#^const VERSION = 'main';#const VERSION = '$VERSION';#" "$1/assets/Code.gs"
  # Nothing may still point to main, or the release would hand over a program it was not written for.
  if grep -rn "$REPO/main/\|$REPO/blob/main/\|program main" "$1"; then echo "Not every link was stamped" >&2; exit 1; fi
  grep -q "^const VERSION = '$VERSION';" "$1/assets/Code.gs" || { echo "Code.gs was not stamped" >&2; exit 1; }
}
# "VERSION=v1.2.3 bash build.sh stamp" stamps the source folder itself: the release workflow does it
# in the commit it tags, so the tag's Code.gs, the one the release links to, prints its version.
if [[ "${1:-}" == stamp ]]; then stamp skills/gmail-cleanup; exit 0; fi
if [[ -n "${VERSION:-}" ]]; then stamp "$S"; fi
rm -rf dist && mkdir dist
LINK=https://github.com/$REPO/blob/${VERSION:-main}/skills/gmail-cleanup/assets/Code.gs

# The zip is what claude.ai accepts as an uploaded skill: the skill folder, zipped from its parent.
(cd "$STAGE" && ${PYTHON:-python3} -m zipfile -c "$OLDPWD/dist/gmail-cleanup.zip" gmail-cleanup)

# The single file: SKILL.md, then every reference and asset as a section headed "# File: <path>",
# so an AI that only reads one document still finds the files the instructions mention.

{
  echo "# Gmail Cleanup: complete instructions for the assistant"
  echo
  echo "This file holds the whole skill in a single document, for AIs that do not support skills. The files mentioned in the instructions (\`assets/...\`, \`references/...\`) are the sections that follow. When a file has to be handed to the owner, the assistant copies its content from the matching section. The exception is \`assets/Code.gs\`: the owner copies it from its public link."
  # Prints SKILL.md from after the second "---" line: the frontmatter is for skill loaders only.
  awk 'f; /^---$/ && ++n == 2 {f = 1}' "$S/SKILL.md"
  for f in references/installation.md references/senders.md references/queries.md; do
    printf '\n# File: %s\n\n' "$f"; cat "$S/$f"
  done
  # Each entry is path:language, split with ${f%%:*} and ${f##*:}, for the code block's language.
  for f in assets/appsscript.json:json assets/Config.gs:javascript; do
    printf '\n# File: %s\n\n```%s\n' "${f%%:*}" "${f##*:}"; cat "$S/${f%%:*}"; echo '```'
  done
  # Code.gs stays out to keep the file small: free chats have little room, and the owner copies it from the link anyway.
  printf '\n# File: assets/Code.gs\n\nNot in this document, and the assistant never writes it: the owner copies it from the link in `references/installation.md`, step 2. If that page does not open, the owner opens %s and clicks the "Copy raw file" button.\n' "$LINK"
} > dist/gmail-cleanup-all-in-one.md
