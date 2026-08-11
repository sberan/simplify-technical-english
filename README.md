# ASD-STE100 Simplified Technical English skill

You can use this skill in Codex and Claude Code. Use it to write, rewrite, and audit technical documents against ASD-STE100 Issue 9. The skill helps the agent keep the technical meaning and use controlled general vocabulary.

> The author used the `simplify-technical-english` skill to write this README and do an STE check.

## Install for Codex

Clone this repository into your personal Codex skills directory:

```bash
git clone https://github.com/sberan/simplify-technical-english.git ~/.codex/skills/simplify-technical-english
```

Invoke the skill as `$simplify-technical-english`. Codex can also select the skill automatically from its description.

## Install for Claude Code

Clone this repository into your personal Claude Code skills directory:

```bash
git clone https://github.com/sberan/simplify-technical-english.git ~/.claude/skills/simplify-technical-english
```

Invoke the skill as `/simplify-technical-english`. Claude Code can also select the skill automatically from its description.

For a project installation, put the repository in this directory:

```text
<project>/.claude/skills/simplify-technical-english
```

If an agent does not find a new top-level skill directory, start a new agent session.

## Make the private word list

You must have Node.js 18 or a newer version and npm. Python, Poppler, a browser, and a native PDF renderer are not necessary.

Enter this command:

```bash
node scripts/build_issue9_dictionary.mjs
```

The first time that you enter the command, the script does these tasks:

1. It downloads the official Issue 9 PDF.
2. It makes sure that the PDF has the required SHA-256.
3. It installs the pinned PDF.js package in a private writable cache.
4. It makes a private JSON word list.
5. It makes sure that the word list has the correct entry counts and checksums.

To find dictionary entries, put `--lookup` before each word:

```bash
node scripts/build_issue9_dictionary.mjs --lookup ensure --lookup check
```

To use an existing copy of the official PDF, use `--pdf PATH`. If the PDF has a different SHA-256, the script does not use it. To keep the cache in a specified directory, use `--cache-dir PATH`.

Do not publish the downloaded PDF or the generated word list. The word list helps with dictionary searches, but it does not contain the approved meanings, alternatives, examples, or help notes. Read these items in the verified PDF.

## Repository content

- `SKILL.md` contains the agent instructions.
- `scripts/build_issue9_dictionary.mjs` makes the private word list with Node.js.
- `agents/openai.yaml` contains Codex display metadata and the default prompt. This file is only for Codex.

## Authority and limits

The [official ASD-STE100 Issue 9 PDF](https://www.asd-ste100.org/assets/files/ASD-STE100_ISSUE9.pdf) is the authority. This repository does not include or replace that publication.

This skill is not an official ASD-STE100 publication. It does not give formal certification.

## Source register

| Source | Authority and revision | Location | Approved scope | Used for |
|---|---|---|---|---|
| ASD-STE100 Issue 9 | ASD, 2025-01-15 | [Official PDF](https://www.asd-ste100.org/assets/files/ASD-STE100_ISSUE9.pdf) | Writing rules and general vocabulary | README authoring and vocabulary checks |

No additional terminology sources used.
